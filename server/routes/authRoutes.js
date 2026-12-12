import express from 'express';
import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import jpeg from 'jpeg-js';
import Employee from '../models/employeeModel.js';
import { analyzeFaceBuffer } from '../services/humanNodeService.js';

const router = express.Router();

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d',
    });
};

const ensureSeedUsers = async () => {
    try {
        const count = await Employee.countDocuments();
        if (count === 0) {
            console.log('No employees found in DB. Auto-seeding initial users...');
            await Employee.create([
                {
                    name: 'Super Admin',
                    email: 'admin@company.com',
                    password: 'supersecret',
                    role: 'superadmin',
                    phone: '0000000000',
                    department: 'Management',
                    position: 'CEO',
                    salary: 100000,
                    hireDate: new Date(),
                    status: 'Active'
                },
                {
                    name: 'HR Manager',
                    email: 'hr@company.com',
                    password: 'hr123',
                    role: 'hr',
                    phone: '1234567890',
                    department: 'HR',
                    position: 'HR Manager',
                    salary: 50000,
                    hireDate: new Date(),
                    status: 'Active'
                },
                {
                    name: 'Jane Smith',
                    email: 'employee@company.com',
                    password: 'employee123',
                    role: 'employee',
                    phone: '0987654321',
                    department: 'Engineering',
                    position: 'Software Engineer',
                    salary: 4000,
                    hireDate: new Date(),
                    status: 'Active'
                }
            ]);
            console.log('Default users auto-seeded successfully!');
        }
    } catch (err) {
        console.error('Auto-seed failed:', err.message);
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    if (!normalizedEmail || !password) {
        res.status(400);
        throw new Error('Please enter email and password');
    }

    if (mongoose.connection.readyState === 1) {
        await ensureSeedUsers();

        const employee = await Employee.findOne({ email: new RegExp(`^${normalizedEmail}$`, 'i') });

        if (employee) {
            const isMatch = await employee.matchPassword(password);
            if (!isMatch) {
                res.status(401);
                throw new Error('Invalid email or password');
            }

            const empCode = employee.employeeCode || (employee._id ? `EMP-${employee._id.toString().substring(0, 6).toUpperCase()}` : 'EMP-101');
            return res.json({
                _id: employee._id.toString(),
                id: employee._id.toString(),
                name: employee.name,
                email: employee.email,
                role: employee.role,
                position: employee.position,
                department: employee.department,
                companyName: employee.companyName || 'Whiteswan TV News',
                assignedCompanies: Array.isArray(employee.assignedCompanies) ? employee.assignedCompanies : [],
                employeeCode: empCode,
                salary: employee.salary,
                faceImage: employee.faceImage || '',
                hireDate: employee.hireDate || employee.createdAt,
                darkMode: employee.darkMode || false,
                token: generateToken(employee._id),
            });
        }
    }

    res.status(401);
    throw new Error('Invalid email or password');
}));

// @desc    Get all employees with enrolled face profiles for Quick Face ID Login
// @route   GET /api/auth/enrolled-faces
// @access  Public
router.get('/enrolled-faces', asyncHandler(async (req, res) => {
    if (mongoose.connection.readyState === 1) {
        await ensureSeedUsers();
        const employees = await Employee.find({ faceImage: { $exists: true, $ne: '' } })
            .select('_id name email role position department employeeCode faceImage faceEmbedding')
            .lean();
        return res.json(employees);
    }
    res.json([]);
}));

