import React, { useEffect, useRef } from 'react';

const CIRCLE_A_COORDS = [12, 8, 14.21, 8, 16, 9.79, 16, 12, 16, 14.21, 14.21, 16, 12, 16, 9.79, 16, 8, 14.21, 8, 12, 8, 9.79, 9.79, 8, 12, 8];
const INFINITY_COORDS = [12, 12, 14, 8.5, 19, 8.5, 19, 12, 19, 15.5, 14, 15.5, 12, 12, 10, 8.5, 5, 8.5, 5, 12, 5, 15.5, 10, 15.5, 12, 12];
const CIRCLE_B_COORDS = [12, 16, 14.21, 16, 16, 14.21, 16, 12, 16, 9.79, 14.21, 8, 12, 8, 9.79, 8, 8, 9.79, 8, 12, 8, 14.21, 9.79, 16, 12, 16];
const MORPH_KEYFRAMES = [CIRCLE_A_COORDS, INFINITY_COORDS, CIRCLE_B_COORDS, INFINITY_COORDS, CIRCLE_A_COORDS];
const INITIAL_MORPH_PATH = 'M 12 8 C 14.21 8 16 9.79 16 12 C 16 14.21 14.21 16 12 16 C 9.79 16 8 14.21 8 12 C 8 9.79 9.79 8 12 8 Z';

export function MorphingInfinity(props: React.ComponentProps<'svg'>) {
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const duration = 5000;
    const start = performance.now();
    const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const tick = (now: number) => {
      const elapsed = (now - start) % duration;
      const progress = elapsed / duration;
      const seg = Math.min(3, Math.floor(progress * 4));
      const localT = easeInOut(progress * 4 - seg);
      const from = MORPH_KEYFRAMES[seg];
      const to = MORPH_KEYFRAMES[seg + 1];
      const c = from.map((v, i) => (v + (to[i] - v) * localT).toFixed(2));
      const d = `M ${c[0]} ${c[1]} C ${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]} C ${c[8]} ${c[9]} ${c[10]} ${c[11]} ${c[12]} ${c[13]} C ${c[14]} ${c[15]} ${c[16]} ${c[17]} ${c[18]} ${c[19]} C ${c[20]} ${c[21]} ${c[22]} ${c[23]} ${c[24]} ${c[25]} Z`;
      if (pathRef.current) {
        pathRef.current.setAttribute('d', d);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="status"
      aria-label="Loading"
      {...props}
    >
      <path ref={pathRef} d={INITIAL_MORPH_PATH} />
    </svg>
  );
}
