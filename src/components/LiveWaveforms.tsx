import React, { useEffect, useRef } from 'react';

interface LiveWaveformsProps {
  variant: 'breath' | 'wave';
  width?: number;
  height?: number;
}

export const LiveWaveforms: React.FC<LiveWaveformsProps> = ({
  variant,
  width = 146,
  height = 42,
}) => {
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const el = pathRef.current;
      if (!el) return;
      const t = reduced ? 0 : (now - start) / 1000;
      const pts: string[] = [];
      const samples = 64;
      const midY = height * 0.54;

      for (let i = 0; i <= samples; i++) {
        const f = i / samples;
        const x = f * width;
        let y = midY;
        if (variant === 'breath') {
          // Slow smooth ink sine wave (5.5 breaths/min cadence)
          y = midY + Math.sin(f * Math.PI * 3.1 - t * 1.45) * (height * 0.34);
        } else {
          // Blue rounded peaks wave (12 waves/min cadence)
          const raw = Math.abs(Math.sin(f * Math.PI * 3.6 - t * 2.1));
          const rounded = Math.pow(raw, 0.72);
          y = height * 0.84 - rounded * (height * 0.62);
        }
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      el.setAttribute('d', pts.join(' '));
      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [variant, width, height]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        fill="none"
        stroke={variant === 'breath' ? '#1C2438' : '#345986'}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
