import * as THREE from 'three';

export type ChapterIndex = 0 | 1 | 2;

export const ONDEL_ASSETS = {
  jellyfish:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261222_141803_110a51bc-cec6-40f7-be78-73002694c953.png&w=1600&q=90',
  nautilus:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261222_141804_995d47e0-f2f8-45e8-aaca-4ffcc62f0537.png&w=1600&q=90',
  coral:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261222_141805_0e30f17b-42ed-4d3c-b29e-ce19ca2b8e5a.png&w=1600&q=90',
  floatingPhoto:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261222_141803_02c0233c-1b28-4c2d-9b92-8ddc49ca037e.png&w=1000&q=90',
};

const RAMP_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [14, 22, 44]],
  [0.22, [36, 52, 92]],
  [0.45, [84, 112, 164]],
  [0.68, [150, 176, 220]],
  [0.86, [214, 226, 246]],
  [1.0, [255, 255, 255]],
];

const HAZE_COLOR = new THREE.Color(139 / 255, 167 / 255, 213 / 255);

function sampleRamp(t: number): [number, number, number] {
  const c = Math.max(0, Math.min(1, t));
  for (let i = 0; i < RAMP_STOPS.length - 1; i++) {
    const [t0, c0] = RAMP_STOPS[i];
    const [t1, c1] = RAMP_STOPS[i + 1];
    if (c >= t0 && c <= t1) {
      const f = (c - t0) / (t1 - t0);
      return [
        c0[0] + (c1[0] - c0[0]) * f,
        c0[1] + (c1[1] - c0[1]) * f,
        c0[2] + (c1[2] - c0[2]) * f,
      ];
    }
  }
  return [255, 255, 255];
}

// Seeded PRNG (Mulberry32)
function createRng(seed: number) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function isSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    const timer = window.setTimeout(() => reject(new Error('timeout')), 6500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = (err) => {
      window.clearTimeout(timer);
      reject(err);
    };
    img.src = url;
  });
}

