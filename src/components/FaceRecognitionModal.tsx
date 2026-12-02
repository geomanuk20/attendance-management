import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Camera, CheckCircle2, Scan, ShieldCheck, RefreshCw, AlertCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getEmployees, verifyFaceBiometric, type FaceLivenessPayload } from '../services/api';
import {
    computeEmbeddingSimilarity,
    createInitialChecks,
    evaluateFaceIdResult,
    extractEmbeddingFromImageSrc,
    FACEID_OPTIONS,
    getHuman,
    type BlinkTracker,
    type FaceIdChecks,
} from '../services/humanFaceService';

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
    const [faceChecks, setFaceChecks] = useState<FaceIdChecks>(createInitialChecks());

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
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

                // Enable hardware camera flash / torch if supported by device
                try {
                    const track = stream.getVideoTracks()[0];
                    if (track && (track as any).getCapabilities) {
                        const caps = (track as any).getCapabilities();
                        if (caps && caps.torch) {
                            await (track as any).applyConstraints({ advanced: [{ torch: true }] });
                        }
                    }
                } catch {}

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
        // Calibrated to avoid false rejections from standard webcam lighting changes
        const ratioDiff = Math.abs(dA.lowerLuminanceRatio - dB.lowerLuminanceRatio);
        const gradDiff = Math.abs(dA.lowerGradientEnergy - dB.lowerGradientEnergy);
        let beardPenalty = 0;
        if (ratioDiff > 0.38 || gradDiff > 0.30) {
            beardPenalty = Math.min(0.12, (ratioDiff * 0.2) + (gradDiff * 0.2));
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

                    // Adapt scales based on whether enrolled photo is square (already cropped face from enrollment)
                    // or rectangular (uncropped webcam / camera photo)
                    const isSquare = Math.abs(img.width - img.height) <= 30;
                    const scales = isSquare ? [0.88, 0.95, 1.0, 1.05] : [0.66, 0.73, 0.82];
                    const yOffsets = isSquare ? [-0.03, 0, 0.03] : [-0.05, 0, 0.04];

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

                    // Strict Biometric Discrimination Boundary:
                    // Genuine match of the same person: maxCompositeScore >= 0.68 -> 75% to 98% (passes verification >= 70%)
                    // Borderline face correlation: 0.55 to 0.68 -> 45% to 68% (strictly rejected)
                    // Different person / impostor / unknown face: < 0.55 -> 5% to 40% (strictly rejected)
                    let finalAccuracy = 0;
                    if (maxCompositeScore >= 0.68) {
                        finalAccuracy = Math.round(75 + Math.min(23, (maxCompositeScore - 0.68) * 72));
                    } else if (maxCompositeScore >= 0.55) {
                        finalAccuracy = Math.round(45 + (maxCompositeScore - 0.55) * 175);
                    } else {
                        finalAccuracy = Math.max(5, Math.round(Math.max(0, maxCompositeScore) * 80));
                    }

                    resolve(Math.min(98, Math.max(0, finalAccuracy)));
                } catch {
                    resolve(0);
                }
            };

            img.onerror = () => resolve(0);
            img.src = formatted;
        });
    };

    // BIOMETRIC VERIFICATION: Compare Live Scan Against Enrolled Profile Photo
    const verifyFaceMatch = async (
        liveEmbedding?: number[] | null,
        liveness?: FaceLivenessPayload | null
    ): Promise<{ match: boolean; similarity: number; error?: string; matchedUser?: any }> => {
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

        const isClockAction = actionType === 'Clock In' || actionType === 'Clock Out' || actionType?.toLowerCase().includes('clock') || actionType?.toLowerCase().includes('check');

        // Authoritative Biometric Verification Engine: Query server-side verification
        if (videoEl && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
            try {
                const snapCanvas = document.createElement('canvas');
                const cropDim = Math.min(videoEl.videoWidth, videoEl.videoHeight);
                snapCanvas.width = 160;
                snapCanvas.height = 160;
                const snapCtx = snapCanvas.getContext('2d');
                if (snapCtx) {
                    const cx = (videoEl.videoWidth - cropDim) / 2;
                    const cy = (videoEl.videoHeight - cropDim) / 2;
                    snapCtx.drawImage(videoEl, cx, cy, cropDim, cropDim, 0, 0, 160, 160);
                    const liveB64 = snapCanvas.toDataURL('image/jpeg', 0.85);

                    const targetEmpId = currentUser?._id || currentUser?.id;
                    const actionParam = isClockAction ? 'clockIn' : 'login';
                    const targetEmail = currentUser?.email || (userName && userName.includes('@') ? userName : undefined);

                    const serverResult = await verifyFaceBiometric(
                        liveB64,
                        actionParam,
                        targetEmpId,
                        targetEmail,
                        liveEmbedding,
                        liveness
                    );

                    if (serverResult.verified && serverResult.similarity >= 50) {
                        return {
                            match: true,
                            similarity: serverResult.similarity,
                            matchedUser: serverResult.employee || currentUser || { name: userName }
                        };
                    } else if (serverResult.similarity > 0 || (serverResult.error && !serverResult.error.includes('unreachable') && !serverResult.error.includes('offline'))) {
                        // Server processed the image and confirmed mismatch / unknown: strictly reject!
                        return {
                            match: false,
                            similarity: serverResult.similarity || 20,
                            error: serverResult.error || 'Unrecognized Face: Live scan does not match enrolled profile.'
                        };
                    }
                }
            } catch (err) {
                console.warn('Server biometric verification unavailable, falling back to local client engine:', err);
            }
        }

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

            // Offline fallback: prefer @vladmandic/human embedding similarity when available
            if (liveEmbedding && liveEmbedding.length > 0) {
                let enrolledEmb: number[] | null =
                    Array.isArray(targetProfile?.faceEmbedding) && targetProfile.faceEmbedding.length > 0
                        ? targetProfile.faceEmbedding
                        : null;
                if (!enrolledEmb && targetFaceImage) {
                    try {
                        enrolledEmb = await extractEmbeddingFromImageSrc(formatImageSrc(targetFaceImage));
                    } catch {}
                }
                if (enrolledEmb && enrolledEmb.length === liveEmbedding.length) {
                    const sim = computeEmbeddingSimilarity(liveEmbedding, enrolledEmb);
                    const pct = Math.round(sim * 100);
                    if (sim >= FACEID_OPTIONS.threshold) {
                        return {
                            match: true,
                            similarity: pct,
                            matchedUser: { ...(targetProfile || {}), name: targetDisplayName }
                        };
                    }
                    return {
                        match: false,
                        similarity: pct,
                        error: `Face Mismatch (${pct}% similarity). Scanned face does not match ${targetDisplayName}'s enrolled biometric photo.`
                    };
                }
            }

            // Legacy pixel fallback if Human embedding unavailable
            const scores = await Promise.all(liveFeatures.map(feat => compareLiveWithEnrolled(feat, targetFaceImage!)));
            const bestScore = Math.max(...scores, 0);

            // Strict Verification Threshold: Must achieve genuine match (>= 70%)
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
                if (liveEmbedding && liveEmbedding.length > 0) {
                    let empEmb: number[] | null =
                        Array.isArray(emp.faceEmbedding) && emp.faceEmbedding.length > 0 ? emp.faceEmbedding : null;
                    if (!empEmb && emp.faceImage) {
                        try {
                            empEmb = await extractEmbeddingFromImageSrc(formatImageSrc(emp.faceImage));
                        } catch {}
                    }
                    if (empEmb && empEmb.length === liveEmbedding.length) {
                        const score = Math.round(computeEmbeddingSimilarity(liveEmbedding, empEmb) * 100);
                        return { score, emp };
                    }
                }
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

        // Strict 1-to-N Recognition: Requires >= 70% match to confirm authentic identity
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
            error: `Face Mismatch (${bestScore}% similarity). Live scan does not match any enrolled employee photo.`
        };
    };

    const [retryCount, setRetryCount] = useState<number>(0);
    const [autoRetryCountdown, setAutoRetryCountdown] = useState<number | null>(null);
    const scanSessionRef = useRef<number>(0);

    const runScanSequence = async (sessionId: number) => {
        const targetDisplayName = userName && userName !== 'Employee' ? userName : 'Employee';
        setFaceChecks(createInitialChecks());

        setStatusMessage('🧠 Loading Human AI FaceID models...');
        let human: Awaited<ReturnType<typeof getHuman>>;
        try {
            human = await getHuman();
        } catch (err) {
            console.warn('Human AI load warning:', err);
            setScanState('failed');
            setStatusMessage('❌ Failed to load Human AI biometric models.');
            return;
        }
        if (scanSessionRef.current !== sessionId) return;

        // 1. Wait for live camera stream to initialize
        while (scanSessionRef.current === sessionId && (!videoRef.current || videoRef.current.readyState < 2)) {
            await new Promise(r => setTimeout(r, 100));
        }
        if (scanSessionRef.current !== sessionId || !videoRef.current) return;

        const videoEl = videoRef.current;
        const blink: BlinkTracker = { start: 0, end: 0, time: 0, detected: false };
        const startTime = human.now();
        let loopActive = true;

        // Continuous background detection loop matching demo/faceid/index.ts
        const runDetectionLoop = async () => {
            if (!loopActive || scanSessionRef.current !== sessionId || videoEl.paused) return;
            try {
                await human.detect(videoEl);
            } catch {}
            if (loopActive && scanSessionRef.current === sessionId) {
                requestAnimationFrame(runDetectionLoop);
            }
        };
        requestAnimationFrame(runDetectionLoop);

        // Continuous validation + canvas draw loop matching demo/faceid/index.ts
        let finalFace: any = null;
        let finalChecks: FaceIdChecks = createInitialChecks();
        let allPassed = false;

        while (scanSessionRef.current === sessionId) {
            const canvas = canvasRef.current;
            if (canvas && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
                if (canvas.width !== videoEl.videoWidth || canvas.height !== videoEl.videoHeight) {
                    canvas.width = videoEl.videoWidth;
                    canvas.height = videoEl.videoHeight;
                }
                const interpolated = human.next(human.result);
                human.draw.canvas(videoEl, canvas);
                await human.draw.all(canvas, interpolated);
            }

            const evalRes = evaluateFaceIdResult(human, human.result, blink, startTime);
            finalChecks = evalRes.checks;
            finalFace = evalRes.face;
            setFaceChecks(evalRes.checks);
            setStatusMessage(evalRes.statusHint);

            const gateKeys = [
                evalRes.checks.faceCount.status,
                evalRes.checks.faceConfidence.status,
                evalRes.checks.facingCenter.status,
                evalRes.checks.lookingCenter.status,
                evalRes.checks.blinkDetected.status,
                evalRes.checks.faceSize.status,
                evalRes.checks.antispoofCheck.status,
                evalRes.checks.livenessCheck.status,
                evalRes.checks.distance.status,
                evalRes.checks.descriptor.status,
            ];
            const passedCount = gateKeys.filter(Boolean).length;
            setScanProgress(Math.round((passedCount / gateKeys.length) * 90));

            if (evalRes.allOk) {
                allPassed = true;
                break;
            }
            if (!evalRes.checks.timeout.status) {
                allPassed = false;
                break;
            }

            await new Promise(r => setTimeout(r, 33));
        }

        loopActive = false;
        if (scanSessionRef.current !== sessionId) return;

        if (!allPassed || !finalFace?.embedding) {
            setScanState('failed');
            setScanProgress(0);
            const reason = !finalChecks.timeout.status
                ? 'FaceID validation timed out. Ensure good lighting, look at camera, and blink naturally.'
                : 'FaceID validation checks did not pass.';
            setStatusMessage(`❌ ${reason}`);
            toast.error(`❌ ${reason}`);
            return;
        }

        const capturedEmbedding = Array.from(finalFace.embedding as number[]);
        const capturedLiveness: FaceLivenessPayload = {
            realScore: finalFace.real || 0,
            liveScore: finalFace.live || 0,
            blinked: blink.detected,
            isLive: true,
        };

        // Server-Side Biometric Validation (95%)
        setScanProgress(95);
        setStatusMessage(`🛡️ Verifying ${targetDisplayName} against MongoDB records...`);
        const result = await verifyFaceMatch(capturedEmbedding, capturedLiveness);
        if (scanSessionRef.current !== sessionId) return;

        setMatchScore(result.similarity);

        if (!result.match) {
            setMatchScore(result.similarity);
            setScanProgress(result.similarity);
            setScanState('failed');
            const isLogin = actionType?.toLowerCase().includes('login');
            const reason = result.error || (isLogin
                ? `Face Not Recognized (${result.similarity}% match). Scanned face did not match any enrolled employee photo.`
                : `Face Mismatch (${result.similarity}% match). Live scan does not match ${targetDisplayName}'s enrolled photo.`);
            setStatusMessage(`❌ ${reason}`);
            if (isLogin) {
                toast.error(`❌ Biometric Face Not Recognized (${result.similarity}%). Ensure good lighting and look directly into the camera.`);
            } else {
                toast.error(`❌ Biometric Face Mismatch (${result.similarity}%). Identity does not match ${targetDisplayName}.`);
            }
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
                    maxHeight: 'min(94vh, 720px)',
                    width: 'min(calc(100vw - 2rem), 460px)',
                    maxWidth: '460px',
                    backgroundColor: '#020617',
                    color: '#ffffff',
                    borderColor: 'rgba(255,255,255,0.18)',
                    padding: '20px',
                }}
                className="max-w-[460px] w-full p-5 sm:p-6 rounded-3xl border border-white/20 bg-slate-950 text-white shadow-2xl flex flex-col items-center justify-center space-y-3 overflow-y-auto relative"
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

                    {/* Display Flash status indicator when camera is active */}
                    {hasCamera && (
                        <div className="inline-flex items-center px-3 py-1 mt-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-semibold shadow-xs animate-in fade-in duration-300">
                            <span>Display Flash Active • Illuminating Face</span>
                        </div>
                    )}
                </DialogHeader>

                {/* Enlarged Concentric Camera Viewport with Intense White Display Flash Halo */}
                <div style={{ width: 290, height: 290, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '4px auto', flexShrink: 0 }}>
                    {/* Outer Glowing White Softbox Halo - Projects forward illumination onto face */}
                    {hasCamera && (
                        <div
                            style={{
                                position: 'absolute',
                                width: 296,
                                height: 296,
                                borderRadius: '50%',
                                backgroundColor: '#ffffff',
                                boxShadow: scanState === 'failed'
                                    ? '0 0 32px 10px rgba(244, 63, 94, 0.55)'
                                    : '0 0 36px 12px rgba(255, 255, 255, 0.35), 0 0 60px 18px rgba(16, 185, 129, 0.28)',
                                pointerEvents: 'none',
                                zIndex: 5,
                            }}
                            className="transition-all duration-300"
                        />
                    )}

                    {/* SVG Circular Progress Ring */}
                    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 20 }} className="-rotate-90" viewBox="0 0 100 100">
                        <circle
                            cx="50"
                            cy="50"
                            r="46"
                            fill="transparent"
                            stroke={scanState === 'failed' ? 'rgba(244, 63, 94, 0.3)' : 'rgba(255, 255, 255, 0.35)'}
                            strokeWidth="3"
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

                    {/* Masked Camera Circle Container - Enlarged to 270px with live Human AI canvas overlay */}
                    <div style={{ width: 270, height: 270, borderRadius: '50%', overflow: 'hidden', position: 'relative', flexShrink: 0, zIndex: 10 }} className="bg-black border-3 border-white flex items-center justify-center shadow-inner">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                            className={hasCamera ? 'block' : 'hidden'}
                        />
                        <canvas
                            ref={canvasRef}
                            style={{
                                position: 'absolute',
                                inset: 0,
                                width: '100%',
                                height: '100%',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                pointerEvents: 'none',
                                zIndex: 15,
                            }}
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

                        {/* Note: Inner dashed circle and moving horizontal laser sweep line REMOVED for clean, unobstructed biometric framing */}

                        {/* Verified Success Overlay */}
                        {scanState === 'verified' && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-950/85 backdrop-blur-xs p-3 text-center z-30 animate-in fade-in zoom-in duration-200">
                                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(52,211,153,0.5)]">
                                    <CheckCircle2 className="h-9 w-9 text-emerald-400" />
                                </div>
                                <span className="text-base font-bold text-white tracking-wide">{scanProgress}% Match Verified</span>
                                <span className="text-xs text-emerald-300 mt-0.5 font-medium">Welcome, {matchedUserResult?.name || (userName && userName !== 'Employee' ? userName : 'Employee')}!</span>
                            </div>
                        )}

                        {/* Failed Overlay Only */}
                        {scanState === 'failed' && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-950/90 backdrop-blur-xs p-3 text-center z-30 animate-in fade-in zoom-in duration-200">
                                <XCircle className="h-14 w-14 text-rose-500 animate-bounce mb-1" />
                                <span className="text-base font-bold text-rose-200">Face Mismatch</span>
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

                    {/* Live FaceID Validation Checklist (matching @vladmandic/human FaceID demo) */}
                    {hasCamera && scanState === 'scanning' && (
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '6px',
                                width: '100%',
                                paddingTop: '8px',
                                fontSize: '10px',
                            }}
                        >
                            {[
                                faceChecks.faceCount,
                                faceChecks.faceConfidence,
                                faceChecks.facingCenter,
                                faceChecks.lookingCenter,
                                faceChecks.blinkDetected,
                                faceChecks.faceSize,
                                faceChecks.antispoofCheck,
                                faceChecks.livenessCheck,
                                faceChecks.distance,
                                faceChecks.descriptor,
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '4px 8px',
                                        borderRadius: '6px',
                                        border: item.status
                                            ? '1px solid rgba(16, 185, 129, 0.45)'
                                            : '1px solid rgba(244, 63, 94, 0.35)',
                                        backgroundColor: item.status
                                            ? 'rgba(16, 185, 129, 0.15)'
                                            : 'rgba(244, 63, 94, 0.1)',
                                        color: item.status ? '#6ee7b7' : '#fda4af',
                                    }}
                                >
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                                        {item.label}
                                    </span>
                                    <span style={{ fontFamily: 'monospace', fontWeight: 700, marginLeft: '4px' }}>
                                        {item.status ? (item.val ? item.val : 'ok') : (item.val ? item.val : 'wait')}
                                    </span>
                                </div>
                            ))}
                        </div>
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
