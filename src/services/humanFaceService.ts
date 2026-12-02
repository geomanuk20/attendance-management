import { Human, type Config, type FaceResult, type Result } from '@vladmandic/human';

export const FACEID_MATCH_OPTIONS = {
  order: 2,
  multiplier: 25,
  min: 0.2,
  max: 0.8,
};

export const FACEID_OPTIONS = {
  minConfidence: 0.6,
  minSize: 160, // adaptive for 320-640px webcams (demo uses 224 on HD cams)
  maxTime: 30000,
  blinkMin: 10,
  blinkMax: 800,
  threshold: 0.5, // minimum similarity (50%)
  distanceMin: 0.3,
  distanceMax: 1.2,
  ...FACEID_MATCH_OPTIONS,
};

export interface FaceIdCheckItem {
  status: boolean | undefined;
  val: number;
  label: string;
}

export interface FaceIdChecks {
  faceCount: FaceIdCheckItem;
  faceConfidence: FaceIdCheckItem;
  facingCenter: FaceIdCheckItem;
  lookingCenter: FaceIdCheckItem;
  blinkDetected: FaceIdCheckItem;
  faceSize: FaceIdCheckItem;
  antispoofCheck: FaceIdCheckItem;
  livenessCheck: FaceIdCheckItem;
  distance: FaceIdCheckItem;
  descriptor: FaceIdCheckItem;
  timeout: FaceIdCheckItem;
  elapsedMs: FaceIdCheckItem;
}

export interface BlinkTracker {
  start: number;
  end: number;
  time: number;
  detected: boolean;
}

export function createInitialChecks(): FaceIdChecks {
  return {
    faceCount: { status: false, val: 0, label: 'Single Face' },
    faceConfidence: { status: false, val: 0, label: 'Confidence' },
    facingCenter: { status: false, val: 0, label: 'Facing Center' },
    lookingCenter: { status: false, val: 0, label: 'Looking Center' },
    blinkDetected: { status: false, val: 0, label: 'Blink Liveness' },
    faceSize: { status: false, val: 0, label: 'Face Size' },
    antispoofCheck: { status: false, val: 0, label: 'Anti-Spoof' },
    livenessCheck: { status: false, val: 0, label: 'Liveness' },
    distance: { status: false, val: 0, label: 'Distance' },
    descriptor: { status: false, val: 0, label: 'Embedding' },
    timeout: { status: true, val: 0, label: 'Timeout' },
    elapsedMs: { status: undefined, val: 0, label: 'Elapsed' },
  };
}

export function areAllFaceIdChecksOk(ok: FaceIdChecks): boolean {
  const livenessVerified =
    Boolean(ok.blinkDetected.status) ||
    (Boolean(ok.antispoofCheck.status) && Boolean(ok.livenessCheck.status) && ok.elapsedMs.val >= 1200);

  return Boolean(
    ok.faceCount.status &&
    ok.faceSize.status &&
    livenessVerified &&
    ok.facingCenter.status &&
    ok.faceConfidence.status &&
    ok.antispoofCheck.status &&
    ok.livenessCheck.status &&
    ok.distance.status &&
    ok.descriptor.status
  );
}

