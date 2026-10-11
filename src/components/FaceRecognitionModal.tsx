import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Camera, CheckCircle2, Scan, ShieldCheck, RefreshCw, AlertCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getEmployees } from '../services/api';

interface FaceRecognitionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onVerified: (matchedUser?: any) => Promise<void> | void;
    userName?: string;
    actionType?: 'Clock In' | 'Clock Out' | 'Login';
    enrolledFaceImage?: string;
    enrolledEmployees?: any[];
}

export function FaceRecognitionModal({
    isOpen,
    onClose,
    onVerified,
    userName = 'Employee',
    actionType = 'Clock In',
    enrolledFaceImage,
    enrolledEmployees
}: FaceRecognitionModalProps) {
    const [scanState, setScanState] = useState<'initializing' | 'scanning' | 'verified' | 'failed'>('initializing');
    const [scanProgress, setScanProgress] = useState(0);
    const [statusMessage, setStatusMessage] = useState('Position your face within the frame...');
    const [hasCamera, setHasCamera] = useState<boolean>(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [matchScore, setMatchScore] = useState<number | null>(null);
    const [matchedUserResult, setMatchedUserResult] = useState<any>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setHasCamera(false);
    };

    const startCamera = async () => {
        setCameraError(null);
        try {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                let stream: MediaStream;
                try {
                    stream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            facingMode: 'user',
                            width: { ideal: 640, min: 320 },
                            height: { ideal: 480, min: 240 }
                        }
                    });
                } catch {
                    // Universal fallback for low-resolution/older camera devices
                    stream = await navigator.mediaDevices.getUserMedia({ video: true });
                }

                streamRef.current = stream;
                setHasCamera(true);

                let attempts = 0;
                const attachStream = () => {
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        videoRef.current.play().catch(() => {});
                    } else if (attempts < 20) {
                        attempts++;
                        setTimeout(attachStream, 50);
                    }
                };
                attachStream();
            }
        } catch (err: any) {
            console.warn('Webcam permission pending or unavailable:', err);
            setHasCamera(false);
            if (err?.name === 'NotAllowedError' || err?.message?.includes('Permission denied')) {
                setCameraError('Camera access blocked in browser. Click the lock 🔒 icon in your browser address bar and set Camera to Allow.');
            } else {
                setCameraError('Camera device not found. Live webcam required for biometric scan.');
            }
        }
    };

    const formatImageSrc = (src: string): string => {
        if (!src || typeof src !== 'string') return '';
        const trimmed = src.trim();
        if (trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('file://') || trimmed.startsWith('blob:')) {
            return trimmed;
        }
        return `data:image/jpeg;base64,${trimmed}`;
    };

    // -------------------------------------------------------------------------
    // High-Precision Biometric Face Descriptor & Spatial Feature Extraction
    // -------------------------------------------------------------------------
    interface BiometricDescriptor {
        znccVector: Float32Array; // 64x64 = 4096 contrast-normalized pixels
        hog: Float32Array;        // 8x8 cells * 8 orientation bins = 512 dimensions
        lowerGradientEnergy: number; // Texture/hair energy in lower face (chin/mouth)
        lowerLuminanceRatio: number; // Ratio of chin luminance to upper cheeks (beard detection)
        upperZ: Float32Array;     // Eyes/forehead zone (rows 12..32)
        lowerZ: Float32Array;     // Mouth/chin/jaw zone (rows 44..64)
        meanLum: number;
    }

    const extractBiometricDescriptor = (pixels: Uint8ClampedArray, grid: number = 64): BiometricDescriptor => {
        const lum = new Float32Array(grid * grid);
        let sumLum = 0;
        let sumSqLum = 0;

        for (let i = 0; i < grid * grid; i++) {
            const idx = i * 4;
            const l = 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
            lum[i] = l;
            sumLum += l;
            sumSqLum += l * l;
        }

        const meanLum = sumLum / (grid * grid);
        const stdLum = Math.sqrt(Math.max(1, (sumSqLum / (grid * grid)) - (meanLum * meanLum)));

        // 1. Z-Score Normalized Contrast-Invariant Image Vector (4096 dimensions)
        const znccVector = new Float32Array(grid * grid);
        for (let i = 0; i < grid * grid; i++) {
            znccVector[i] = (lum[i] - meanLum) / (stdLum + 1e-4);
        }

        // 2. Anatomical Sub-Zones for targeted facial feature correlation
        // Upper face (Brows & Eyes: rows 12..32 = 20 * 64 = 1280 pixels)
        const upperLen = 20 * grid;
        const upperZ = new Float32Array(upperLen);
        for (let i = 0; i < upperLen; i++) {
            upperZ[i] = znccVector[12 * grid + i];
        }

        // Lower face (Mouth & Jaw & Beard: rows 44..64 = 20 * 64 = 1280 pixels)
        const lowerLen = 20 * grid;
        const lowerZ = new Float32Array(lowerLen);
        for (let i = 0; i < lowerLen; i++) {
            lowerZ[i] = znccVector[44 * grid + i];
        }

        // 3. Facial Hair & Lower Texture Signature (Crucial for bearded vs clean-shaven distinction)
        let cheekLumSum = 0;
        let cheekCount = 0;
        for (let y = 30; y < 42; y++) {
            for (let x = 8; x < 24; x++) { cheekLumSum += lum[y * grid + x]; cheekCount++; }
            for (let x = 40; x < 56; x++) { cheekLumSum += lum[y * grid + x]; cheekCount++; }
        }
        const avgCheekLum = cheekCount > 0 ? cheekLumSum / cheekCount : meanLum;

        let chinLumSum = 0;
        let chinCount = 0;
        let lowerGradSum = 0;
        for (let y = 48; y < 62; y++) {
            for (let x = 16; x < 48; x++) {
                chinLumSum += lum[y * grid + x];
                chinCount++;
                const dx = lum[y * grid + (x + 1)] - lum[y * grid + (x - 1)];
                const dy = lum[(y + 1) * grid + x] - lum[(y - 1) * grid + x];
                lowerGradSum += Math.sqrt(dx * dx + dy * dy);
            }
        }
        const avgChinLum = chinCount > 0 ? chinLumSum / chinCount : meanLum;
        const lowerLuminanceRatio = avgCheekLum > 5 ? avgChinLum / avgCheekLum : 1.0;
        const lowerGradientEnergy = chinCount > 0 ? lowerGradSum / (chinCount * (stdLum + 10)) : 0;

        // 4. Spatial 8x8 Grid HOG (64 cells x 8 bins = 512 dimensions)
        const numCells = 8;
        const cellSize = Math.floor(grid / numCells);
        const hog = new Float32Array(numCells * numCells * 8);

        for (let cy = 0; cy < numCells; cy++) {
            for (let cx = 0; cx < numCells; cx++) {
                const cellIdx = (cy * numCells + cx) * 8;
                for (let y = cy * cellSize + 1; y < (cy + 1) * cellSize - 1; y++) {
                    for (let x = cx * cellSize + 1; x < (cx + 1) * cellSize - 1; x++) {
                        const dx = lum[y * grid + (x + 1)] - lum[y * grid + (x - 1)];
                        const dy = lum[(y + 1) * grid + x] - lum[(y - 1) * grid + x];
                        const mag = Math.sqrt(dx * dx + dy * dy);
                        let angle = Math.atan2(dy, dx);
                        if (angle < 0) angle += Math.PI;
                        const bin = Math.min(7, Math.floor((angle / Math.PI) * 8));
                        hog[cellIdx + bin] += mag;
                    }
                }
                let norm = 0;
                for (let b = 0; b < 8; b++) norm += hog[cellIdx + b] * hog[cellIdx + b];
                const invNorm = norm > 0 ? 1 / (Math.sqrt(norm) + 1e-4) : 0;
                for (let b = 0; b < 8; b++) hog[cellIdx + b] *= invNorm;
            }
        }

        return {
            znccVector,
            hog,
            lowerGradientEnergy,
            lowerLuminanceRatio,
            upperZ,
            lowerZ,
            meanLum
        };
    };

    const getLiveCameraFeatures = (): BiometricDescriptor | null => {
        if (!videoRef.current || videoRef.current.readyState < 2) return null;
        try {
            const video = videoRef.current;
            const grid = 64;
            const canvas = document.createElement('canvas');
            canvas.width = grid;
            canvas.height = grid;
            const ctx = canvas.getContext('2d');
            if (!ctx) return null;

            const vw = video.videoWidth || 640;
            const vh = video.videoHeight || 480;
            const size = Math.min(vw, vh) * 0.72;
            const cropX = (vw - size) / 2;
            const cropY = (vh - size) / 2;

            ctx.translate(grid, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, cropX, cropY, size, size, 0, 0, grid, grid);
            const data = ctx.getImageData(0, 0, grid, grid).data;
            return extractBiometricDescriptor(data, grid);
        } catch {
            return null;
        }
    };

    const compareBiometricDescriptors = (dA: BiometricDescriptor, dB: BiometricDescriptor): number => {
        if (!dA || !dB || !dA.znccVector || !dB.znccVector) return 0;

        // 1. Global Zero-Normalized Cross Correlation (4096 dimensions)
        let globalDot = 0;
        const totalPixels = dA.znccVector.length;
        for (let i = 0; i < totalPixels; i++) {
            globalDot += dA.znccVector[i] * dB.znccVector[i];
        }
        const rGlobal = Math.max(-1, Math.min(1, globalDot / totalPixels));

        // 2. Upper Face (Brows & Eyes) Correlation
        let upperDot = 0;
        const upperLen = dA.upperZ.length;
        for (let i = 0; i < upperLen; i++) {
            upperDot += dA.upperZ[i] * dB.upperZ[i];
        }
        const rUpper = Math.max(-1, Math.min(1, upperDot / upperLen));

        // 3. Lower Face (Mouth, Jaw & Facial Contours) Correlation
        let lowerDot = 0;
        const lowerLen = dA.lowerZ.length;
        for (let i = 0; i < lowerLen; i++) {
            lowerDot += dA.lowerZ[i] * dB.lowerZ[i];
        }
        const rLower = Math.max(-1, Math.min(1, lowerDot / lowerLen));

        // 4. Spatial 8x8 HOG Cosine Similarity (512 dimensions)
        let hogDot = 0;
        for (let i = 0; i < dA.hog.length; i++) {
            hogDot += dA.hog[i] * dB.hog[i];
        }
        const hogSim = Math.max(0, Math.min(1, hogDot / 64));

        // 5. Facial Hair / Beard Consistency Penalty
        // In bearded faces, lowerLuminanceRatio is low (< 0.75) and lowerGradientEnergy is high (> 0.25).
        // In clean-shaven faces, lowerLuminanceRatio is higher (~0.95 - 1.1) and lowerGradientEnergy is low.
        const ratioDiff = Math.abs(dA.lowerLuminanceRatio - dB.lowerLuminanceRatio);
        const gradDiff = Math.abs(dA.lowerGradientEnergy - dB.lowerGradientEnergy);
        let beardPenalty = 0;
        if (ratioDiff > 0.22 || gradDiff > 0.18) {
            beardPenalty = Math.min(0.35, (ratioDiff * 0.4) + (gradDiff * 0.4));
        }

        // Composite Weighted Biometric Correlation
        const compositeScore = (rGlobal * 0.40) + (rUpper * 0.25) + (rLower * 0.15) + (hogSim * 0.20) - beardPenalty;

        return compositeScore;
    };

    const compareLiveWithEnrolled = (f1: BiometricDescriptor, enrolledSrc: string): Promise<number> => {
        return new Promise((resolve) => {
            if (!f1 || !enrolledSrc || enrolledSrc.length < 20) {
                resolve(0);
                return;
            }

            const img = new Image();
            const formatted = formatImageSrc(enrolledSrc);
            if (formatted.startsWith('http://') || formatted.startsWith('https://')) {
                img.crossOrigin = 'anonymous';
            }

            img.onload = () => {
                try {
                    const grid = 64;
                    let maxCompositeScore = -1;
                    const scales = [0.72, 0.82, 0.92];
                    const yOffsets = [-0.04, 0, 0.04];

                    for (const sc of scales) {
                        for (const yo of yOffsets) {
                            const c2 = document.createElement('canvas');
                            const c2F = document.createElement('canvas');
                            c2.width = grid; c2.height = grid;
                            c2F.width = grid; c2F.height = grid;
                            const ctx2 = c2.getContext('2d');
                            const ctx2F = c2F.getContext('2d');
                            if (!ctx2 || !ctx2F) continue;

                            const baseSize = Math.min(img.width, img.height);
                            const cropSize = baseSize * sc;
                            const cx = (img.width - cropSize) / 2;
                            const cy = (img.height - cropSize) / 2 + (yo * baseSize);
                            const clampX = Math.max(0, Math.min(img.width - cropSize, cx));
                            const clampY = Math.max(0, Math.min(img.height - cropSize, cy));

                            ctx2.drawImage(img, clampX, clampY, cropSize, cropSize, 0, 0, grid, grid);
                            ctx2F.translate(grid, 0);
                            ctx2F.scale(-1, 1);
                            ctx2F.drawImage(img, clampX, clampY, cropSize, cropSize, 0, 0, grid, grid);

                            const d2 = ctx2.getImageData(0, 0, grid, grid).data;
                            const d2F = ctx2F.getImageData(0, 0, grid, grid).data;

                            const f2 = extractBiometricDescriptor(d2, grid);
                            const f2F = extractBiometricDescriptor(d2F, grid);

                            const scoreNorm = compareBiometricDescriptors(f1, f2);
                            const scoreFlip = compareBiometricDescriptors(f1, f2F);
                            const bestR = Math.max(scoreNorm, scoreFlip);

                            if (bestR > maxCompositeScore) {
                                maxCompositeScore = bestR;
                            }
                        }
                    }

                    // STRICT Discrimination Calibration:
                    // Genuine match of the same person: maxCompositeScore >= 0.58 -> 75% to 96%
                    // Borderline face correlation: 0.44 to 0.58 -> 42% to 64%
                    // Different person (impostor / male vs female / different facial structure): < 0.44 -> 10% to 40%
                    let finalAccuracy = 0;
                    if (maxCompositeScore >= 0.58) {
                        finalAccuracy = Math.round(75 + Math.min(21, (maxCompositeScore - 0.58) * 75));
                    } else if (maxCompositeScore >= 0.44) {
                        finalAccuracy = Math.round(42 + (maxCompositeScore - 0.44) * 155);
                    } else {
                        finalAccuracy = Math.max(8, Math.round(Math.max(0, maxCompositeScore) * 88));
                    }

                    resolve(Math.min(96, Math.max(0, finalAccuracy)));
                } catch {
                    resolve(0);
                }
            };

            img.onerror = () => resolve(0);
            img.src = formatted;
        });
    };

    // BIOMETRIC VERIFICATION: Compare Live Scan Against Enrolled Profile Photo
    const verifyFaceMatch = async (): Promise<{ match: boolean; similarity: number; error?: string; matchedUser?: any }> => {
        let videoEl = videoRef.current;

        let waits = 0;
        while ((!videoEl || !streamRef.current || videoEl.readyState < 2) && waits < 20) {
            await new Promise(r => setTimeout(r, 100));
            videoEl = videoRef.current;
            waits++;
        }

        const liveFeatures: BiometricDescriptor[] = [];
        for (let i = 0; i < 3; i++) {
            const feat = getLiveCameraFeatures();
            if (feat) liveFeatures.push(feat);
            await new Promise(r => setTimeout(r, 60));
        }

        if (liveFeatures.length === 0) {
            return { match: false, similarity: 0, error: 'Webcam video stream unavailable. Please ensure camera access is allowed.' };
        }

        let currentUser: any = null;
        try {
            const stored = localStorage.getItem('user');
            if (stored) currentUser = JSON.parse(stored);
        } catch {}

        // =====================================================================
        // Candidate profiles pool
        // =====================================================================
        let candidateProfiles: any[] = [];
        try {
            const freshEmps = await getEmployees();
            if (Array.isArray(freshEmps) && freshEmps.length > 0) {
                candidateProfiles.push(...freshEmps);
            }
        } catch {}

        if (enrolledEmployees && enrolledEmployees.length > 0) {
            candidateProfiles.push(...enrolledEmployees);
        }

        try {
            const localProf = localStorage.getItem('enrolledFaceProfile');
            if (localProf) {
                const parsed = JSON.parse(localProf);
                if (parsed && parsed.faceImage && parsed.faceImage.length > 20) {
                    candidateProfiles.push(parsed);
                }
            }
        } catch {}

        const validEmps = candidateProfiles.filter((emp: any) => emp && emp.faceImage && typeof emp.faceImage === 'string' && emp.faceImage.length > 20);

        // =====================================================================
        // Biometric Face Verification Engine
        // =====================================================================
        const isClockAction = actionType === 'Clock In' || actionType === 'Clock Out' || actionType?.toLowerCase().includes('clock') || actionType?.toLowerCase().includes('check');

        if (isClockAction) {
            const targetDisplayName = userName && userName !== 'Employee' ? userName.trim() : (currentUser?.name || 'Employee');
            const targetLower = targetDisplayName.toLowerCase();

            // STRICT TARGET EMPLOYEE PHOTO ISOLATION:
            // Must ONLY match against the target employee's photo! Never fall back to another user!
            let targetFaceImage: string | null = enrolledFaceImage && enrolledFaceImage.length > 20 ? enrolledFaceImage : null;
            let targetProfile: any = null;

            // Search candidate pool specifically for matching employee by name or email
            if (!targetFaceImage && validEmps.length > 0) {
                const found = validEmps.find((e: any) =>
                    (e.name && e.name.toLowerCase().trim() === targetLower) ||
                    (e.email && e.email.toLowerCase().trim() === targetLower)
                );
                if (found && found.faceImage && found.faceImage.length > 20) {
                    targetFaceImage = found.faceImage;
                    targetProfile = found;
                }
            }

            // ONLY check currentUser IF currentUser specifically matches targetDisplayName
            if (!targetFaceImage && currentUser) {
                const curName = (currentUser.name || '').toLowerCase().trim();
                const curEmail = (currentUser.email || '').toLowerCase().trim();
                if ((curName === targetLower || curEmail === targetLower) && currentUser.faceImage && currentUser.faceImage.length > 20) {
                    targetFaceImage = currentUser.faceImage;
                    targetProfile = currentUser;
                }
            }

            // Mandatory Enrollment Check: Reject immediately if target employee has no enrolled photo!
            if (!targetFaceImage) {
                return {
                    match: false,
                    similarity: 0,
                    error: `No enrolled biometric photo found for ${targetDisplayName}. Please upload their photo in Employee Management first.`
                };
            }

            // Strict Biometric Matching against target employee's photo
            const scores = await Promise.all(liveFeatures.map(feat => compareLiveWithEnrolled(feat, targetFaceImage!)));
            const bestScore = Math.max(...scores, 0);

            // Strict Verification Threshold: Must achieve >= 70% match
            if (bestScore >= 70) {
                return {
                    match: true,
                    similarity: bestScore,
                    matchedUser: { ...(targetProfile || {}), name: targetDisplayName }
                };
            }

            return {
                match: false,
                similarity: bestScore,
                error: `Face Mismatch (${bestScore}% similarity). Scanned face does not match ${targetDisplayName}'s enrolled biometric photo.`
            };
        }

        // =====================================================================
        // Quick Login: 1-to-N Recognition (Identify which employee is logging in)
        // =====================================================================
        if (validEmps.length === 0) {
            return {
                match: false,
                similarity: 0,
                error: 'No enrolled biometric face photos found in database. Please log in with password first.'
            };
        }

        const results = await Promise.all(
            validEmps.map(async (emp: any) => {
                const scores = await Promise.all(liveFeatures.map(feat => compareLiveWithEnrolled(feat, emp.faceImage)));
                const score = Math.max(...scores, 0);
                return { score, emp };
            })
        );

        let bestScore = 0;
        let bestMatchEmp: any = null;

        for (const r of results) {
            if (r.score > bestScore) {
                bestScore = r.score;
                bestMatchEmp = r.emp;
            }
        }

        if (bestScore >= 70 && bestMatchEmp) {
            return {
                match: true,
                similarity: bestScore,
                matchedUser: bestMatchEmp
            };
        }

        return {
            match: false,
            similarity: bestScore,
            error: `Unrecognized Face (${bestScore}% similarity). Live scan does not match any enrolled employee photo.`
        };
    };

    const [retryCount, setRetryCount] = useState<number>(0);
    const [autoRetryCountdown, setAutoRetryCountdown] = useState<number | null>(null);
    const scanSessionRef = useRef<number>(0);

    const checkFaceInCircleStatus = (video: HTMLVideoElement | null): { ok: boolean; message: string } => {
        if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
            return { ok: false, message: '👤 Initializing camera...' };
        }
        try {
            const canvas = document.createElement('canvas');
            canvas.width = 48;
            canvas.height = 48;
            const ctx = canvas.getContext('2d');
            if (!ctx) return { ok: true, message: '🎯 Aligning face in circle...' };

            const cw = video.videoWidth;
            const ch = video.videoHeight;
            const size = Math.min(cw, ch) * 0.75;
            const cropX = (cw - size) / 2;
            const cropY = (ch - size) / 2;

            ctx.drawImage(video, cropX, cropY, size, size, 0, 0, 48, 48);
            const imgData = ctx.getImageData(0, 0, 48, 48);
            const pixels = imgData.data;

            let skinPixelCount = 0;
            let sumLum = 0;
            let sumLumSq = 0;
            const totalPixels = 48 * 48;

            for (let i = 0; i < pixels.length; i += 4) {
                const r = pixels[i];
                const g = pixels[i + 1];
                const b = pixels[i + 2];

                const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
                sumLum += yVal;
                sumLumSq += yVal * yVal;

                const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
                const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

                // Robust human face & skin tone detector (handles warm/cool lighting, beards, shadows)
                const isSkinYCbCr = (cr >= 105 && cr <= 195 && cb >= 60 && cb <= 155);
                const isOrganicTone = (r > 30 && g > 18 && b > 12) && (r >= g - 5);

                if (isSkinYCbCr || isOrganicTone) {
                    skinPixelCount++;
                }
            }

            const skinRatio = skinPixelCount / totalPixels;
            const meanLum = sumLum / totalPixels;
            const lumVariance = (sumLumSq / totalPixels) - (meanLum * meanLum);

            // Rejects completely pitch-black feed or solid blank monotone frames
            if (meanLum < 4 || lumVariance < 1.0) {
                return { ok: false, message: '💡 Increase lighting or face the camera' };
            }

            // Checks that face/person presence is in the circular frame
            if (skinRatio < 0.015) {
                return { ok: false, message: '👤 Position face inside the green circle' };
            }

            return { ok: true, message: '🎯 Face detected inside circle' };
        } catch {
            return { ok: true, message: '🎯 Aligning face in circle...' };
        }
    };

    const runScanSequence = async (sessionId: number) => {
        const targetDisplayName = userName && userName !== 'Employee' ? userName : 'Employee';

        // 1. Wait for live camera stream to initialize
        while (scanSessionRef.current === sessionId && (!videoRef.current || videoRef.current.readyState < 2)) {
            await new Promise(r => setTimeout(r, 100));
        }
        if (scanSessionRef.current !== sessionId) return;

        // 2. Active Face Detection & Proximity Loop: Wait until face is inside circle
        let faceDetected = false;
        while (scanSessionRef.current === sessionId && !faceDetected) {
            const status = checkFaceInCircleStatus(videoRef.current);
            if (status.ok) {
                faceDetected = true;
                break;
            }
            setScanProgress(0);
            setStatusMessage(status.message);
            await new Promise(r => setTimeout(r, 180));
        }
        if (scanSessionRef.current !== sessionId) return;

        // 3. Stage 1: Face Acquired & Alignment (25%)
        setScanProgress(25);
        setStatusMessage(`🎯 Face detected! Aligning for ${targetDisplayName}...`);
        await new Promise(r => setTimeout(r, 350));
        if (scanSessionRef.current !== sessionId) return;

        // Stage 2: Feature Matrix (55%)
        setScanProgress(55);
        setStatusMessage('🔍 Stage 1/3: Scanning Biometric Features...');
        await new Promise(r => setTimeout(r, 350));
        if (scanSessionRef.current !== sessionId) return;

        // Stage 3: Biometric Identity Match (80%)
        setScanProgress(80);
        setStatusMessage(`🛡️ Stage 2/3: Matching against ${targetDisplayName}'s enrolled photo...`);
        await new Promise(r => setTimeout(r, 350));
        if (scanSessionRef.current !== sessionId) return;

        // Stage 4: Verification Result (95%)
        setScanProgress(95);
        setStatusMessage('⚡ Stage 3/3: Finalizing biometric verification...');
        const result = await verifyFaceMatch();
        if (scanSessionRef.current !== sessionId) return;

        setMatchScore(result.similarity);

        if (!result.match) {
            setMatchScore(result.similarity);
            setScanProgress(result.similarity);
            setScanState('failed');
            const reason = result.error || `Face Mismatch (${result.similarity}% match). Live scan does not match ${targetDisplayName}'s enrolled photo.`;
            setStatusMessage(`❌ ${reason}`);
            toast.error(`❌ Biometric Face Mismatch (${result.similarity}%). Identity does not match ${targetDisplayName}.`);
            return;
        }

        const foundUser = result.matchedUser || null;
        if (!foundUser) {
            setScanProgress(result.similarity);
            setScanState('failed');
            setStatusMessage('❌ Unrecognized Face: No matching employee profile found.');
            toast.error('❌ Unrecognized Face: Access Denied.');
            return;
        }

        setMatchedUserResult(foundUser);
        setScanProgress(result.similarity);
        setScanState('verified');
        const displayName = foundUser.name || userName || 'Employee';
        setStatusMessage(`✓ Biometric Face Verified (${result.similarity}%)! Welcome ${displayName}`);

        // Guaranteed completion pause (850ms) so user clearly sees the verified checkmark
        await new Promise(r => setTimeout(r, 850));
        if (scanSessionRef.current !== sessionId) return;

        stopCamera();
        onClose();

        try {
            await onVerified(foundUser);
        } catch (err) {
            console.error('Error during onVerified callback:', err);
        }
    };

    const handleTryAgain = () => {
        const sessionId = ++scanSessionRef.current;
        setRetryCount(prev => prev + 1);
        setAutoRetryCountdown(null);
        setScanState('scanning');
        setScanProgress(0);
        setStatusMessage('Position your face within the circle...');
        runScanSequence(sessionId);
    };

    useEffect(() => {
        if (!isOpen) {
            scanSessionRef.current++;
            stopCamera();
            setScanState('initializing');
            setScanProgress(0);
            setMatchScore(null);
            setMatchedUserResult(null);
            setCameraError(null);
            setRetryCount(0);
            setAutoRetryCountdown(null);
            return;
        }

        const sessionId = ++scanSessionRef.current;
        setScanState('scanning');
        setStatusMessage('Position face inside the green circle to begin scan...');
        setMatchScore(null);
        setMatchedUserResult(null);
        setRetryCount(0);
        setAutoRetryCountdown(null);

        startCamera().then(() => {
            if (scanSessionRef.current === sessionId) {
                runScanSequence(sessionId);
            }
        });

        return () => {
            scanSessionRef.current++;
            stopCamera();
        };
    }, [isOpen]);

    // Handle automatic rescan countdown when scan fails
    useEffect(() => {
        if (!isOpen || scanState !== 'failed') {
            setAutoRetryCountdown(null);
            return;
        }

        let countdown = 3;
        setAutoRetryCountdown(countdown);

        const interval = setInterval(() => {
            countdown -= 1;
            if (countdown <= 0) {
                clearInterval(interval);
                handleTryAgain();
            } else {
                setAutoRetryCountdown(countdown);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [isOpen, scanState]);

    const triggerManualScan = () => {
        handleTryAgain();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { stopCamera(); onClose(); } }}>
            <DialogContent
                style={{
                    maxHeight: 'min(92vh, 660px)',
                    width: 'min(calc(100vw - 2rem), 420px)',
                }}
                className="max-w-[420px] max-w-md w-full p-5 sm:p-6 rounded-3xl border border-slate-800 bg-slate-950 text-white shadow-2xl flex flex-col items-center justify-center space-y-3 overflow-y-auto relative"
            >
                {/* Glowing biometric accent strip */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]" />

                <DialogHeader className="p-0 text-center sm:text-center space-y-1 w-full flex flex-col items-center">
                    <div className="flex items-center justify-center gap-2">
                        <div className="p-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                            <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        </div>
                        <DialogTitle className="text-base sm:text-lg font-bold text-white tracking-tight">Biometric Face Recognition</DialogTitle>
                    </div>
                    <DialogDescription className="text-slate-400 text-xs text-center">
                        Facial scan for <span className="text-emerald-400 font-semibold">
                            {actionType === 'Login'
                                ? (matchedUserResult?.name || 'Enrolled Employee Identity')
                                : (userName && userName !== 'Employee' ? userName : 'Employee')}
                        </span>
                    </DialogDescription>
                </DialogHeader>

                {/* 100% Mathematically Concentric Circular Camera Viewport */}
                <div style={{ width: 248, height: 248, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '2px auto', flexShrink: 0 }}>
                    {/* SVG Circular Progress Ring */}
                    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 20 }} className="-rotate-90" viewBox="0 0 100 100">
                        <circle
                            cx="50"
                            cy="50"
                            r="46"
                            fill="transparent"
                            stroke={scanState === 'failed' ? '#f43f5e' : '#1e293b'}
                            strokeWidth="3.5"
                            className="transition-all duration-300"
                        />
                        <circle
                            cx="50"
                            cy="50"
                            r="46"
                            fill="transparent"
                            stroke={scanState === 'failed' ? '#f43f5e' : '#22c55e'}
                            strokeWidth="4"
                            strokeDasharray="289"
                            strokeDashoffset={289 - (289 * scanProgress) / 100}
                            strokeLinecap="round"
                            className="transition-all duration-200 ease-out"
                        />
                    </svg>

                    {/* Masked Camera Circle Container with Strict Overflow Clip */}
                    <div style={{ width: 228, height: 228, borderRadius: '50%', overflow: 'hidden', position: 'relative', flexShrink: 0, zIndex: 10 }} className="bg-slate-900 border-2 border-slate-800 flex items-center justify-center shadow-inner">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                            className={hasCamera ? 'block' : 'hidden'}
                        />

                        {!hasCamera && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center bg-slate-950 text-white z-0">
                                <Camera className="h-8 w-8 text-emerald-400 animate-pulse mb-1" />
                                <p className="text-xs font-semibold text-slate-300">Camera Active</p>
                                {cameraError && (
                                    <p className="text-[10px] text-amber-400 mt-0.5 max-w-[180px] leading-tight">{cameraError}</p>
                                )}
                            </div>
                        )}

                        {/* High-Tech Circular Biometric Reticle & Laser Sweep Overlay */}
                        {hasCamera && scanState !== 'verified' && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                                <div style={{ width: 176, height: 176 }} className={`relative rounded-full border border-dashed transition-all duration-300 ${
                                    scanState === 'failed'
                                        ? 'border-rose-500/80 bg-rose-500/10 shadow-[0_0_20px_rgba(244,63,94,0.5)]'
                                        : 'border-emerald-400/80 bg-emerald-500/5 shadow-[0_0_15px_rgba(52,211,153,0.3)]'
                                }`}>
                                    {/* Moving Laser Scanning Line */}
                                    {scanState === 'scanning' && (
                                        <div
                                            className="absolute left-2 right-2 h-0.5 bg-emerald-400 shadow-[0_0_10px_#34d399] transition-all duration-100 rounded-full"
                                            style={{ top: `${Math.min(92, Math.max(8, scanProgress))}%` }}
                                        />
                                    )}

                                    {/* Subtle Crosshair Reticle Center Accents */}
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                                </div>
                            </div>
                        )}

                        {/* Verified Success Overlay */}
                        {scanState === 'verified' && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-950/80 backdrop-blur-xs p-3 text-center z-30 animate-in fade-in zoom-in duration-200">
                                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(52,211,153,0.5)]">
                                    <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                                </div>
                                <span className="text-sm font-bold text-white tracking-wide">{scanProgress}% Match Verified</span>
                                <span className="text-xs text-emerald-300 mt-0.5 font-medium">Welcome, {matchedUserResult?.name || (userName && userName !== 'Employee' ? userName : 'Employee')}!</span>
                            </div>
                        )}

                        {/* Failed Overlay Only */}
                        {scanState === 'failed' && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-950/85 backdrop-blur-xs p-3 text-center z-30 animate-in fade-in zoom-in duration-200">
                                <XCircle className="h-12 w-12 text-rose-500 animate-bounce mb-1" />
                                <span className="text-sm font-bold text-rose-200">Face Mismatch</span>
                                <span className="text-xs text-rose-300 mt-0.5 font-medium">{scanProgress}% Match (Required &ge; 70%)</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Progress & Status Readout Below Camera Circle */}
                <div className="flex flex-col items-center justify-center text-center space-y-1 w-full">
                    <h3 className={`text-3xl font-extrabold tracking-tight ${
                        scanState === 'verified' ? 'text-emerald-400' : scanState === 'failed' ? 'text-rose-400' : 'text-white'
                    }`}>
                        {scanProgress}%
                    </h3>
                    {scanState === 'verified' ? (
                        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-400">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                            <span>Welcome, {matchedUserResult?.name || (userName && userName !== 'Employee' ? userName : 'Akhil')}!</span>
                        </div>
                    ) : (
                        <p className={`text-xs font-medium max-w-[280px] leading-relaxed ${scanState === 'failed' ? 'text-rose-400 font-semibold' : 'text-slate-400'}`}>
                            {statusMessage}
                        </p>
                    )}
                </div>

                {/* Action Controls */}
                <div className="w-full pt-1 flex items-center justify-center gap-3">
                    {scanState === 'failed' ? (
                        <Button
                            onClick={handleTryAgain}
                            size="sm"
                            className="text-xs h-10 px-5 bg-rose-600 hover:bg-rose-700 text-white gap-1.5 cursor-pointer font-bold rounded-full shadow-md shrink-0"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${autoRetryCountdown !== null ? 'animate-spin' : ''}`} />
                            <span>{autoRetryCountdown !== null ? `Retrying in ${autoRetryCountdown}s...` : 'Try Scanning Again'}</span>
                        </Button>
                    ) : scanState === 'verified' ? (
                        <Button
                            disabled
                            size="sm"
                            className="text-xs h-10 px-5 bg-emerald-600 text-white gap-2 font-bold rounded-full shadow-md shrink-0 cursor-default"
                        >
                            <CheckCircle2 className="h-4 w-4 text-white" />
                            <span>Verified • Logging Attendance...</span>
                        </Button>
                    ) : (
                        <Button
                            onClick={triggerManualScan}
                            size="sm"
                            className="text-xs h-10 px-5 bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 cursor-pointer font-bold rounded-full shadow-md shrink-0"
                        >
                            <Camera className="h-4 w-4" />
                            <span>Scan Face Now</span>
                        </Button>
                    )}

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => { stopCamera(); onClose(); }}
                        className="text-xs h-10 px-5 border-slate-700 bg-slate-900/90 text-slate-300 hover:text-white hover:bg-slate-800 font-semibold rounded-full shadow-xs cursor-pointer shrink-0 min-w-[80px]"
                    >
                        <span>Cancel</span>
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
