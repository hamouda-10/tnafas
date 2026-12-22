import React from 'react';

interface SteppedBlockProps {
  side: 'left' | 'right';
  progress: number; // 0 to 1
  width: number;
  height: number;
  u: number;
  isTall: boolean;
}

/**
 * Generates the exact 3-step rounded SVG path anchored to a bottom corner.
 * Multiplies step widths by `progress` so the block stretches organically
 * out of the side edge without sliding.
 */
function buildSteppedPath(
  W: number,
  H: number,
  side: 'left' | 'right',
  steps: Array<{ w: number; h: number }>,
  rBase: number,
  filletBase: number
): string {
  const s1w = Math.max(0, steps[0].w);
  const s1h = Math.max(0, steps[0].h);
  const s2w = Math.max(s1w, steps[1].w);
  const s2h = Math.max(0, steps[1].h);
  const s3w = Math.max(s2w, steps[2].w);
  const s3h = Math.max(0, steps[2].h);

  if (s1w < 1) return '';

  const mirror = side === 'left';
  const mapX = (distFromEdge: number) => (mirror ? distFromEdge : W - distFromEdge);

  const clampR = (val: number, max1: number, max2: number) =>
    Math.max(0, Math.min(val, max1 * 0.48, max2 * 0.48));

  const y0 = H - s1h;
  const y1 = H - s2h;
  const y2 = H - s3h;

  const rTopFillet = clampR(filletBase, s1h, s1w);
  const rC1 = clampR(rBase, s1w, s1h - s2h);
  const rC2 = clampR(rBase, s2w - s1w, s1h - s2h);
  const rC3 = clampR(rBase, s2w - s1w, s2h - s3h);
  const rC4 = clampR(rBase, s3w - s2w, s2h - s3h);
  const rC5 = clampR(rBase, s3w - s2w, s3h);
  const rBotFillet = clampR(filletBase, W - s3w, s3h);

  const dir = mirror ? 1 : -1;

  // Trace from top-edge fillet down through each step to bottom-edge fillet, then close via corner
  const startX = mapX(0);
  const startY = Math.max(0, y0 - rTopFillet);

  const p1x = mapX(s1w);
  const p2x = mapX(s2w);
  const p3x = mapX(s3w);

  const sweepOut = mirror ? 1 : 0;
  const sweepIn = mirror ? 0 : 1;

  const d: string[] = [
    `M ${startX.toFixed(1)} ${startY.toFixed(1)}`,
    // Top fillet merging into top horizontal edge
    `A ${rTopFillet.toFixed(1)} ${rTopFillet.toFixed(1)} 0 0 ${sweepIn} ${(startX + dir * rTopFillet).toFixed(1)} ${y0.toFixed(1)}`,
    // Step 1 top horizontal
    `L ${(p1x - dir * rC1).toFixed(1)} ${y0.toFixed(1)}`,
    // Step 1 outer corner
    `A ${rC1.toFixed(1)} ${rC1.toFixed(1)} 0 0 ${sweepOut} ${p1x.toFixed(1)} ${(y0 + rC1).toFixed(1)}`,
    // Step 1 vertical drop
    `L ${p1x.toFixed(1)} ${(y1 - rC2).toFixed(1)}`,
    // Inner corner 1->2
    `A ${rC2.toFixed(1)} ${rC2.toFixed(1)} 0 0 ${sweepIn} ${(p1x + dir * rC2).toFixed(1)} ${y1.toFixed(1)}`,
    // Step 2 top horizontal
    `L ${(p2x - dir * rC3).toFixed(1)} ${y1.toFixed(1)}`,
    // Step 2 outer corner
    `A ${rC3.toFixed(1)} ${rC3.toFixed(1)} 0 0 ${sweepOut} ${p2x.toFixed(1)} ${(y1 + rC3).toFixed(1)}`,
    // Step 2 vertical drop
    `L ${p2x.toFixed(1)} ${(y2 - rC4).toFixed(1)}`,
    // Inner corner 2->3
    `A ${rC4.toFixed(1)} ${rC4.toFixed(1)} 0 0 ${sweepIn} ${(p2x + dir * rC4).toFixed(1)} ${y2.toFixed(1)}`,
    // Step 3 top horizontal
    `L ${(p3x - dir * rC5).toFixed(1)} ${y2.toFixed(1)}`,
    // Step 3 outer corner
    `A ${rC5.toFixed(1)} ${rC5.toFixed(1)} 0 0 ${sweepOut} ${p3x.toFixed(1)} ${(y2 + rC5).toFixed(1)}`,
    // Step 3 vertical drop to bottom edge
    `L ${p3x.toFixed(1)} ${(H - rBotFillet).toFixed(1)}`,
    // Bottom fillet
    `A ${rBotFillet.toFixed(1)} ${rBotFillet.toFixed(1)} 0 0 ${sweepIn} ${(p3x + dir * rBotFillet).toFixed(1)} ${H.toFixed(1)}`,
    // Close back to corner
    `L ${startX.toFixed(1)} ${H.toFixed(1)}`,
    'Z',
  ];

  return d.join(' ');
}

export const SteppedBlock: React.FC<SteppedBlockProps> = ({
  side,
  progress,
  width,
  height,
  u,
  isTall,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  const steps = isTall
    ? [
        { w: Math.min(width * 0.92, 168 * u) * p, h: 282 * u },
        { w: Math.min(width * 0.98, 326 * u) * p, h: 222 * u },
        { w: width, h: 88 * u },
      ]
    : [
        { w: 300 * u * p, h: 350 * u },
        { w: 548 * u * p, h: 274 * u },
        { w: 794 * u * p, h: 122 * u },
      ];

  const r = (isTall ? 20 : 27) * u;
  const path = buildSteppedPath(width, height, side, steps, r, r);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
    >
      {path ? <path d={path} fill="#FFFFFF" /> : null}
    </svg>
  );
};
