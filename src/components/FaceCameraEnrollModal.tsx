import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Camera, CheckCircle2, ShieldCheck, RefreshCw, AlertCircle, Scan } from 'lucide-react';
import { toast } from 'sonner';
import {
  createInitialChecks,
  evaluateFaceIdResult,
  extractEmbeddingFromImageSrc,
  getHuman,
  type BlinkTracker,
  type FaceIdChecks,
} from '../services/humanFaceService';

interface FaceCameraEnrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (capturedImageDataUrl: string, faceEmbedding?: number[] | null) => Promise<void> | void;
  userName?: string;
}

export function FaceCameraEnrollModal({
  isOpen,
  onClose,
  onCapture,
  userName = 'Employee',
}: FaceCameraEnrollModalProps) {
  const [hasCamera, setHasCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [capturedEmbedding, setCapturedEmbedding] = useState<number[] | null>(null);

  const [enrollProgress, setEnrollProgress] = useState<number>(0);
  const [enrollStage, setEnrollStage] = useState<'idle' | 'eyes' | 'left' | 'right' | 'up' | 'down' | 'complete'>('idle');
  const [enrollStatus, setEnrollStatus] = useState<string>('Align face in frame to begin scan...');
  const [faceChecks, setFaceChecks] = useState<FaceIdChecks>(createInitialChecks());

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setHasCamera(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setHasCamera(true);
      } else {
        setCameraError('Webcam is not supported in this browser.');
      }
    } catch (err: any) {
      console.warn('Webcam permission or device error:', err);
      setHasCamera(false);
      if (err?.name === 'NotAllowedError' || err?.message?.includes('Permission denied')) {
        setCameraError('Camera access blocked. Please click the lock 🔒 icon in your browser URL bar and set Camera to Allow.');
      } else {
        setCameraError('No webcam detected on this device. Please connect a camera and try again.');
      }
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setPreviewImage(null);
      setCameraError(null);
      setEnrollProgress(0);
      setEnrollStage('idle');
      return;
    }

    setPreviewImage(null);
    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const isEnrollRunningRef = useRef<boolean>(false);
  const latestEmbeddingRef = useRef<number[] | null>(null);

  // Guided FaceID Enrollment Sequence powered by @vladmandic/human (matching demo/faceid)
  useEffect(() => {
    if (!isOpen || !hasCamera || previewImage) {
      isEnrollRunningRef.current = false;
      return;
    }

    if (isEnrollRunningRef.current) return;
    isEnrollRunningRef.current = true;

    let isCancelled = false;

    const runEnrollSequence = async () => {
      setFaceChecks(createInitialChecks());
      setEnrollStatus('Loading Human AI FaceID models...');
      let human: Awaited<ReturnType<typeof getHuman>>;
      try {
        human = await getHuman();
      } catch (err) {
        console.warn('Human AI warmup warning:', err);
        setEnrollStatus('Failed to load Human AI models.');
        return;
      }
      if (isCancelled) return;

      while (!isCancelled && (!videoRef.current || videoRef.current.readyState < 2)) {
        await new Promise(r => setTimeout(r, 100));
      }
      if (isCancelled || !videoRef.current) return;

      const videoEl = videoRef.current;
      const blink: BlinkTracker = { start: 0, end: 0, time: 0, detected: false };
      const startTime = human.now();
      let loopActive = true;

      const runDetectionLoop = async () => {
        if (!loopActive || isCancelled || videoEl.paused) return;
        try {
          await human.detect(videoEl);
        } catch {}
        if (loopActive && !isCancelled) {
          requestAnimationFrame(runDetectionLoop);
        }
      };
      requestAnimationFrame(runDetectionLoop);

      while (!isCancelled) {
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
        setFaceChecks(evalRes.checks);
        setEnrollStatus(evalRes.statusHint);

        if (evalRes.face?.embedding) {
          latestEmbeddingRef.current = Array.from(evalRes.face.embedding);
        }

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
        const passed = gateKeys.filter(Boolean).length;
        setEnrollProgress(Math.round((passed / gateKeys.length) * 100));

        if (evalRes.allOk) {
          setEnrollStage('complete');
          setEnrollProgress(100);
          setEnrollStatus('✓ All FaceID checks passed! Capturing photo & embedding...');
          break;
        }

        if (!evalRes.checks.timeout.status) {
          setEnrollStatus('Validation timed out — please look at camera, blink naturally, and retry.');
          break;
        }

        await new Promise(r => setTimeout(r, 33));
      }

      loopActive = false;
      if (isCancelled) return;

      if (latestEmbeddingRef.current) {
        await new Promise(r => setTimeout(r, 300));
        if (!isCancelled) {
          await snapPhoto();
        }
      }
    };

    runEnrollSequence();

    return () => {
      isCancelled = true;
    };
  }, [isOpen, hasCamera, previewImage]);

  const snapPhoto = async () => {
    if (!videoRef.current) return;
    try {
      const video = videoRef.current;
      const vw = video.videoWidth || 640;
      const vh = video.videoHeight || 480;

      // Full Face Region Crop (Head & Face from hair to chin, fully centered)
      const cropSize = Math.min(vw, vh) * 0.70;
      const cropX = (vw - cropSize) / 2;
      const cropY = (vh - cropSize) / 2;

      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 320;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Flip horizontally to mirror webcam view
      ctx.translate(320, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, cropX, cropY, cropSize, cropSize, 0, 0, 320, 320);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      if (dataUrl && dataUrl.length > 500) {
        let emb = latestEmbeddingRef.current;
        if (!emb) {
          try {
            emb = await extractEmbeddingFromImageSrc(dataUrl);
          } catch {}
        }
        setCapturedEmbedding(emb || null);
        setPreviewImage(dataUrl);
        setEnrollProgress(100);
        setEnrollStatus('✓ Biometric Face Photo & Embedding Captured!');
      }
    } catch (e) {
      console.error('Snap photo error:', e);
    }
  };

  const handleConfirmSave = async () => {
    if (!previewImage) return;
    setIsCapturing(true);
    try {
      await onCapture(previewImage, capturedEmbedding);
      stopCamera();
      onClose();
      toast.success('Biometric face photo enrolled successfully!');
    } catch (err: any) {
      console.error('Save face image error:', err);
      toast.error('Failed to save biometric face photo');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setPreviewImage(null);
    setCapturedEmbedding(null);
    latestEmbeddingRef.current = null;
    setEnrollStage('idle');
    setEnrollProgress(0);
    setEnrollStatus('Position your face inside the green circle to enroll...');
    isEnrollRunningRef.current = false;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { stopCamera(); onClose(); } }}>
      <DialogContent
        style={{
          maxWidth: '460px',
          width: 'min(calc(100vw - 2rem), 460px)',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          borderColor: 'rgba(255,255,255,0.15)',
          padding: '24px',
        }}
        className="max-w-md w-full p-6 rounded-3xl border border-slate-700 bg-slate-900 text-white shadow-2xl flex flex-col items-center justify-center space-y-4"
      >
        <DialogHeader className="p-0 text-center space-y-1">
          <div className="flex items-center justify-center gap-2">
            <Camera className="h-5 w-5 text-emerald-400" />
            <DialogTitle className="text-lg font-bold text-white">Biometric Face ID Camera</DialogTitle>
          </div>
          <DialogDescription className="text-slate-400 text-xs">
            Position your face in camera frame to enroll biometric photo — <span className="text-emerald-400 font-semibold">{userName}</span>
          </DialogDescription>
        </DialogHeader>

        {/* 100% Mathematically Concentric Circular Camera Viewport */}
        <div style={{ width: 280, height: 280, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '6px auto', flexShrink: 0 }}>
          {/* SVG Circular Progress Ring */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 20 }} className="-rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="transparent" stroke="#334155" strokeWidth="3.5" />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="transparent"
              stroke="#22c55e"
              strokeWidth="4"
              strokeDasharray="289"
              strokeDashoffset={289 - (289 * enrollProgress) / 100}
              strokeLinecap="round"
              className="transition-all duration-300 ease-out"
            />
          </svg>

          {/* Masked Camera Circle Container with Strict Overflow Clip */}
          <div style={{ width: 256, height: 256, borderRadius: '50%', overflow: 'hidden', position: 'relative', flexShrink: 0, zIndex: 10 }} className="bg-slate-950 flex items-center justify-center shadow-inner">
            {/* Always keep video tag mounted in DOM so streamRef.current is never lost */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                objectFit: 'cover',
                transform: 'scaleX(-1)',
                display: previewImage ? 'none' : (hasCamera ? 'block' : 'none'),
              }}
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
                display: previewImage ? 'none' : (hasCamera ? 'block' : 'none'),
              }}
            />

            {previewImage && (
              <img
                src={previewImage}
                alt="Captured Face"
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }}
              />
            )}

            {!hasCamera && !previewImage && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center bg-slate-950 text-white z-10">
                <Camera className="h-8 w-8 text-emerald-400 animate-pulse mb-1" />
                <p className="text-xs font-semibold text-slate-300">Opening Camera...</p>
                {cameraError && (
                  <p className="text-[10px] text-amber-400 mt-0.5 max-w-[180px] leading-tight">{cameraError}</p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={startCamera}
                  className="mt-2 text-xs h-7 border-slate-700 text-cyan-300 hover:bg-slate-800 gap-1.5 rounded-full"
                >
                  <RefreshCw className="h-3 w-3" /> Retry
                </Button>
              </div>
            )}

            {/* Clean High-Tech Green Face Bounding Frame Overlay (No Text/Emojis Inside Circle) */}
            {!previewImage && hasCamera && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                <div style={{ width: 145, height: 165 }} className="relative rounded-xl border-2 border-emerald-400/50">
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live FaceID Validation Checklist */}
        {!previewImage && hasCamera && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '4px',
              width: '100%',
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
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '3px 8px',
                  borderRadius: '5px',
                  border: item.status
                    ? '1px solid rgba(16, 185, 129, 0.45)'
                    : '1px solid rgba(244, 63, 94, 0.35)',
                  backgroundColor: item.status
                    ? 'rgba(16, 185, 129, 0.15)'
                    : 'rgba(244, 63, 94, 0.1)',
                  color: item.status ? '#6ee7b7' : '#fda4af',
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{item.status ? 'ok' : 'wait'}</span>
              </div>
            ))}
          </div>
        )}

        {/* Progress & Status Message Readout Below Circle */}
        <div className="flex flex-col items-center justify-center text-center space-y-1">
          <h3 className="text-3xl font-extrabold tracking-tight text-emerald-400">
            {enrollProgress}%
          </h3>
          <p className="text-xs font-semibold text-slate-300 max-w-[260px] leading-relaxed">
            {enrollStatus}
          </p>
        </div>

        <div className="pt-2 w-full flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => { stopCamera(); onClose(); }}
            className="text-xs h-10 px-5 border border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800 font-semibold rounded-full shadow-xs cursor-pointer"
          >
            Cancel
          </Button>

          {previewImage ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleRetake}
                className="text-xs h-10 px-4 border-amber-500/60 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 font-bold gap-1 rounded-full cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Retake
              </Button>
              <Button
                type="button"
                onClick={handleConfirmSave}
                disabled={isCapturing}
                className="text-xs h-10 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-1.5 rounded-full shadow-md cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" /> Save Face Photo
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              onClick={snapPhoto}
              disabled={!hasCamera}
              className="text-xs h-10 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-1.5 rounded-full shadow-md cursor-pointer"
            >
              <Camera className="h-4 w-4" /> Snap Photo Now
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