// High-craft procedural green-screen silhouettes in case CORS blocks remote stills
function createProceduralSilhouette(kind: ChapterIndex): HTMLCanvasElement {
  const w = 1024;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#00ff00';
  ctx.fillRect(0, 0, w, h);

  if (kind === 0) {
    // Sculptural Jellyfish
    const cx = w * 0.5;
    const cy = h * 0.34;
    // Translucent outer bell glow
    ctx.save();
    const bellGrad = ctx.createRadialGradient(cx, cy - 60, 40, cx, cy + 20, 260);
    bellGrad.addColorStop(0, '#eef4ff');
    bellGrad.addColorStop(0.45, '#5f7ab0');
    bellGrad.addColorStop(0.82, '#1f2d52');
    bellGrad.addColorStop(1, '#d8e6ff');

    ctx.beginPath();
    ctx.moveTo(cx - 230, cy + 70);
    ctx.bezierCurveTo(cx - 260, cy - 210, cx + 260, cy - 210, cx + 230, cy + 70);
    // Scalloped rim
    for (let i = 0; i < 8; i++) {
      const t0 = 1 - i / 8;
      const t1 = 1 - (i + 1) / 8;
      const x0 = cx - 230 + 460 * t0;
      const x1 = cx - 230 + 460 * t1;
      const xm = (x0 + x1) * 0.5;
      ctx.quadraticCurveTo(xm, cy + (i % 2 === 0 ? 112 : 66), x1, cy + 76);
    }
    ctx.closePath();
    ctx.fillStyle = bellGrad;
    ctx.fill();

    // Inner ribbed folds
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 16, cy - 120);
      ctx.quadraticCurveTo(cx + i * 48, cy - 20, cx + i * 50, cy + 78);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(220,235,255,0.65)' : 'rgba(18,28,54,0.68)';
      ctx.lineWidth = 10;
      ctx.stroke();
    }

    // Oral frills & flowing tentacles
    for (let i = 0; i < 16; i++) {
      const spread = (i - 7.5) / 7.5;
      const startX = cx + spread * 165;
      const startY = cy + 72 + Math.abs(spread) * 14;
      const len = 360 + (1 - Math.abs(spread)) * 220 + Math.sin(i * 2.1) * 60;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      const steps = 32;
      for (let s = 1; s <= steps; s++) {
        const f = s / steps;
        const wave = Math.sin(f * 7 + i * 1.1) * (18 + f * 32) + spread * f * 25;
        ctx.lineTo(startX + wave, startY + f * len);
      }
      ctx.strokeStyle = i % 3 === 0 ? '#dbe7fb' : i % 2 === 0 ? '#2b3e6e' : '#6c88bd';
      ctx.lineWidth = i % 2 === 0 ? 11 : 6;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  } else if (kind === 1) {
    // Logarithmic Nautilus Shell
    const cx = w * 0.52;
    const cy = h * 0.54;
    ctx.save();
    // Outer spiral silhouette
    const pts: Array<[number, number, number]> = [];
    for (let a = 0; a <= Math.PI * 5.2; a += 0.04) {
      const r = 16 * Math.exp(0.185 * a);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      pts.push([x, y, r]);
    }

    // Filled shell body
    ctx.beginPath();
    const lastStart = Math.max(0, pts.length - 160);
    for (let i = lastStart; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (i === lastStart) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const shellGrad = ctx.createRadialGradient(cx - 40, cy - 30, 30, cx, cy, 340);
    shellGrad.addColorStop(0, '#131d38');
    shellGrad.addColorStop(0.5, '#4b689d');
    shellGrad.addColorStop(0.84, '#d3e1f7');
    shellGrad.addColorStop(1, '#f7faff');
    ctx.fillStyle = shellGrad;
    ctx.fill();

    // Inner spiral chambers
    for (let a = 1.2; a <= Math.PI * 5.1; a += 0.28) {
      const rOut = 16 * Math.exp(0.185 * a);
      const rIn = 16 * Math.exp(0.185 * Math.max(0, a - 1.55));
      const x0 = cx + Math.cos(a) * rIn;
      const y0 = cy + Math.sin(a) * rIn;
      const x1 = cx + Math.cos(a) * rOut;
      const y1 = cy + Math.sin(a) * rOut;
      const ctrlA = a - 0.35;
      const ctrlR = (rIn + rOut) * 0.56;
      const xc = cx + Math.cos(ctrlA) * ctrlR;
      const yc = cy + Math.sin(ctrlA) * ctrlR;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(xc, yc, x1, y1);
      ctx.strokeStyle = a > 11 ? '#eaf2ff' : '#24345c';
      ctx.lineWidth = Math.max(4, rOut * 0.045);
      ctx.stroke();

      // Shaded crescent inside chamber
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(a - 0.14) * (rOut * 0.72),
        cy + Math.sin(a - 0.14) * (rOut * 0.72),
        rOut * 0.17,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(20, 32, 60, 0.55)';
      ctx.fill();
    }

    // Thick frosted rim spiral line
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.restore();
  } else {
    // Branching Coral Fan
    const rng = createRng(9931);
    const drawBranch = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
      if (depth <= 0 || len < 14) return;
      const nx = x + Math.cos(angle) * len;
      const ny = y + Math.sin(angle) * len;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        (x + nx) * 0.5 + (rng() - 0.5) * 18,
        (y + ny) * 0.5 + (rng() - 0.5) * 18,
        nx,
        ny
      );
      const t = 1 - depth / 6;
      const [r, g, b] = sampleRamp(0.18 + t * 0.76);
      ctx.strokeStyle = `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.stroke();

      const branches = depth > 3 ? 3 : 2;
      for (let i = 0; i < branches; i++) {
        const spread = (i - (branches - 1) / 2) * (0.42 + (rng() - 0.5) * 0.14);
        drawBranch(
          nx,
          ny,
          angle + spread,
          len * (0.72 + rng() * 0.16),
          width * 0.68,
          depth - 1
        );
      }
    };
    drawBranch(w * 0.5, h * 0.88, -Math.PI / 2, 160, 42, 6);
    drawBranch(w * 0.48, h * 0.82, -Math.PI / 2 - 0.45, 130, 26, 5);
    drawBranch(w * 0.52, h * 0.82, -Math.PI / 2 + 0.45, 130, 26, 5);
  }

  return canvas;
}

interface GrainCloudData {
  geometry: THREE.BufferGeometry;
  naturalWidth: number;
  naturalHeight: number;
  footNormX: number;
  footNormY: number;
}

function sampleImageToGrains(
  source: HTMLImageElement | HTMLCanvasElement,
  targetCount: number,
  seed: number,
  isCoral: boolean
): GrainCloudData {
  const workW = 1024;
  const srcW = source instanceof HTMLImageElement ? source.naturalWidth || 1600 : source.width;
  const srcH = source instanceof HTMLImageElement ? source.naturalHeight || 1600 : source.height;
  const workH = Math.round((srcH / srcW) * workW);

  const canvas = document.createElement('canvas');
  canvas.width = workW;
  canvas.height = workH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, workW, workH);

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, workW, workH).data;
  } catch {
    // CORS fallback
    const fallback = createProceduralSilhouette(isCoral ? 2 : seed === 101 ? 0 : 1);
    ctx.clearRect(0, 0, workW, workH);
    ctx.drawImage(fallback, 0, 0, workW, workH);
    data = ctx.getImageData(0, 0, workW, workH).data;
  }

  const rng = createRng(seed);
  const positions = new Float32Array(targetCount * 3);
  const colors = new Float32Array(targetCount * 3);
  const randAttr = new Float32Array(targetCount * 4);
  const metaAttr = new Float32Array(targetCount * 2); // x: isLoose, y: brightness

  let minX = workW, maxX = 0, minY = workH, maxY = 0;

  // First pass: find bounding box of non-green subject
  const step = 4;
  for (let y = 0; y < workH; y += step) {
    if (isCoral && y > workH * 0.89) continue;
    for (let x = 0; x < workW; x += step) {
      const idx = (y * workW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const alpha = 1 - clamp((g - Math.max(r, b)) / 235, 0, 1);
      if (alpha > 0.25) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = workW * 0.15;
    maxX = workW * 0.85;
    minY = workH * 0.1;
    maxY = workH * 0.9;
  }

  const boxW = maxX - minX;
  const boxH = maxY - minY;
  const coralCutBase = minY + boxH * 0.93;

  let collected = 0;
  let attempts = 0;
  const maxAttempts = targetCount * 14;

  while (collected < targetCount && attempts < maxAttempts) {
    attempts++;
    const x = minX + rng() * boxW;
    const y = minY + rng() * boxH;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (isCoral) {
      const ragged = Math.sin(ix * 0.19) * 14 + Math.cos(ix * 0.43) * 8;
      if (iy > coralCutBase + ragged) continue;
    }

    const idx = (iy * workW + ix) * 4;
    const rawR = data[idx];
    const rawG = data[idx + 1];
    const rawB = data[idx + 2];

    const alpha = 1 - clamp((rawG - Math.max(rawR, rawB)) / 235, 0, 1);
    if (alpha <= 0.22) continue;

    const prob = Math.min(1, 1.15 * alpha * alpha);
    if (rng() > prob) continue;

    // Mathematical de-greening
    const dr = clamp(rawR / alpha, 0, 255);
    const db = clamp(rawB / alpha, 0, 255);
    const dgRaw = (rawG - (1 - alpha) * 255) / alpha;
    const dg = clamp(dgRaw, 0, (dr + db) * 0.5 + 6);

    const lum = clamp((0.299 * dr + 0.587 * dg + 0.114 * db) / 255, 0, 1);
    const [rr, rg, rb] = sampleRamp(lum);

    // Mix 72% ramp with 28% original
    const cr = (rr * 0.72 + dr * 0.28) / 255;
    const cg = (rg * 0.72 + dg * 0.28) / 255;
    const cb = (rb * 0.72 + db * 0.28) / 255;

    // Normalized position in object box [0..1]
    let nx = (x - minX) / boxW;
    let ny = (y - minY) / boxH;

    // Edge check for loose grains
    let isEdge = false;
    if (alpha < 0.76) {
      isEdge = true;
    } else if (ix > 4 && ix < workW - 4 && iy > 4 && iy < workH - 4) {
      const nIdx = (iy * workW + (ix + 4)) * 4;
      const nIdx2 = ((iy + 4) * workW + ix) * 4;
      const a1 = 1 - clamp((data[nIdx + 1] - Math.max(data[nIdx], data[nIdx + 2])) / 235, 0, 1);
      const a2 = 1 - clamp((data[nIdx2 + 1] - Math.max(data[nIdx2], data[nIdx2 + 2])) / 235, 0, 1);
      if (a1 < 0.45 || a2 < 0.45) isEdge = true;
    }

    let isLoose = 0;
    if (isEdge && rng() < 0.16) {
      isLoose = 1;
      const ang = rng() * Math.PI * 2;
      const dist = (2 + 34 * Math.pow(rng(), 2.2)) / Math.max(boxW, boxH);
      nx += Math.cos(ang) * dist;
      ny += Math.sin(ang) * dist;
    } else {
      const j = 0.8 / Math.max(boxW, boxH);
      nx += (rng() - 0.5) * 2 * j;
      ny += (rng() - 0.5) * 2 * j;
    }

    const p3 = collected * 3;
    positions[p3] = nx;
    positions[p3 + 1] = ny;
    positions[p3 + 2] = (rng() - 0.5) * 0.02;

    colors[p3] = cr;
    colors[p3 + 1] = cg;
    colors[p3 + 2] = cb;

    const r4 = collected * 4;
    randAttr[r4] = rng(); // size
    randAttr[r4 + 1] = rng(); // timing
    randAttr[r4 + 2] = rng(); // drift direction
    randAttr[r4 + 3] = rng(); // flicker / sparkle

    const m2 = collected * 2;
    metaAttr[m2] = isLoose;
    metaAttr[m2 + 1] = lum;

    collected++;
  }

  const finalCount = Math.max(1, collected);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, finalCount * 3), 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors.subarray(0, finalCount * 3), 3));
  geometry.setAttribute('aRand', new THREE.BufferAttribute(randAttr.subarray(0, finalCount * 4), 4));
  geometry.setAttribute('aMeta', new THREE.BufferAttribute(metaAttr.subarray(0, finalCount * 2), 2));
  geometry.computeBoundingSphere();

  return {
    geometry,
    naturalWidth: boxW,
    naturalHeight: boxH,
    footNormX: 0.5,
    footNormY: isCoral ? 0.96 : 0.95,
  };
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute vec4 aRand;
  attribute vec2 aMeta;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uStageSize;
  uniform vec4 uBox; // cx, cy, drawW, drawH (top-down stage px)
  uniform float uFormProgress;
  uniform float uLeaveProgress;
  uniform float uGrowUpward;
  uniform float uUseHazeOnForm;
  uniform float uUseHazeOnLeave;
  uniform float uBandPos; // -0.5 to 1.5 for jellyfish icy band
  uniform float uBandActive;
  uniform float uReducedMotion;
  uniform sampler2D uFieldTex;
  uniform float uEnergy;
  uniform vec2 uCursor; // stage px top-down
  uniform float uCursorRadius;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vHaze;

  float smooth01(float t) {
    float x = clamp(t, 0.0, 1.0);
    return x * x * (3.0 - 2.0 * x);
  }

  void main() {
    vec2 n = position.xy;
    float rSize = aRand.x;
    float rTime = aRand.y;
    float rDir = aRand.z;
    float rFlick = aRand.w;
    float isLoose = aMeta.x;

    // Forming calculation
    float footDistX = n.x - 0.5;
    float vertKey = mix(n.y, 1.0 - n.y, uGrowUpward);
    float formKey = 0.78 * vertKey + 0.72 * footDistX * footDistX + (rTime - 0.5) * 0.2 + sin(n.x * 9.0 + n.y * 6.0) * 0.03;
    float age = clamp((uFormProgress * 1.46 - formKey) / 0.34, 0.0, 1.0);
    float formOffsetFactor = (1.0 - age) * (1.0 - age);

    // Base target position in top-down stage coords
    float bx = uBox.x + (n.x - 0.5) * uBox.z;
    float by = uBox.y + (n.y - 0.5) * uBox.w;

    float ang = rDir * 6.2831853;
    float scatterDist = 18.0 + 70.0 * rSize;
    vec2 formOff = vec2(cos(ang), sin(ang)) * scatterDist;
    formOff.y += mix(-46.0, 46.0, uGrowUpward);
    formOff.x -= footDistX * uBox.z * 0.35;

    float px = bx + formOff.x * formOffsetFactor * (1.0 - uReducedMotion);
    float py = by + formOff.y * formOffsetFactor * (1.0 - uReducedMotion);

    // Leaving calculation
    float leaveKey = 1.0 - (2.2 * footDistX * footDistX + 0.45 * n.y) + (rTime - 0.5) * 0.36 + sin(n.x * 7.0) * 0.04;
    float lt = clamp((uLeaveProgress * 1.55 - leaveKey * 0.58) / 0.85, 0.0, 1.0);
    float pull = lt * lt * lt;
    float leaveMid = sin(lt * 3.1415926);

    float targetLeaveX = uBox.x;
    float targetLeaveY = uBox.y - uBox.w * 0.5 - 40.0;
    px = mix(px, mix(px, targetLeaveX, 0.62), pull);
    py = mix(py, targetLeaveY, pull);
    px += cos(ang) * 22.0 * leaveMid;
    py += sin(ang) * 15.0 * leaveMid;

    // Gentle living drift
    if (uReducedMotion < 0.5) {
      float driftAmp = mix(0.45, 5.8, isLoose);
      float freq = 0.85 + rSize * 0.6;
      px += cos(uTime * freq + ang) * driftAmp;
      py += sin(uTime * freq * 0.9 + ang * 1.3) * driftAmp;
    }

    // Cursor push texture lookup
    vec2 fieldUv = clamp(vec2(px / max(1.0, uStageSize.x), py / max(1.0, uStageSize.y)), 0.0, 1.0);
    vec2 encoded = texture2D(uFieldTex, fieldUv).rg;
    vec2 fieldOff = (encoded - 0.5) * 128.0; // [-64, +64] px
    float gain = 0.3 + 1.3 * rSize;
    float sideAngle = (rDir - 0.5) * 0.65;
    float cs = cos(sideAngle);
    float sn = sin(sideAngle);
    vec2 rotOff = vec2(fieldOff.x * cs - fieldOff.y * sn, fieldOff.x * sn + fieldOff.y * cs);
    px += rotOff.x * gain * (1.0 - uReducedMotion);
    py += rotOff.y * gain * (1.0 - uReducedMotion);

    // Cursor proximity glow
    float dCursor = distance(vec2(px, py), uCursor);
    float cursorGlow = smoothstep(uCursorRadius, 0.0, dCursor) * uEnergy * 0.55 * (1.0 - uReducedMotion);

    // Haze state blending
    float formHaze = uUseHazeOnForm * (1.0 - smooth01(age)) * step(0.01, age);
    float leaveHaze = uUseHazeOnLeave * smoothstep(0.0, 0.35, lt);
    float haze = clamp(max(formHaze, leaveHaze), 0.0, 1.0);

    // Color calculation
    vec3 col = aColor;

    // First load dark loose growing edge on jellyfish
    if (uUseHazeOnForm < 0.5 && age < 1.0) {
      col *= mix(0.42, 1.0, smooth01(age));
    }

    // Flicker ±13%
    if (uReducedMotion < 0.5) {
      float flick = sin(uTime * (2.0 + rFlick * 3.0) + rDir * 24.0);
      col *= 1.0 + flick * 0.13;
      // 1.5% sparkle white
      if (rFlick > 0.985 && flick > 0.65) {
        col = mix(col, vec3(1.0), (flick - 0.65) / 0.35);
      }
      // Travelling icy band on jellyfish
      if (uBandActive > 0.5) {
        float bd = abs(n.y - uBandPos);
        float band = exp(-bd * bd * 95.0);
        col = mix(col, vec3(0.92, 0.96, 1.0), band * 0.58);
      }
    }

    // Apply cursor brightness lift
    col *= 1.0 + cursorGlow;

    // Mix toward soft haze color
    vec3 hazeCol = vec3(0.545, 0.655, 0.835);
    col = mix(col, hazeCol, haze);

    // Alpha
    float baseAlpha = 0.96 * smoothstep(0.0, 0.08, age);
    float leaveFade = 1.0 - smoothstep(0.82, 1.0, lt);
    float alpha = mix(baseAlpha, 0.13, haze) * leaveFade;
    if (uFormProgress <= 0.001 || uLeaveProgress >= 0.999) alpha = 0.0;

    // Size
    float discSize = 1.2 + 1.3 * rSize;
    float finalSize = mix(discSize, discSize * 5.0, haze) * uPixelRatio;

    vColor = col;
    vAlpha = clamp(alpha, 0.0, 1.0);
    vHaze = haze;

    // Convert top-down screen px to Three.js ortho coords (center 0, +Y up)
    vec3 worldPos = vec3(px - uStageSize.x * 0.5, uStageSize.y * 0.5 - py, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
    gl_PointSize = max(1.0, finalSize);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vHaze;

  void main() {
    if (vAlpha <= 0.004) discard;
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c) * 2.0;
    if (d > 1.0) discard;

    // Hard-edged disc normally, soft gaussian disc in haze state
    float crispMask = 1.0 - smoothstep(0.72, 1.0, d);
    float softMask = exp(-d * d * 2.8);
    float mask = mix(crispMask, softMask, vHaze);
    float a = vAlpha * mask;
    // Premultiplied alpha output
    gl_FragColor = vec4(vColor * a, a);
  }
`;

const THREAD_VERT = /* glsl */ `
  attribute float aT;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform vec2 uStageSize;
  uniform vec2 uStart;
  uniform vec2 uEnd;
  varying float vAlpha;

  void main() {
    float head = uProgress * 1.45;
    float tail = max(0.0, uProgress * 1.45 - 0.58);
    float vis = smoothstep(tail - 0.08, tail + 0.05, aT) * (1.0 - smoothstep(head - 0.05, head + 0.02, aT));

    float curveX = sin(aT * 3.1415926) * 44.0 + sin(aT * 6.2831853) * 16.0;
    vec2 p = mix(uStart, uEnd, aT);
    p.x += curveX;

    vec3 worldPos = vec3(p.x - uStageSize.x * 0.5, uStageSize.y * 0.5 - p.y, -1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
    gl_PointSize = 2.4 * uPixelRatio;
    vAlpha = vis * 0.65;
  }
`;

const THREAD_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    if (vAlpha <= 0.01) discard;
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (d > 1.0) discard;
    vec3 col = vec3(0.545, 0.655, 0.835);
    float a = vAlpha * (1.0 - d * d);
    gl_FragColor = vec4(col * a, a);
  }