const humanConfig: Partial<Config> = {
  cacheSensitivity: 0.01,
  modelBasePath: '/models',
  debug: false,
  async: true,
  filter: { enabled: true, equalization: true, flip: true },
  face: {
    enabled: true,
    detector: { enabled: true, rotation: true, return: true, mask: false, maxDetected: 2, minConfidence: 0.5 },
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
};

let humanInstance: Human | null = null;
let initPromise: Promise<Human> | null = null;

/**
 * Returns the singleton initialized & warmed-up @vladmandic/human instance matching demo/faceid.
 */
export async function getHuman(): Promise<Human> {
  if (humanInstance) return humanInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const human = new Human(humanConfig);
    human.env.perfadd = false;
    human.draw.options.font = 'small-caps 16px "Segoe UI", sans-serif';
    human.draw.options.lineHeight = 18;
    await human.load();
    await human.warmup();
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
 * Exact match.similarity implementation matching @vladmandic/human FACEID_MATCH_OPTIONS.
 */
export function computeEmbeddingSimilarity(embA: number[], embB: number[]): number {
  if (!embA?.length || !embB?.length || embA.length !== embB.length) return 0;

  if (humanInstance) {
    return humanInstance.match.similarity(embA, embB, FACEID_MATCH_OPTIONS);
  }

  let sum = 0;
  for (let i = 0; i < embA.length; i++) {
    const diff = embA[i] - embB[i];
    sum += diff * diff;
  }
  const dist = Math.round(100 * FACEID_MATCH_OPTIONS.multiplier * sum) / 100;
  if (dist === 0) return 1;
  const root = Math.sqrt(dist);
  const norm = (1 - root / 100 - FACEID_MATCH_OPTIONS.min) / (FACEID_MATCH_OPTIONS.max - FACEID_MATCH_OPTIONS.min);
  return Math.round(100 * Math.max(Math.min(norm, 1), 0)) / 100;
}

/**
 * Evaluates a single frame against all demo/faceid validation rules and updates blink state.
 */
export function evaluateFaceIdResult(
  human: Human,
  result: Result,
  blink: BlinkTracker,
  startTimeMs: number
): { checks: FaceIdChecks; face: FaceResult | null; allOk: boolean; statusHint: string } {
  const checks = createInitialChecks();
  const faces = result.face || [];
  checks.faceCount.val = faces.length;
  checks.faceCount.status = faces.length === 1;

  const elapsed = Math.trunc(human.now() - startTimeMs);
  checks.elapsedMs.val = elapsed;
  checks.timeout.status = elapsed <= FACEID_OPTIONS.maxTime;

  let face: FaceResult | null = null;
  let statusHint = faces.length === 0
    ? 'Position your face directly in front of the camera...'
    : 'Multiple faces detected — only one person allowed.';

  if (checks.faceCount.status) {
    face = faces[0];
    const gestures = Object.values(result.gesture || {}).map((g) => g.gesture);

    if (gestures.includes('blink left eye') || gestures.includes('blink right eye')) {
      blink.start = human.now();
    }
    if (blink.start > 0 && !gestures.includes('blink left eye') && !gestures.includes('blink right eye')) {
      blink.end = human.now();
    }
    const blinkDur = Math.abs(blink.end - blink.start);
    if (!blink.detected && blink.end > blink.start && blinkDur > FACEID_OPTIONS.blinkMin && blinkDur < FACEID_OPTIONS.blinkMax) {
      blink.detected = true;
      blink.time = Math.trunc(blinkDur);
    }

    checks.blinkDetected.status = blink.detected;
    checks.blinkDetected.val = blink.time;

    checks.facingCenter.status = gestures.includes('facing center');
    checks.lookingCenter.status = gestures.includes('looking center');

    checks.faceConfidence.val = Math.round((face.faceScore || face.boxScore || 0) * 100) / 100;
    checks.faceConfidence.status = checks.faceConfidence.val >= FACEID_OPTIONS.minConfidence;

    checks.antispoofCheck.val = Math.round((face.real || 0) * 100) / 100;
    checks.antispoofCheck.status = checks.antispoofCheck.val >= FACEID_OPTIONS.minConfidence;

    checks.livenessCheck.val = Math.round((face.live || 0) * 100) / 100;
    checks.livenessCheck.status = checks.livenessCheck.val >= FACEID_OPTIONS.minConfidence;

    checks.faceSize.val = Math.round(Math.min(face.box?.[2] || 0, face.box?.[3] || 0));
    checks.faceSize.status = checks.faceSize.val >= FACEID_OPTIONS.minSize;

    checks.distance.val = Math.round((face.distance || 0) * 100) / 100;
    checks.distance.status = checks.distance.val >= FACEID_OPTIONS.distanceMin && checks.distance.val <= FACEID_OPTIONS.distanceMax;

    checks.descriptor.val = face.embedding?.length || 0;
    checks.descriptor.status = checks.descriptor.val > 0;

    if (!checks.faceSize.status) statusHint = 'Move closer to the camera...';
    else if (!checks.facingCenter.status) statusHint = 'Face the camera straight on...';
    else if (!checks.antispoofCheck.status || !checks.livenessCheck.status) statusHint = 'Verifying real-face anti-spoofing...';
    else if (!checks.blinkDetected.status && elapsed < 1200) statusHint = 'Blink naturally or hold steady for liveness...';
    else statusHint = 'All FaceID checks passed! Verifying identity...';
  }

  return {
    checks,
    face,
    allOk: areAllFaceIdChecksOk(checks),
    statusHint,
  };
}

/**
 * Extracts a facial embedding vector from an enrolled image URL or base64 data URI.
 */
export async function extractEmbeddingFromImageSrc(imgSrc: string): Promise<number[] | null> {
  if (!imgSrc) return null;
  const human = await getHuman();

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    if (!imgSrc.startsWith('data:') && !imgSrc.startsWith('blob:')) {
      el.crossOrigin = 'anonymous';
    }
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load face image'));
    el.src = imgSrc;
  });

  const result = await human.detect(img);
  const face = result.face?.[0];
  if (face?.embedding && face.embedding.length > 0) {
    return Array.from(face.embedding);
  }
  return null;
}