// @desc    Auth user via biometric face login
// @route   POST /api/auth/face-login
// @access  Public
router.post('/face-login', asyncHandler(async (req, res) => {
    const { employeeId, email } = req.body;

    if (!employeeId && !email) {
        res.status(400);
        throw new Error('Employee identifier required for Face Login');
    }

    if (mongoose.connection.readyState === 1) {
        let employee = null;
        if (employeeId && mongoose.Types.ObjectId.isValid(employeeId)) {
            employee = await Employee.findById(employeeId);
        }
        if (!employee && email) {
            employee = await Employee.findOne({ email: new RegExp(`^${email.trim()}$`, 'i') });
        }

        if (employee) {
            const empCode = employee.employeeCode || (employee._id ? `EMP-${employee._id.toString().substring(0, 6).toUpperCase()}` : 'EMP-101');
            return res.json({
                _id: employee._id.toString(),
                id: employee._id.toString(),
                name: employee.name,
                email: employee.email,
                role: employee.role,
                position: employee.position,
                department: employee.department,
                companyName: employee.companyName || 'Whiteswan TV News',
                assignedCompanies: Array.isArray(employee.assignedCompanies) ? employee.assignedCompanies : [],
                employeeCode: empCode,
                salary: employee.salary,
                faceImage: employee.faceImage || '',
                hireDate: employee.hireDate || employee.createdAt,
                darkMode: employee.darkMode || false,
                token: generateToken(employee._id),
            });
        }
    }

    res.status(404);
    throw new Error('Enrolled employee profile not found');
}));

// =========================================================================
// Server-side Biometric Facial Recognition Engine
// =========================================================================
function bilinearSample(pixels, w, h, x, y) {
    const x0 = Math.floor(x);
    const x1 = Math.min(x0 + 1, w - 1);
    const y0 = Math.floor(y);
    const y1 = Math.min(y0 + 1, h - 1);
    const dx = x - x0;
    const dy = y - y0;

    const i00 = (y0 * w + x0) * 4;
    const i10 = (y0 * w + x1) * 4;
    const i01 = (y1 * w + x0) * 4;
    const i11 = (y1 * w + x1) * 4;

    const l00 = 0.299 * pixels[i00] + 0.587 * pixels[i00 + 1] + 0.114 * pixels[i00 + 2];
    const l10 = 0.299 * pixels[i10] + 0.587 * pixels[i10 + 1] + 0.114 * pixels[i10 + 2];
    const l01 = 0.299 * pixels[i01] + 0.587 * pixels[i01 + 1] + 0.114 * pixels[i01 + 2];
    const l11 = 0.299 * pixels[i11] + 0.587 * pixels[i11 + 1] + 0.114 * pixels[i11 + 2];

    return l00 * (1 - dx) * (1 - dy) + l10 * dx * (1 - dy) + l01 * (1 - dx) * dy + l11 * dx * dy;
}

function extractDescriptorFromBuffer(buf, grid = 64) {
    const decoded = jpeg.decode(buf);
    const { width, height, data } = decoded;

    const lum = new Float32Array(grid * grid);
    let sum = 0, sumSq = 0;

    for (let gy = 0; gy < grid; gy++) {
        for (let gx = 0; gx < grid; gx++) {
            const srcX = (gx / grid) * width;
            const srcY = (gy / grid) * height;
            const val = bilinearSample(data, width, height, srcX, srcY);
            const idx = gy * grid + gx;
            lum[idx] = val;
            sum += val;
            sumSq += val * val;
        }
    }

    const mean = sum / (grid * grid);
    const std = Math.sqrt(Math.max(1, (sumSq / (grid * grid)) - (mean * mean)));

    const zncc = new Float32Array(grid * grid);
    for (let i = 0; i < grid * grid; i++) {
        zncc[i] = (lum[i] - mean) / (std + 1e-4);
    }

    const upperLen = 20 * grid;
    const upperZ = new Float32Array(upperLen);
    for (let i = 0; i < upperLen; i++) upperZ[i] = zncc[12 * grid + i];

    const lowerLen = 20 * grid;
    const lowerZ = new Float32Array(lowerLen);
    for (let i = 0; i < lowerLen; i++) lowerZ[i] = zncc[44 * grid + i];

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

    return { zncc, upperZ, lowerZ, hog };
}