`;

export interface EngineCallbacks {
  onReady?: () => void;
  onChapterProgress?: (active: ChapterIndex, timelineSec: number, isFirstLoad: boolean) => void;
}

export class OndelParticleEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private isSoftwareGl: boolean;
  private reducedMotion: boolean;
  private callbacks: EngineCallbacks;

  private clouds: GrainCloudData[] = [];
  private pointsList: THREE.Points[] = [];
  private materials: THREE.ShaderMaterial[] = [];
  private threadPoints: THREE.Points | null = null;
  private threadMaterial: THREE.ShaderMaterial | null = null;

  private stageW = 1440;
  private stageH = 900;
  private pixelRatio = 1;

  // Cursor field 112 x 72
  private readonly fw = 112;
  private readonly fh = 72;
  private fieldVx: Float32Array;
  private fieldVy: Float32Array;
  private fieldBytes: Uint8Array;
  private fieldTex: THREE.DataTexture;

  private cursorX = -999;
  private cursorY = -999;
  private lastCursorX = -999;
  private lastCursorY = -999;
  private energy = 0;

  // Transition state
  private activeChapter: ChapterIndex = 0;
  private leavingChapter: ChapterIndex | null = null;
  private isFirstLoad = true;
  private chapterStartTime = 0;
  private globalTime = 0;
  private lastFrameMs = 0;
  private rafId = 0;
  private timeoutId = 0;
  private disposed = false;
  private ready = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = isSoftwareWebGL();
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
    this.camera.position.z = 10;

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !this.isSoftwareGl,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.fieldVx = new Float32Array(this.fw * this.fh);
    this.fieldVy = new Float32Array(this.fw * this.fh);
    this.fieldBytes = new Uint8Array(this.fw * this.fh * 4);
    for (let i = 0; i < this.fw * this.fh; i++) {
      this.fieldBytes[i * 4] = 128;
      this.fieldBytes[i * 4 + 1] = 128;
      this.fieldBytes[i * 4 + 2] = 0;
      this.fieldBytes[i * 4 + 3] = 255;
    }
    this.fieldTex = new THREE.DataTexture(this.fieldBytes, this.fw, this.fh, THREE.RGBAFormat);
    this.fieldTex.minFilter = THREE.LinearFilter;
    this.fieldTex.magFilter = THREE.LinearFilter;
    this.fieldTex.needsUpdate = true;

    this.resize();
    this.bindEvents();
    void this.initAssets();
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerleave', this.handlePointerLeave);
  }

  private handleResize = () => {
    this.resize();
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || this.reducedMotion) return;
    const rect = this.container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (this.lastCursorX < -500) {
      this.lastCursorX = x;
      this.lastCursorY = y;
    }
    this.cursorX = x;
    this.cursorY = y;
  };

  private handlePointerLeave = () => {
    this.cursorX = -999;
    this.cursorY = -999;
    this.lastCursorX = -999;
    this.lastCursorY = -999;
  };

  public resize() {
    const rect = this.container.getBoundingClientRect();
    this.stageW = Math.max(320, rect.width || window.innerWidth);
    this.stageH = Math.max(320, rect.height || window.innerHeight);
    this.pixelRatio = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.stageW, this.stageH, false);

    this.camera.left = -this.stageW * 0.5;
    this.camera.right = this.stageW * 0.5;
    this.camera.top = this.stageH * 0.5;
    this.camera.bottom = -this.stageH * 0.5;
    this.camera.updateProjectionMatrix();

    for (let i = 0; i < this.materials.length; i++) {
      this.materials[i].uniforms.uStageSize.value.set(this.stageW, this.stageH);
      this.materials[i].uniforms.uPixelRatio.value = this.pixelRatio;
    }
    if (this.threadMaterial) {
      this.threadMaterial.uniforms.uStageSize.value.set(this.stageW, this.stageH);
      this.threadMaterial.uniforms.uPixelRatio.value = this.pixelRatio;
    }
  }

  private getObjectBox(index: ChapterIndex, cloud: GrainCloudData): THREE.Vector4 {
    const W = this.stageW;
    const H = this.stageH;
    const isTall = W < 1.05 * H;
    const isShort = !isTall && H < 520;
    const u = isTall
      ? Math.min(W / 384, H / 838, 1.7)
      : isShort
        ? H / 600
        : Math.min(W / 1434, H / 894);

    let cx = W * 0.5;
    let cy = H * 0.5;
    let maxW = 700;
    let maxH = 650;

    if (isTall) {
      cx = W * 0.5;
      const topPad = 78 * u;
      const botPad = 365 * u;
      const availH = Math.max(200, H - topPad - botPad);
      cy = topPad + availH * 0.5;
      maxW = Math.max(200, W - 40);
      maxH = availH * 0.96;
    } else if (isShort) {
      if (index === 0) {
        cx = 0.28 * W;
        cy = 315 * u;
        maxW = 0.48 * W;
        maxH = 440 * u;
      } else if (index === 1) {
        cx = 0.72 * W;
        cy = 245 * u;
        maxW = 0.48 * W;
        maxH = 330 * u;
      } else {
        cx = 0.28 * W;
        cy = 300 * u;
        maxW = 0.48 * W;
        maxH = 430 * u;
      }
    } else {
      // Wide layout — Arabic RTL keeps visual balance:
      // Section 1 (jellyfish) object left, block bottom-right
      // Section 2 (nautilus) object right, block bottom-left
      // Section 3 (coral) object left, block bottom-right
      if (index === 0) {
        cx = 0.30 * W;
        cy = 448 * u;
        maxW = 760 * u;
        maxH = 740 * u;
      } else if (index === 1) {
        cx = W - 432 * u - 0.16 * (W - 1440);
        cx = Math.min(cx, 0.74 * W);
        cy = 408 * u;
        maxW = 740 * u;
        maxH = 610 * u;
      } else {
        cx = 0.31 * W;
        cy = 420 * u;
        maxW = 760 * u;
        maxH = 640 * u;
      }
    }

    const aspect = cloud.naturalWidth / Math.max(1, cloud.naturalHeight);
    let drawW = maxW;
    let drawH = drawW / aspect;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * aspect;
    }

    return new THREE.Vector4(cx, cy, drawW, drawH);
  }

  private async initAssets() {
    const isPhone = Math.min(window.innerWidth, window.innerHeight) < 600;
    const baseCount = isPhone ? 96000 : 180000;
    const counts = [baseCount, Math.round(baseCount * 1.45), Math.round(baseCount * 1.1)];

    const urls = [ONDEL_ASSETS.jellyfish, ONDEL_ASSETS.nautilus, ONDEL_ASSETS.coral];
    const seeds = [101, 202, 303];

    const loadedSources: Array<HTMLImageElement | HTMLCanvasElement> = await Promise.all(
      urls.map(async (url, idx) => {
        try {
          return await loadImage(url);
        } catch {
          return createProceduralSilhouette(idx as ChapterIndex);
        }
      })
    );

    if (this.disposed) return;

    // Build all three grain clouds
    for (let i = 0; i < 3; i++) {
      const cloud = sampleImageToGrains(loadedSources[i], counts[i], seeds[i], i === 2);
      this.clouds.push(cloud);

      const mat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: this.pixelRatio },
          uStageSize: { value: new THREE.Vector2(this.stageW, this.stageH) },
          uBox: { value: this.getObjectBox(i as ChapterIndex, cloud) },
          uFormProgress: { value: i === 0 && this.reducedMotion ? 1 : 0 },
          uLeaveProgress: { value: 0 },
          uGrowUpward: { value: i === 2 ? 1 : 0 },
          uUseHazeOnForm: { value: 0 },
          uUseHazeOnLeave: { value: i === 0 ? 0 : 1 },
          uBandPos: { value: -0.5 },
          uBandActive: { value: 0 },
          uReducedMotion: { value: this.reducedMotion ? 1 : 0 },
          uFieldTex: { value: this.fieldTex },
          uEnergy: { value: 0 },
          uCursor: { value: new THREE.Vector2(-999, -999) },
          uCursorRadius: { value: 105 },
        },
      });

      const pts = new THREE.Points(cloud.geometry, mat);
      pts.frustumCulled = false;
      pts.visible = i === 0;
      this.materials.push(mat);
      this.pointsList.push(pts);
      this.scene.add(pts);
    }

    // Build thread (5,200 particles) for coral transitions
    const threadCount = 5200;
    const threadPos = new Float32Array(threadCount * 3);
    const threadT = new Float32Array(threadCount);
    for (let i = 0; i < threadCount; i++) {
      threadT[i] = i / (threadCount - 1);
    }
    const threadGeo = new THREE.BufferGeometry();
    threadGeo.setAttribute('position', new THREE.BufferAttribute(threadPos, 3));
    threadGeo.setAttribute('aT', new THREE.BufferAttribute(threadT, 1));
    this.threadMaterial = new THREE.ShaderMaterial({
      vertexShader: THREAD_VERT,
      fragmentShader: THREAD_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        uProgress: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
        uStageSize: { value: new THREE.Vector2(this.stageW, this.stageH) },
        uStart: { value: new THREE.Vector2(this.stageW * 0.27, 0) },
        uEnd: { value: new THREE.Vector2(this.stageW * 0.31, this.stageH * 0.8) },
      },
    });
    this.threadPoints = new THREE.Points(threadGeo, this.threadMaterial);
    this.threadPoints.frustumCulled = false;
    this.threadPoints.visible = false;
    this.scene.add(this.threadPoints);

    // Pre-warm shaders once on GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.ready = true;
    this.chapterStartTime = this.globalTime;
    this.lastFrameMs = performance.now();
    this.callbacks.onReady?.();
    this.scheduleNextFrame();
  }

  public setChapter(next: ChapterIndex) {
    if (!this.ready || next === this.activeChapter) return;
    this.leavingChapter = this.activeChapter;
    this.activeChapter = next;
    this.isFirstLoad = false;
    this.chapterStartTime = this.globalTime;

    for (let i = 0; i < 3; i++) {
      this.pointsList[i].visible = i === this.activeChapter || i === this.leavingChapter;
      if (i === this.activeChapter) {
        this.materials[i].uniforms.uUseHazeOnForm.value = 1;
        this.materials[i].uniforms.uLeaveProgress.value = 0;
        this.materials[i].uniforms.uFormProgress.value = this.reducedMotion ? 1 : 0;
      }
    }
  }

  private updateCursorField(dt: number) {
    if (this.reducedMotion) return;

    const dx = this.cursorX > -500 && this.lastCursorX > -500 ? this.cursorX - this.lastCursorX : 0;
    const dy = this.cursorY > -500 && this.lastCursorY > -500 ? this.cursorY - this.lastCursorY : 0;
    const speed = Math.hypot(dx, dy) / Math.max(0.008, dt);
    const targetEnergy = clamp(speed / 650, 0, 1);

    const rate = targetEnergy > this.energy ? 16 : 7;
    this.energy += (targetEnergy - this.energy) * (1 - Math.exp(-rate * dt));

    this.lastCursorX = this.cursorX;
    this.lastCursorY = this.cursorY;

    const R = 105;
    const R2 = R * R;
    const rise = 1 - Math.exp(-13 * dt);
    const decay = 1 - Math.exp(-3.6 * dt);
    const activeCursor = this.cursorX > -500 && this.energy > 0.015;

    for (let gy = 0; gy < this.fh; gy++) {
      const sy = (gy / (this.fh - 1)) * this.stageH;
      for (let gx = 0; gx < this.fw; gx++) {
        const idx = gy * this.fw + gx;
        let tvx = 0;
        let tvy = 0;
        if (activeCursor) {
          const sx = (gx / (this.fw - 1)) * this.stageW;
          const ox = sx - this.cursorX;
          const oy = sy - this.cursorY;
          const d2 = ox * ox + oy * oy;
          if (d2 < R2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const q = d / R;
            const push = 20 * this.energy * 6.75 * q * (1 - q) * (1 - q);
            tvx = (ox / d) * push;
            tvy = (oy / d) * push;
          }
        }
        const cx = this.fieldVx[idx];
        const cy = this.fieldVy[idx];
        const k = Math.hypot(tvx, tvy) > Math.hypot(cx, cy) ? rise : decay;
        const nx = cx + (tvx - cx) * k;
        const ny = cy + (tvy - cy) * k;
        this.fieldVx[idx] = nx;
        this.fieldVy[idx] = ny;

        const b = idx * 4;
        this.fieldBytes[b] = clamp(Math.round(128 + (nx / 64) * 127), 0, 255);
        this.fieldBytes[b + 1] = clamp(Math.round(128 + (ny / 64) * 127), 0, 255);
      }
    }
    this.fieldTex.needsUpdate = true;
  }

  private renderFrame = () => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = clamp((now - this.lastFrameMs) / 1000, 0.001, 0.05);
    this.lastFrameMs = now;
    this.globalTime += dt;

    const localT = this.globalTime - this.chapterStartTime;
    this.updateCursorField(dt);

    // Update boxes gently for resizes
    for (let i = 0; i < this.clouds.length; i++) {
      const box = this.getObjectBox(i as ChapterIndex, this.clouds[i]);
      const mat = this.materials[i];
      mat.uniforms.uBox.value.copy(box);
      mat.uniforms.uTime.value = this.globalTime;
      mat.uniforms.uEnergy.value = this.energy;
      mat.uniforms.uCursor.value.set(this.cursorX, this.cursorY);

      if (i === this.activeChapter) {
        this.pointsList[i].visible = true;
        if (this.reducedMotion) {
          mat.uniforms.uFormProgress.value = 1;
          mat.uniforms.uLeaveProgress.value = 0;
        } else if (this.isFirstLoad) {
          const lin = clamp(localT / 1.15, 0, 1);
          const sm = smoothstep(0, 1, lin);
          mat.uniforms.uFormProgress.value = lin * 0.35 + sm * 0.65;
          mat.uniforms.uLeaveProgress.value = 0;
          mat.uniforms.uUseHazeOnForm.value = 0;
        } else {
          const lin = clamp((localT - 0.3) / 0.88, 0, 1);
          const sm = smoothstep(0, 1, lin);
          mat.uniforms.uFormProgress.value = lin * 0.5 + sm * 0.5;
          mat.uniforms.uLeaveProgress.value = 0;
          mat.uniforms.uUseHazeOnForm.value = 1;
        }

        // Jellyfish travelling icy light band
        if (i === 0 && !this.reducedMotion) {
          const startDelay = this.isFirstLoad ? 1.5 : 1.6;
          if (localT > startDelay) {
            const cycle = (localT - startDelay) % 2.4;
            if (cycle < 1.35) {
              mat.uniforms.uBandActive.value = 1;
              mat.uniforms.uBandPos.value = -0.15 + (cycle / 1.35) * 1.3;
            } else {
              mat.uniforms.uBandActive.value = 0;
            }
          } else {
            mat.uniforms.uBandActive.value = 0;
          }
        } else {
          mat.uniforms.uBandActive.value = 0;
        }
      } else if (i === this.leavingChapter) {
        if (this.reducedMotion) {
          this.pointsList[i].visible = false;
          this.leavingChapter = null;
        } else {
          const leaveLin = clamp((localT - 0.04) / 0.48, 0, 1);
          mat.uniforms.uFormProgress.value = 1;
          mat.uniforms.uLeaveProgress.value = leaveLin;
          mat.uniforms.uBandActive.value = 0;
          if (leaveLin >= 1) {
            this.pointsList[i].visible = false;
            this.leavingChapter = null;
          }
        }
      } else {
        this.pointsList[i].visible = false;
      }
    }

    // Thread connecting into Coral (chapter 2)
    if (this.threadPoints && this.threadMaterial) {
      const showThread = !this.reducedMotion && this.activeChapter === 2 && !this.isFirstLoad && localT >= 0.28 && localT <= 0.88;
      this.threadPoints.visible = showThread;
      if (showThread) {
        const coralBox = this.materials[2].uniforms.uBox.value as THREE.Vector4;
        this.threadMaterial.uniforms.uStart.value.set(this.stageW * 0.27, 0);
        this.threadMaterial.uniforms.uEnd.value.set(coralBox.x, coralBox.y + coralBox.w * 0.44);
        this.threadMaterial.uniforms.uProgress.value = clamp((localT - 0.28) / 0.56, 0, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
    this.callbacks.onChapterProgress?.(this.activeChapter, localT, this.isFirstLoad);
    this.scheduleNextFrame();
  };

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush?.();
      const poll = () => {
        if (this.disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (sync && state === gl.UNSIGNALED) {
          this.timeoutId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          this.timeoutId = window.setTimeout(this.renderFrame, 80);
        }
      };
      this.timeoutId = window.setTimeout(poll, 8);
    } else {
      this.rafId = requestAnimationFrame(this.renderFrame);
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.timeoutId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerleave', this.handlePointerLeave);

    for (const c of this.clouds) c.geometry.dispose();
    for (const m of this.materials) m.dispose();
    this.threadPoints?.geometry.dispose();
    this.threadMaterial?.dispose();
    this.fieldTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

export { HAZE_COLOR };
