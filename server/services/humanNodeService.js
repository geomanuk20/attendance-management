import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import jpeg from 'jpeg-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Node 25 undici fetch does not support file:// URLs; shim file:// reads for local models/wasm
const origFetch = globalThis.fetch;
if (typeof origFetch === 'function' && !globalThis.__humanFileFetchPatched) {
    globalThis.__humanFileFetchPatched = true;
    globalThis.fetch = async (url, opts) => {
        const str = String(url);
        if (str.startsWith('file://')) {
            const filePath = decodeURIComponent(str.slice(7));
            const buf = fs.readFileSync(filePath);
            return new Response(buf, { status: 200 });
        }
        return origFetch(url, opts);
    };
}

let humanInstance = null;
let initPromise = null;

/**
 * Returns singleton initialized @vladmandic/human instance for Node.js (WASM backend).
 */
export async function getNodeHuman() {
    if (humanInstance) return humanInstance;
    if (initPromise) return initPromise;

    initPromise = (async () => {
        const { Human } = require(path.resolve(__dirname, '../../node_modules/@vladmandic/human/dist/human.node-wasm.js'));
        const modelsDir = path.resolve(__dirname, '../../node_modules/@vladmandic/human/models');
        const wasmDir = path.resolve(__dirname, '../../node_modules/@tensorflow/tfjs-backend-wasm/dist');

        const human = new Human({
            modelBasePath: `file://${modelsDir}/`,
            backend: 'wasm',
            wasmPath: `file://${wasmDir}/`,
            debug: false,
            async: true,
            cacheSensitivity: 0.01,
            face: {
                enabled: true,
                detector: { enabled: true, rotation: true, maxDetected: 2, minConfidence: 0.5 },
                mesh: { enabled: true },
                description: { enabled: true },
                iris: { enabled: true },
                emotion: { enabled: false },
                antispoof: { enabled: true },
                liveness: { enabled: true },
            },
            body: { enabled: false },
            hand: { enabled: false },
            object: { enabled: false },
            gesture: { enabled: true },
            segmentation: { enabled: false },
        });

        await human.load();
        humanInstance = human;
        return human;
    })();

    try {
        return await initPromise;
    } catch (err) {
        initPromise = null;
        throw err;
    }
}

/**
 * Decodes a JPEG image buffer and runs @vladmandic/human face detection,
 * 1024-D embedding extraction, anti-spoofing, and liveness analysis.
 */
export async function analyzeFaceBuffer(imageBuffer) {
    const human = await getNodeHuman();
    const decoded = jpeg.decode(imageBuffer, { useTArray: true });
    const { width, height, data } = decoded;

    // Convert RGBA -> RGB Int32Array [height, width, 3]
    const rgb = new Int32Array(width * height * 3);
    for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
        rgb[j] = data[i];
        rgb[j + 1] = data[i + 1];
        rgb[j + 2] = data[i + 2];
    }

    const tensor = human.tf.tensor3d(rgb, [height, width, 3], 'int32');
    let result;
    try {
        result = await human.detect(tensor);
    } finally {
        human.tf.dispose(tensor);
    }

    const faces = result?.face || [];
    const gestures = (result?.gesture || []).map((g) => g.gesture);

    if (faces.length === 0) {
        return {
            detected: false,
            faceCount: 0,
            faceScore: 0,
            realScore: 0,
            liveScore: 0,
            distance: 0,
            faceSize: 0,
            embedding: null,
            gestures,
            isLive: false,
        };
    }

    const face = faces[0];
    const realScore = typeof face.real === 'number' ? Math.round(face.real * 100) / 100 : 0;
    const liveScore = typeof face.live === 'number' ? Math.round(face.live * 100) / 100 : 0;
    const faceScore = Math.round(((face.faceScore || face.boxScore || 0) * 100)) / 100;
    const distance = typeof face.distance === 'number' ? Math.round(face.distance * 100) / 100 : 0;
    const faceSize = face.box ? Math.round(Math.min(face.box[2] || 0, face.box[3] || 0)) : 0;
    const embedding = Array.isArray(face.embedding) && face.embedding.length > 0 ? Array.from(face.embedding) : null;
    const isLive = realScore >= 0.45 && liveScore >= 0.45;

    return {
        detected: faces.length === 1,
        faceCount: faces.length,
        faceScore,
        realScore,
        liveScore,
        distance,
        faceSize,
        embedding,
        gestures,
        isLive,
    };
}