function compareDescriptors(dA, dB) {
    let gDot = 0;
    for (let i = 0; i < dA.zncc.length; i++) gDot += dA.zncc[i] * dB.zncc[i];
    const rGlobal = Math.max(-1, Math.min(1, gDot / dA.zncc.length));

    let uDot = 0;
    for (let i = 0; i < dA.upperZ.length; i++) uDot += dA.upperZ[i] * dB.upperZ[i];
    const rUpper = Math.max(-1, Math.min(1, uDot / dA.upperZ.length));

    let lDot = 0;
    for (let i = 0; i < dA.lowerZ.length; i++) lDot += dA.lowerZ[i] * dB.lowerZ[i];
    const rLower = Math.max(-1, Math.min(1, lDot / dA.lowerZ.length));

    let hDot = 0;
    for (let i = 0; i < dA.hog.length; i++) hDot += dA.hog[i] * dB.hog[i];
    const hogSim = Math.max(0, Math.min(1, hDot / 64));

    const composite = (rGlobal * 0.40) + (rUpper * 0.25) + (rLower * 0.15) + (hogSim * 0.20);

    let finalAccuracy = 0;
    if (composite >= 0.68) {
        finalAccuracy = Math.round(75 + Math.min(23, (composite - 0.68) * 72));
    } else if (composite >= 0.55) {
        finalAccuracy = Math.round(45 + (composite - 0.55) * 175);
    } else {
        finalAccuracy = Math.max(5, Math.round(Math.max(0, composite) * 80));
    }
    return { score: Math.min(98, Math.max(0, finalAccuracy)), composite };
}

/**
 * Exact @vladmandic/human match.similarity(embA, embB, { order: 2, multiplier: 25, min: 0.2, max: 0.8 })
 * Returns normalized similarity percentage (0..100). Threshold >= 50 is a match.
 */
function compareHumanEmbeddings(embA, embB) {
    if (!Array.isArray(embA) || !Array.isArray(embB) || embA.length === 0 || embA.length !== embB.length) {
        return 0;
    }
    const multiplier = 25;
    const min = 0.2;
    const max = 0.8;
    let sum = 0;
    for (let i = 0; i < embA.length; i++) {
        const diff = (Number(embA[i]) || 0) - (Number(embB[i]) || 0);
        sum += diff * diff;
    }
    const dist = Math.round(100 * multiplier * sum) / 100;
    if (dist === 0) return 100;
    const root = Math.sqrt(dist);
    const norm = (1 - root / 100 - min) / (max - min);
    const sim = Math.round(100 * Math.max(Math.min(norm, 1), 0)) / 100;
    return Math.round(sim * 100);
}

// @desc    Analyze a live camera frame with @vladmandic/human (used by Mobile APK)
// @route   POST /api/auth/analyze-face
// @access  Public
router.post('/analyze-face', asyncHandler(async (req, res) => {
    const { liveImage } = req.body;
    if (!liveImage || typeof liveImage !== 'string' || liveImage.length < 100) {
        return res.status(400).json({ detected: false, error: 'Live image frame required' });
    }
    try {
        const cleanB64 = liveImage.includes('base64,') ? liveImage.split('base64,')[1] : liveImage;
        const buf = Buffer.from(cleanB64, 'base64');
        const analysis = await analyzeFaceBuffer(buf);
        return res.json({
            detected: analysis.detected,
            faceCount: analysis.faceCount,
            faceScore: analysis.faceScore,
            realScore: analysis.realScore,
            liveScore: analysis.liveScore,
            distance: analysis.distance,
            faceSize: analysis.faceSize,
            hasEmbedding: Boolean(analysis.embedding && analysis.embedding.length > 0),
            embeddingLength: analysis.embedding?.length || 0,
            isLive: analysis.isLive,
            gestures: analysis.gestures,
        });
    } catch (err) {
        return res.status(400).json({ detected: false, error: err?.message || 'Failed to analyze frame' });
    }
}));

// @desc    Strict Biometric Face Verification for Mobile & Web
// @route   POST /api/auth/verify-face
// @access  Public
router.post('/verify-face', asyncHandler(async (req, res) => {
    const { liveImage, liveness, employeeId, action } = req.body;
    let liveEmbedding = req.body.liveEmbedding;

    // Server-side liveness & anti-spoofing validation when supplied by Human AI
    if (liveness && typeof liveness === 'object') {
        const realOk = typeof liveness.realScore === 'number' ? liveness.realScore >= 0.40 : true;
        const liveOk = typeof liveness.liveScore === 'number' ? liveness.liveScore >= 0.40 : true;
        if (liveness.isLive === false || (!realOk && !liveOk && !liveness.blinked)) {
            return res.status(401).json({
                verified: false,
                similarity: 0,
                error: 'Liveness / anti-spoofing check failed. Please blink naturally in front of the camera.'
            });
        }
    }

    let hasEmbedding = Array.isArray(liveEmbedding) && liveEmbedding.length >= 64;

    if (!hasEmbedding && (!liveImage || typeof liveImage !== 'string' || liveImage.length < 100)) {
        return res.status(400).json({
            verified: false,
            similarity: 0,
            error: 'Live face camera capture frame or embedding required'
        });
    }

    let liveBuf = null;
    let liveDesc = null;
    let serverAnalysis = null;
    if (liveImage && typeof liveImage === 'string' && liveImage.length >= 100) {
        try {
            const cleanB64 = liveImage.includes('base64,') ? liveImage.split('base64,')[1] : liveImage;
            liveBuf = Buffer.from(cleanB64, 'base64');
            if (!hasEmbedding) {
                try {
                    serverAnalysis = await analyzeFaceBuffer(liveBuf);
                    if (!serverAnalysis.detected || !serverAnalysis.embedding) {
                        return res.status(401).json({
                            verified: false,
                            similarity: 0,
                            error: serverAnalysis.faceCount > 1
                                ? 'Multiple faces detected. Ensure only one person is in frame.'
                                : 'No clear human face detected. Look directly at the camera.'
                        });
                    }
                    if (serverAnalysis.realScore < 0.40 && serverAnalysis.liveScore < 0.40) {
                        return res.status(401).json({
                            verified: false,
                            similarity: 0,
                            error: 'Anti-spoofing / liveness check failed. Please use a live camera face.'
                        });
                    }
                    liveEmbedding = serverAnalysis.embedding;
                    hasEmbedding = true;
                } catch (humanErr) {
                    console.warn('Human Node analysis fallback:', humanErr?.message);
                }
            }
            if (!hasEmbedding) {
                liveDesc = extractDescriptorFromBuffer(liveBuf);
            }
        } catch (e) {
            if (!hasEmbedding) {
                return res.status(400).json({ verified: false, similarity: 0, error: 'Could not decode camera image frame' });
            }
        }
    }

    // 1-to-1 Matching for Clock In / Clock Out
    if ((action === 'clockIn' || action === 'clockOut' || employeeId) && action !== 'login') {
        let emp = null;
        if (employeeId && mongoose.Types.ObjectId.isValid(employeeId)) {
            emp = await Employee.findById(employeeId);
        }
        if (!emp && req.body.email) {
            emp = await Employee.findOne({ email: new RegExp(`^${req.body.email.trim()}$`, 'i') });
        }

        let hasEnrolledEmb = Array.isArray(emp?.faceEmbedding) && emp.faceEmbedding.length === liveEmbedding?.length;
        const hasEnrolledImg = emp?.faceImage && emp.faceImage.length >= 50;

        if (!emp || (!hasEnrolledEmb && !hasEnrolledImg)) {
            return res.status(404).json({
                verified: false,
                similarity: 0,
                error: `No enrolled biometric photo found for ${emp?.name || 'this employee'}.`
            });
        }

        // Auto-extract and cache @vladmandic/human embedding if employee only had a legacy faceImage
        if (hasEmbedding && !hasEnrolledEmb && hasEnrolledImg) {
            try {
                const enrolledB64 = emp.faceImage.includes('base64,') ? emp.faceImage.split('base64,')[1] : emp.faceImage;
                const enrolledBuf = Buffer.from(enrolledB64, 'base64');
                const enrolledAnalysis = await analyzeFaceBuffer(enrolledBuf);
                if (enrolledAnalysis?.embedding?.length === liveEmbedding.length) {
                    emp.faceEmbedding = enrolledAnalysis.embedding;
                    await emp.save().catch(() => {});
                    hasEnrolledEmb = true;
                }
            } catch {}
        }

        let score = 0;
        let verified = false;

        if (hasEmbedding && hasEnrolledEmb) {
            score = compareHumanEmbeddings(liveEmbedding, emp.faceEmbedding);
            verified = score >= 50;
        } else if (liveDesc && hasEnrolledImg) {
            const enrolledB64 = emp.faceImage.includes('base64,') ? emp.faceImage.split('base64,')[1] : emp.faceImage;
            const enrolledBuf = Buffer.from(enrolledB64, 'base64');
            const enrolledDesc = extractDescriptorFromBuffer(enrolledBuf);
            const cmp = compareDescriptors(liveDesc, enrolledDesc);
            score = cmp.score;
            verified = cmp.score >= 70 && cmp.composite >= 0.65;
        }

        if (verified) {
            return res.json({
                verified: true,
                similarity: score,
                employee: {
                    _id: emp._id.toString(),
                    name: emp.name,
                    email: emp.email,
                    role: emp.role,
                    position: emp.position,
                }
            });
        }

        return res.status(401).json({
            verified: false,
            similarity: score,
            error: `Face Mismatch (${score}% match). Scanned face does not match ${emp.name}'s enrolled biometric photo.`
        });
    }

    // 1-to-N Matching for Quick Face Scan Login
    const employees = await Employee.find({
        $or: [
            { faceImage: { $exists: true, $ne: '' } },
            { faceEmbedding: { $exists: true, $not: { $size: 0 } } }
        ]
    }).lean();
    if (!employees || employees.length === 0) {
        return res.status(404).json({
            verified: false,
            similarity: 0,
            error: 'No enrolled employee face photos found in database.'
        });
    }

    let bestScore = 0;
    let bestVerified = false;
    let bestEmp = null;

    for (const emp of employees) {
        try {
            let score = 0;
            let isMatch = false;
            if (hasEmbedding && Array.isArray(emp.faceEmbedding) && emp.faceEmbedding.length === liveEmbedding.length) {
                score = compareHumanEmbeddings(liveEmbedding, emp.faceEmbedding);
                isMatch = score >= 50;
            } else if (liveDesc && emp.faceImage && emp.faceImage.length >= 50) {
                const b64 = emp.faceImage.includes('base64,') ? emp.faceImage.split('base64,')[1] : emp.faceImage;
                const empBuf = Buffer.from(b64, 'base64');
                const empDesc = extractDescriptorFromBuffer(empBuf);
                const cmp = compareDescriptors(liveDesc, empDesc);
                score = cmp.score;
                isMatch = cmp.score >= 70 && cmp.composite >= 0.65;
            }
            if (score > bestScore) {
                bestScore = score;
                bestVerified = isMatch;
                bestEmp = emp;
            }
        } catch {}
    }

    // STRICT DISCRIMINATION: Must achieve genuine match
    if (bestVerified && bestEmp) {
        const empCode = bestEmp.employeeCode || (bestEmp._id ? `EMP-${bestEmp._id.toString().substring(0, 6).toUpperCase()}` : 'EMP-101');
        return res.json({
            verified: true,
            similarity: bestScore,
            employee: {
                _id: bestEmp._id.toString(),
                id: bestEmp._id.toString(),
                name: bestEmp.name,
                email: bestEmp.email,
                role: bestEmp.role,
                position: bestEmp.position,
                department: bestEmp.department,
                employeeCode: empCode,
                salary: bestEmp.salary,
                faceImage: bestEmp.faceImage || '',
                hireDate: bestEmp.hireDate || bestEmp.createdAt,
                darkMode: bestEmp.darkMode || false,
                token: generateToken(bestEmp._id),
            }
        });
    }

    return res.status(401).json({
        verified: false,
        similarity: bestScore,
        error: `Unrecognized Face (${bestScore}% similarity). Live scan does not match any enrolled employee photo in database.`
    });
}));

export default router;
