/**
 * Rune gesture recognizer (aspect-preserving uniform scale + bounded rotation + geometric pre-classifiers),
 * full-screen arcane ink canvas renderer, mouse/pointer controls, and MediaPipe webcam hand-tracking.
 */

const SPELL_COLORS = {
  beam: '#22e6ff',
  ice: '#7ef3ff',
  slash: '#ff2b4a',
  fire: '#ff5d22',
  lightning: '#6ec4ff',
  void: '#b84cff',
  gate: '#ffd24d',
  explosion: '#ff9022',
  doom: '#ff1f5a',
  singularity: '#9b5cff',
  ea: '#ff3b30',
  meteor: '#ff7733',
  summon_dragon: '#ffaa22',
  summon_skeletons: '#38f8ff',
};

const RESAMPLE_N = 64;
const NORM_BOX = 220;
const MAX_ROT_RAD = 0.38; // ~21.8 degrees
const MATCH_THRESHOLD = 0.56;

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function dist(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function pathLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += dist(pts[i - 1], pts[i]);
  }
  return len;
}

function resample(points, n = RESAMPLE_N) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) {
    return Array.from({ length: n }, () => ({ x: points[0].x, y: points[0].y }));
  }

  const src = points.map((p) => ({ x: p.x, y: p.y }));
  const total = pathLength(src);
  if (total < 1e-5) {
    return Array.from({ length: n }, () => ({ x: src[0].x, y: src[0].y }));
  }

  const step = total / (n - 1);
  let accum = 0;
  const out = [{ x: src[0].x, y: src[0].y }];

  let i = 1;
  while (i < src.length) {
    const d = dist(src[i - 1], src[i]);
    if (accum + d >= step) {
      const t = (step - accum) / Math.max(d, 1e-6);
      const nx = src[i - 1].x + t * (src[i].x - src[i - 1].x);
      const ny = src[i - 1].y + t * (src[i].y - src[i - 1].y);
      const np = { x: nx, y: ny };
      out.push(np);
      src.splice(i, 0, np);
      accum = 0;
      i++;
    } else {
      accum += d;
      i++;
    }
  }

  while (out.length < n) {
    const last = src[src.length - 1];
    out.push({ x: last.x, y: last.y });
  }
  if (out.length > n) out.length = n;
  return out;
}

function boundingBox(pts) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const w = maxX - minX;
  const h = maxY - minY;
  const diag = Math.hypot(w, h);
  return { minX, maxX, minY, maxY, w, h, diag };
}

function centroid(pts) {
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < pts.length; i++) {
    sx += pts[i].x;
    sy += pts[i].y;
  }
  const inv = 1 / Math.max(pts.length, 1);
  return { x: sx * inv, y: sy * inv };
}

/**
 * Aspect-ratio preserving uniform scale around centroid.
 * Never squashes a horizontal/vertical line into a square!
 */
function normalizeUniform(pts) {
  const box = boundingBox(pts);
  const c = centroid(pts);
  const scale = NORM_BOX / Math.max(box.w, box.h, 1e-5);
  return pts.map((p) => ({
    x: (p.x - c.x) * scale,
    y: (p.y - c.y) * scale,
  }));
}

function rotatePoints(pts, theta) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const out = new Array(pts.length);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    out[i] = {
      x: p.x * cos - p.y * sin,
      y: p.x * sin + p.y * cos,
    };
  }
  return out;
}

function pathDistance(a, b) {
  let sum = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    sum += Math.hypot(a[i].x - b[i].x, a[i].y - b[i].y);
  }
  return sum / Math.max(n, 1);
}

function bestBoundedMatch(candidateNorm, templateNorm) {
  let bestTheta = 0;
  let bestDist = Infinity;
  const steps = 13;
  for (let i = 0; i <= steps; i++) {
    const theta = -MAX_ROT_RAD + (2 * MAX_ROT_RAD * i) / steps;
    const d = pathDistance(rotatePoints(candidateNorm, theta), templateNorm);
    if (d < bestDist) {
      bestDist = d;
      bestTheta = theta;
    }
  }
  // Fine local refinement
  for (let offset = -0.04; offset <= 0.041; offset += 0.02) {
    const theta = clamp(bestTheta + offset, -MAX_ROT_RAD, MAX_ROT_RAD);
    const d = pathDistance(rotatePoints(candidateNorm, theta), templateNorm);
    if (d < bestDist) {
      bestDist = d;
    }
  }
  return bestDist;
}

/**
 * Ramer-Douglas-Peucker simplification for clean corner counting.
 */
function rdpSimplify(pts, eps) {
  if (pts.length <= 2) return pts.slice();
  const a = pts[0];
  const b = pts[pts.length - 1];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const segLen = Math.hypot(dx, dy);

  let maxD = -1;
  let idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    let d;
    if (segLen < 1e-6) {
      d = dist(pts[i], a);
    } else {
      d = Math.abs(dy * pts[i].x - dx * pts[i].y + b.x * a.y - b.y * a.x) / segLen;
    }
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (maxD > eps) {
    const left = rdpSimplify(pts.slice(0, idx + 1), eps);
    const right = rdpSimplify(pts.slice(idx), eps);
    return left.slice(0, -1).concat(right);
  }
  return [a, b];
}

function analyzeGeometry(rawPoints, resampled) {
  const box = boundingBox(resampled);
  const c = centroid(resampled);
  const totalLen = pathLength(resampled);
  const start = resampled[0];
  const end = resampled[resampled.length - 1];
  const endDist = dist(start, end);
  const diag = Math.max(box.diag, 1e-5);

  // Covariance PCA angle for principal stroke axis
  let xx = 0;
  let yy = 0;
  let xy = 0;
  for (let i = 0; i < resampled.length; i++) {
    const dx = resampled[i].x - c.x;
    const dy = resampled[i].y - c.y;
    xx += dx * dx;
    yy += dy * dy;
    xy += dx * dy;
  }
  const pcaAngle = 0.5 * Math.atan2(2 * xy, xx - yy);

  // Radial uniformity (circularity)
  let rSum = 0;
  const radii = new Array(resampled.length);
  for (let i = 0; i < resampled.length; i++) {
    const r = Math.hypot(resampled[i].x - c.x, resampled[i].y - c.y);
    radii[i] = r;
    rSum += r;
  }
  const meanR = rSum / resampled.length;
  let varR = 0;
  for (let i = 0; i < radii.length; i++) {
    const d = radii[i] - meanR;
    varR += d * d;
  }
  const stdR = Math.sqrt(varR / radii.length);
  const radiusCV = stdR / Math.max(meanR, 1e-4);

  // Simplified polygon corners & signed turning angles
  const simplified = rdpSimplify(resampled, diag * 0.068);
  const turns = [];
  for (let i = 1; i < simplified.length - 1; i++) {
    const v1x = simplified[i].x - simplified[i - 1].x;
    const v1y = simplified[i].y - simplified[i - 1].y;
    const v2x = simplified[i + 1].x - simplified[i].x;
    const v2y = simplified[i + 1].y - simplified[i].y;
    const a1 = Math.atan2(v1y, v1x);
    const a2 = Math.atan2(v2y, v2x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    turns.push({
      angle: diff,
      abs: Math.abs(diff),
      pt: simplified[i],
    });
  }
  const sharpCorners = turns.filter((t) => t.abs > 0.65);

  // Find lowest-Y (highest screen Y) point index ratio for V detection
  let maxYIdx = 0;
  let maxYVal = -Infinity;
  let minYIdx = 0;
  let minYVal = Infinity;
  for (let i = 0; i < resampled.length; i++) {
    if (resampled[i].y > maxYVal) {
      maxYVal = resampled[i].y;
      maxYIdx = i;
    }
    if (resampled[i].y < minYVal) {
      minYVal = resampled[i].y;
      minYIdx = i;
    }
  }

  return {
    box,
    c,
    totalLen,
    start,
    end,
    endDist,
    diag,
    pcaAngle,
    meanR,
    radiusCV,
    simplified,
    turns,
    sharpCorners,
    maxYRatio: maxYIdx / (resampled.length - 1),
    minYRatio: minYIdx / (resampled.length - 1),
    rawCount: rawPoints.length,
  };
}

function buildPolyline(waypoints, closed = false) {
  const pts = waypoints.map(([x, y]) => ({ x, y }));
  if (closed) pts.push({ x: pts[0].x, y: pts[0].y });
  return pts;
}

function buildCircle(steps = 48, clockwise = true, startAngleRad = -Math.PI / 2) {
  const pts = [];
  const dir = clockwise ? 1 : -1;
  for (let i = 0; i <= steps; i++) {
    const a = startAngleRad + dir * (i / steps) * Math.PI * 2;
    pts.push({
      x: 0.5 + 0.34 * Math.cos(a),
      y: 0.5 + 0.34 * Math.sin(a),
    });
  }
  return pts;
}

function createCanonicalTemplates() {
  const canonical = {
    beam: buildPolyline([[0.12, 0.5], [0.88, 0.5]]),
    ice: buildPolyline([[0.5, 0.12], [0.5, 0.88]]),
    slash: buildPolyline([[0.16, 0.2], [0.5, 0.82], [0.84, 0.2]]),
    fire: buildPolyline([[0.5, 0.14], [0.84, 0.82], [0.16, 0.82]], true),
    lightning: buildPolyline([[0.22, 0.16], [0.78, 0.16], [0.22, 0.84], [0.78, 0.84]]),
    void: buildCircle(48, true, -Math.PI / 2),
    gate: buildPolyline([[0.18, 0.82], [0.18, 0.2], [0.82, 0.2], [0.82, 0.82]]),
    explosion: buildPolyline([
      [0.5, 0.12],
      [0.72, 0.86],
      [0.14, 0.39],
      [0.86, 0.39],
      [0.28, 0.86],
    ], true),
    doom: buildPolyline([[0.5, 0.12], [0.86, 0.5], [0.5, 0.88], [0.14, 0.5]], true),
    singularity: (() => {
      const pts = [];
      for (let i = 0; i <= 56; i++) {
        const t = i / 56;
        const a = t * Math.PI * 4.2;
        const r = 0.04 + t * 0.36;
        pts.push({ x: 0.5 + r * Math.cos(a), y: 0.5 + r * Math.sin(a) });
      }
      return pts;
    })(),
    ea: (() => {
      const pts = [];
      for (let i = 0; i <= 56; i++) {
        const t = (i / 56) * Math.PI * 2;
        pts.push({
          x: 0.5 + 0.38 * Math.sin(t),
          y: 0.5 + 0.24 * Math.sin(2 * t),
        });
      }
      return pts;
    })(),
    meteor: buildPolyline([[0.16, 0.82], [0.24, 0.18], [0.5, 0.56], [0.76, 0.18], [0.84, 0.82]]),
    summon_dragon: buildPolyline([[0.76, 0.16], [0.26, 0.24], [0.26, 0.46], [0.74, 0.54], [0.74, 0.78], [0.24, 0.84]]),
    summon_skeletons: buildPolyline([[0.14, 0.18], [0.32, 0.82], [0.5, 0.36], [0.68, 0.82], [0.86, 0.18]]),
  };

  const variantsRaw = {
    beam: [
      buildPolyline([[0.12, 0.5], [0.88, 0.5]]),
      buildPolyline([[0.88, 0.5], [0.12, 0.5]]),
    ],
    ice: [
      buildPolyline([[0.5, 0.12], [0.5, 0.88]]),
      buildPolyline([[0.5, 0.88], [0.5, 0.12]]),
    ],
    slash: [
      buildPolyline([[0.16, 0.2], [0.5, 0.82], [0.84, 0.2]]),
      buildPolyline([[0.84, 0.2], [0.5, 0.82], [0.16, 0.2]]),
    ],
    fire: [
      buildPolyline([[0.5, 0.14], [0.84, 0.82], [0.16, 0.82]], true),
      buildPolyline([[0.5, 0.14], [0.16, 0.82], [0.84, 0.82]], true),
      buildPolyline([[0.16, 0.82], [0.5, 0.14], [0.84, 0.82]], true),
      buildPolyline([[0.84, 0.82], [0.5, 0.14], [0.16, 0.82]], true),
      buildPolyline([[0.16, 0.82], [0.84, 0.82], [0.5, 0.14]], true),
      buildPolyline([[0.84, 0.82], [0.16, 0.82], [0.5, 0.14]], true),
    ],
    lightning: [
      buildPolyline([[0.22, 0.16], [0.78, 0.16], [0.22, 0.84], [0.78, 0.84]]),
      buildPolyline([[0.78, 0.84], [0.22, 0.84], [0.78, 0.16], [0.22, 0.16]]),
      buildPolyline([[0.64, 0.12], [0.24, 0.50], [0.68, 0.50], [0.32, 0.88]]),
      buildPolyline([[0.32, 0.88], [0.68, 0.50], [0.24, 0.50], [0.64, 0.12]]),
      buildPolyline([[0.36, 0.12], [0.76, 0.50], [0.32, 0.50], [0.68, 0.88]]),
    ],
    void: [
      buildCircle(48, true, -Math.PI / 2),
      buildCircle(48, false, -Math.PI / 2),
      buildCircle(48, true, 0),
      buildCircle(48, false, 0),
      buildCircle(48, true, Math.PI / 2),
      buildCircle(48, false, Math.PI / 2),
      buildCircle(48, true, Math.PI),
      buildCircle(48, false, Math.PI),
    ],
    gate: [
      buildPolyline([[0.18, 0.82], [0.18, 0.2], [0.82, 0.2], [0.82, 0.82]]),
      buildPolyline([[0.82, 0.82], [0.82, 0.2], [0.18, 0.2], [0.18, 0.82]]),
      buildPolyline([[0.18, 0.82], [0.22, 0.3], [0.5, 0.18], [0.78, 0.3], [0.82, 0.82]]),
      buildPolyline([[0.82, 0.82], [0.78, 0.3], [0.5, 0.18], [0.22, 0.3], [0.18, 0.82]]),
    ],
    explosion: [
      buildPolyline([[0.5, 0.12], [0.72, 0.86], [0.14, 0.39], [0.86, 0.39], [0.28, 0.86]], true),
      buildPolyline([[0.5, 0.12], [0.28, 0.86], [0.86, 0.39], [0.14, 0.39], [0.72, 0.86]], true),
      buildPolyline([[0.28, 0.86], [0.5, 0.12], [0.72, 0.86], [0.14, 0.39], [0.86, 0.39]], true),
      buildPolyline([[0.72, 0.86], [0.5, 0.12], [0.28, 0.86], [0.86, 0.39], [0.14, 0.39]], true),
    ],
    doom: [
      buildPolyline([[0.5, 0.12], [0.86, 0.5], [0.5, 0.88], [0.14, 0.5]], true),
      buildPolyline([[0.5, 0.12], [0.14, 0.5], [0.5, 0.88], [0.86, 0.5]], true),
    ],
    singularity: [
      (() => {
        const pts = [];
        for (let i = 0; i <= 56; i++) {
          const t = i / 56;
          const a = t * Math.PI * 4.2;
          const r = 0.04 + t * 0.36;
          pts.push({ x: 0.5 + r * Math.cos(a), y: 0.5 + r * Math.sin(a) });
        }
        return pts;
      })(),
    ],
    ea: [
      (() => {
        const pts = [];
        for (let i = 0; i <= 56; i++) {
          const t = (i / 56) * Math.PI * 2;
          pts.push({ x: 0.5 + 0.38 * Math.sin(t), y: 0.5 + 0.24 * Math.sin(2 * t) });
        }
        return pts;
      })(),
    ],
    meteor: [
      buildPolyline([[0.16, 0.82], [0.24, 0.18], [0.5, 0.56], [0.76, 0.18], [0.84, 0.82]]),
      buildPolyline([[0.84, 0.82], [0.76, 0.18], [0.5, 0.56], [0.24, 0.18], [0.16, 0.82]]),
    ],
    summon_dragon: [
      buildPolyline([[0.76, 0.16], [0.26, 0.24], [0.26, 0.46], [0.74, 0.54], [0.74, 0.78], [0.24, 0.84]]),
      buildPolyline([[0.24, 0.84], [0.74, 0.78], [0.74, 0.54], [0.26, 0.46], [0.26, 0.24], [0.76, 0.16]]),
    ],
    summon_skeletons: [
      buildPolyline([[0.14, 0.18], [0.32, 0.82], [0.5, 0.36], [0.68, 0.82], [0.86, 0.18]]),
      buildPolyline([[0.86, 0.18], [0.68, 0.82], [0.5, 0.36], [0.32, 0.82], [0.14, 0.18]]),
    ],
  };

  const normalizedTemplates = {};
  for (const [id, list] of Object.entries(variantsRaw)) {
    normalizedTemplates[id] = list.map((pts) => normalizeUniform(resample(pts, RESAMPLE_N)));
  }

  return { canonical, normalizedTemplates };
}

function evaluateGeometricFit(spellId, g) {
  const { box, totalLen, start, end, endDist, diag, pcaAngle, radiusCV, sharpCorners, turns, maxYRatio, minYRatio } = g;
  const eps = Math.max(diag * 1e-3, 1e-5);
  const w = Math.max(box.w, eps);
  const h = Math.max(box.h, eps);
  const aspectWH = w / h;
  const aspectHW = h / w;
  const lenOverDiag = totalLen / diag;

  switch (spellId) {
    case 'beam': {
      // Horizontal straight bar —
      if (aspectWH < 1.8 || Math.abs(Math.sin(pcaAngle)) >= 0.38) return { allowed: false, bonus: 0 };
      if (totalLen / w > 1.42) return { allowed: false, bonus: 0 };
      const bonus = aspectWH >= 2.2 && Math.abs(Math.sin(pcaAngle)) < 0.36 ? 0.16 : 0.05;
      return { allowed: true, bonus };
    }
    case 'ice': {
      // Vertical straight bar |
      if (aspectHW < 1.8 || Math.abs(Math.cos(pcaAngle)) >= 0.38) return { allowed: false, bonus: 0 };
      if (totalLen / h > 1.42) return { allowed: false, bonus: 0 };
      const bonus = aspectHW >= 2.2 && Math.abs(Math.cos(pcaAngle)) < 0.36 ? 0.16 : 0.05;
      return { allowed: true, bonus };
    }
    case 'void': {
      // Closed smooth circle ◯
      if (endDist > 0.45 * diag) return { allowed: false, bonus: 0 };
      if (aspectWH < 0.45 || aspectWH > 2.2) return { allowed: false, bonus: 0 };
      if (radiusCV > 0.29) return { allowed: false, bonus: 0 };
      if (lenOverDiag > 3.75) return { allowed: false, bonus: 0 };
      // Reject clear 3-corner triangle
      if (sharpCorners.length >= 2 && sharpCorners.length <= 4 && radiusCV > 0.18) {
        return { allowed: false, bonus: -0.25 };
      }
      const bonus = radiusCV < 0.17 && endDist < 0.3 * diag ? 0.14 : 0.04;
      return { allowed: true, bonus };
    }
    case 'fire': {
      // Closed triangle △
      if (endDist > 0.52 * diag) return { allowed: false, bonus: 0 };
      if (lenOverDiag > 3.75) return { allowed: false, bonus: 0 };
      if (radiusCV < 0.13 && sharpCorners.length < 2) return { allowed: false, bonus: 0 };
      if (sharpCorners.length < 2 || sharpCorners.length > 5) return { allowed: true, bonus: -0.08 };
      const bonus = sharpCorners.length === 3 || sharpCorners.length === 2 ? 0.12 : 0.04;
      return { allowed: true, bonus };
    }
    case 'slash': {
      // Open V shape ∨ (vertex at bottom middle, ends up)
      if (endDist < 0.22 * diag) return { allowed: false, bonus: 0 };
      const endsHigh = start.y < box.minY + 0.55 * h && end.y < box.minY + 0.55 * h;
      if (!endsHigh) return { allowed: false, bonus: 0 };
      if (maxYRatio < 0.2 || maxYRatio > 0.8) return { allowed: false, bonus: 0 };
      const bonus = sharpCorners.length >= 1 && sharpCorners.length <= 2 ? 0.14 : 0.04;
      return { allowed: true, bonus };
    }
    case 'gate': {
      // Open Pi arch ⊓ (ends down, middle up)
      if (endDist < 0.22 * diag) return { allowed: false, bonus: 0 };
      const endsLow = start.y > box.minY + 0.42 * h && end.y > box.minY + 0.42 * h;
      if (!endsLow) return { allowed: false, bonus: 0 };
      if (minYRatio < 0.12 || minYRatio > 0.88) return { allowed: false, bonus: 0 };
      // Check turns don't alternate wildly like Z
      let sameSignBonus = 0.05;
      if (sharpCorners.length >= 2) {
        const s0 = Math.sign(sharpCorners[0].angle);
        const s1 = Math.sign(sharpCorners[1].angle);
        if (s0 !== 0 && s0 === s1) sameSignBonus = 0.14;
      }
      return { allowed: true, bonus: sameSignBonus };
    }
    case 'lightning': {
      // Zigzag Z or lightning bolt ⚡
      if (endDist < 0.18 * diag) return { allowed: false, bonus: 0 };
      if (lenOverDiag < 1.32 || lenOverDiag > 3.4) return { allowed: false, bonus: 0 };
      if (sharpCorners.length < 2) return { allowed: false, bonus: 0 };
      // Z / bolt has alternating turn signs
      let hasAlternating = false;
      for (let i = 1; i < turns.length; i++) {
        if (turns[i].abs > 0.55 && turns[i - 1].abs > 0.55 && Math.sign(turns[i].angle) !== Math.sign(turns[i - 1].angle)) {
          hasAlternating = true;
          break;
        }
      }
      if (!hasAlternating) return { allowed: false, bonus: 0 };
      return { allowed: true, bonus: 0.14 };
    }
    case 'explosion': {
      // 5-pointed single-stroke star ☆
      if (lenOverDiag < 2.95) return { allowed: false, bonus: 0 };
      if (sharpCorners.length < 4) return { allowed: false, bonus: 0 };
      const bonus = lenOverDiag >= 3.4 && sharpCorners.length >= 4 ? 0.16 : 0.06;
      return { allowed: true, bonus };
    }
    case 'doom': {
      // Closed diamond ◇
      if (endDist > 0.48 * diag) return { allowed: false, bonus: 0 };
      if (sharpCorners.length < 3 || sharpCorners.length > 5) return { allowed: true, bonus: 0 };
      return { allowed: true, bonus: 0.14 };
    }
    case 'singularity': {
      // Spiral 🌀 (open, long path)
      if (lenOverDiag < 2.2) return { allowed: false, bonus: 0 };
      return { allowed: true, bonus: 0.14 };
    }
    case 'ea': {
      // Infinity ∞ (wide closed figure-8)
      if (endDist > 0.48 * diag) return { allowed: false, bonus: 0 };
      if (aspectWH < 1.15) return { allowed: false, bonus: 0 };
      return { allowed: true, bonus: 0.14 };
    }
    case 'meteor': {
      // Letter M (open, ends low)
      if (endDist < 0.25 * diag) return { allowed: false, bonus: 0 };
      const endsLow = start.y > box.minY + 0.45 * h && end.y > box.minY + 0.45 * h;
      if (!endsLow) return { allowed: false, bonus: 0 };
      if (sharpCorners.length < 2) return { allowed: false, bonus: 0 };
      return { allowed: true, bonus: 0.14 };
    }
    case 'summon_dragon': {
      // Letter S (open, tall, curved)
      if (endDist < 0.28 * diag) return { allowed: false, bonus: 0 };
      if (lenOverDiag < 1.35) return { allowed: false, bonus: 0 };
      return { allowed: true, bonus: 0.12 };
    }
    case 'summon_skeletons': {
      // Letter W (open, ends high)
      if (endDist < 0.25 * diag) return { allowed: false, bonus: 0 };
      const endsHigh = start.y < box.minY + 0.55 * h && end.y < box.minY + 0.55 * h;
      if (!endsHigh) return { allowed: false, bonus: 0 };
      if (sharpCorners.length < 2) return { allowed: false, bonus: 0 };
      return { allowed: true, bonus: 0.14 };
    }
    default:
      return { allowed: true, bonus: 0 };
  }
}

export function createRuneAndHandInput(config = {}) {
  const {
    canvasEl,
    webcamVideoEl,
    webcamCanvasEl,
    getInputPhase = () => 'IDLE_DRAW',
    onRuneRecognized,
    onRuneRejected,
    onAimMove,
    onHoldStart,
    onHoldEnd,
    onCameraDrag,
    onCancelRequest,
    onHandStateChange,
    onDrawSoundTick,
  } = config;

  const ctx = canvasEl ? canvasEl.getContext('2d') : null;
  const { canonical, normalizedTemplates } = createCanonicalTemplates();

  let dpr = 1;
  let viewW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  let viewH = typeof window !== 'undefined' ? window.innerHeight : 720;

  // Drawing & visual VFX state
  let currentStroke = [];
  let isPointerDrawing = false;
  let activePointerId = null;
  let lastPointerSampleTime = 0;

  // Right/middle camera drag state
  let dragButton = -1;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragLastY = 0;
  // Multi-touch 2-finger camera pan state (mobile touchscreens)
  const activeTouches = new Map();
  let lastTouchMidX = null;
  let lastTouchMidY = null;
  let twoFingerGestureActive = false;
  let dragDist = 0;
  let dragStartTime = 0;

  // Aim reticle state
  let aimClientX = viewW * 0.5;
  let aimClientY = viewH * 0.5;
  let aimActiveColor = '#22e6ff';

  // Fading completed strokes + particles + guide animation
  const fadingStrokes = [];
  const sparks = [];
  let guideAnim = null;

  // Hand tracking state
  let handEnabled = false;
  let handLoading = false;
  let handLandmarker = null;
  let mediaStream = null;
  let smoothFinger = { x: 0.5, y: 0.5, init: false };
  let handStroke = [];
  let handDrawing = false;
  let handHolding = false;
  let lastHandDrawAt = 0;
  let lastHandSeenAt = 0;
  let lastHandDetectAt = 0;

  function resize() {
    if (!canvasEl || typeof window === 'undefined') return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth || canvasEl.clientWidth || 1280;
    viewH = window.innerHeight || canvasEl.clientHeight || 720;
    canvasEl.width = Math.floor(viewW * dpr);
    canvasEl.height = Math.floor(viewH * dpr);
    canvasEl.style.width = `${viewW}px`;
    canvasEl.style.height = `${viewH}px`;
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function toNDC(clientX, clientY) {
    return {
      ndcX: (clientX / Math.max(viewW, 1)) * 2 - 1,
      ndcY: -(clientY / Math.max(viewH, 1)) * 2 + 1,
    };
  }

  function spawnSparks(x, y, color, count = 4, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (30 + Math.random() * 110) * speedScale;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 15,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.36,
        size: 1.5 + Math.random() * 2.8,
        color,
      });
    }
    if (sparks.length > 260) {
      sparks.splice(0, sparks.length - 260);
    }
  }

  function spawnPathBurst(points, color, count = 28) {
    if (!points || points.length === 0) return;
    for (let i = 0; i < count; i++) {
      const p = points[Math.floor((i / count) * points.length)];
      spawnSparks(p.x, p.y, color, 1, 1.45);
    }
  }

  function getTemplatePoints(spellId) {
    const src = canonical[spellId];
    if (!src) return [];
    return src.map((p) => ({ x: p.x, y: p.y }));
  }

  function flashTemplateGuide(spellId) {
    const pts = getTemplatePoints(spellId);
    if (!pts.length) return;
    const size = Math.min(viewW, viewH) * 0.36;
    const ox = viewW * 0.5 - size * 0.5;
    const oy = viewH * 0.5 - size * 0.5;
    const screenPts = resample(
      pts.map((p) => ({ x: ox + p.x * size, y: oy + p.y * size })),
      80
    );
    guideAnim = {
      spellId,
      color: SPELL_COLORS[spellId] || '#22e6ff',
      points: screenPts,
      elapsed: 0,
      duration: 2.25,
    };
  }

  function recognizePoints(points, source = 'mouse') {
    if (!points || points.length < 2) {
      onRuneRejected?.(points || [], source);
      return { spellId: null, score: 0, matched: false };
    }

    // If caller passed normalized 0..1 points, scale up for visual burst while recognition remains invariant
    const rawBox = boundingBox(points);
    const visualPts =
      rawBox.diag <= 2.5
        ? points.map((p) => ({
            x: viewW * 0.5 + (p.x - 0.5) * 240,
            y: viewH * 0.5 + (p.y - 0.5) * 240,
          }))
        : points;

    const workPts = rawBox.diag <= 2.5 ? visualPts : points;
    const resampled = resample(workPts, RESAMPLE_N);
    const candidateNorm = normalizeUniform(resampled);
    const geom = analyzeGeometry(workPts, resampled);

    let bestId = null;
    let bestScore = 0;

    for (const [spellId, templates] of Object.entries(normalizedTemplates)) {
      const geo = evaluateGeometricFit(spellId, geom);
      if (!geo.allowed) continue;

      let minDist = Infinity;
      for (let i = 0; i < templates.length; i++) {
        const d = bestBoundedMatch(candidateNorm, templates[i]);
        if (d < minDist) minDist = d;
      }

      const baseSim = clamp(1 - minDist / 112, 0, 1);
      const score = clamp(baseSim + geo.bonus, 0, 0.99);
      if (score > bestScore) {
        bestScore = score;
        bestId = spellId;
      }
    }

    if (bestId && bestScore >= MATCH_THRESHOLD) {
      const color = SPELL_COLORS[bestId] || '#22e6ff';
      aimActiveColor = color;
      fadingStrokes.push({
        points: visualPts.slice(),
        color,
        life: 0,
        maxLife: 0.62,
        success: true,
      });
      spawnPathBurst(visualPts, color, 34);
      onRuneRecognized?.(bestId, bestScore, source);
      return { spellId: bestId, score: bestScore, matched: true };
    }

    fadingStrokes.push({
      points: visualPts.slice(),
      color: '#ff3858',
      life: 0,
      maxLife: 0.36,
      success: false,
    });
    spawnPathBurst(visualPts, '#ff3858', 16);
    onRuneRejected?.(points, source);
    return { spellId: null, score: bestScore, matched: false };
  }

  // --- Pointer / Mouse Events ---
  function onContextMenu(e) {
    e.preventDefault();
  }

  function getTouchMidpoint() {
    let sx = 0;
    let sy = 0;
    for (const p of activeTouches.values()) {
      sx += p.x;
      sy += p.y;
    }
    const n = activeTouches.size || 1;
    return { x: sx / n, y: sy / n };
  }

  function onPointerDown(e) {
    if (!canvasEl) return;
    const phase = getInputPhase();

    if (e.pointerType === 'touch') {
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size >= 2) {
        // Abort any 1-finger rune stroke or hold cleanly when entering 2-finger camera drag
        twoFingerGestureActive = true;
        if (isPointerDrawing) {
          isPointerDrawing = false;
          currentStroke = [];
        }
        const mid = getTouchMidpoint();
        lastTouchMidX = mid.x;
        lastTouchMidY = mid.y;
        try {
          canvasEl.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        return;
      }
    }

    if (e.button === 2 || e.button === 1) {
      e.preventDefault();
      dragButton = e.button;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      dragDist = 0;
      dragStartTime = performance.now();
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      return;
    }

    if (e.button !== 0) return;

    const { ndcX, ndcY } = toNDC(e.clientX, e.clientY);
    aimClientX = e.clientX;
    aimClientY = e.clientY;

    if (phase === 'IDLE_DRAW') {
      isPointerDrawing = true;
      activePointerId = e.pointerId;
      currentStroke = [{ x: e.clientX, y: e.clientY }];
      lastPointerSampleTime = performance.now();
      spawnSparks(e.clientX, e.clientY, '#7ef3ff', 5, 0.8);
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    } else if (phase === 'ARMED_AIM' || phase === 'HOLD_CASTING') {
      activePointerId = e.pointerId;
      onAimMove?.(ndcX, ndcY, e.clientX, e.clientY, 'mouse');
      onHoldStart?.(ndcX, ndcY, 'mouse');
    }
  }

  function onPointerMove(e) {
    const phase = getInputPhase();

    if (e.pointerType === 'touch' && activeTouches.has(e.pointerId)) {
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size >= 2) {
        const mid = getTouchMidpoint();
        if (lastTouchMidX !== null && lastTouchMidY !== null) {
          const dx = mid.x - lastTouchMidX;
          const dy = mid.y - lastTouchMidY;
          onCameraDrag?.(dx * -0.0048, dy * -0.0042);
        }
        lastTouchMidX = mid.x;
        lastTouchMidY = mid.y;
        return;
      }
      if (twoFingerGestureActive) return;
    }

    if (dragButton === 2 || dragButton === 1) {
      const dx = e.clientX - dragLastX;
      const dy = e.clientY - dragLastY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      dragDist += Math.hypot(dx, dy);
      onCameraDrag?.(dx * -0.0042, dy * -0.0038);
      return;
    }

    aimClientX = e.clientX;
    aimClientY = e.clientY;
    const { ndcX, ndcY } = toNDC(e.clientX, e.clientY);

    if (isPointerDrawing && phase === 'IDLE_DRAW') {
      const last = currentStroke[currentStroke.length - 1];
      const d = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      if (d >= 3) {
        currentStroke.push({ x: e.clientX, y: e.clientY });
        const now = performance.now();
        const dtMs = Math.max(now - lastPointerSampleTime, 8);
        lastPointerSampleTime = now;
        const speedNorm = clamp((d / dtMs) * 0.45, 0, 1);
        onDrawSoundTick?.(speedNorm);
        spawnSparks(e.clientX, e.clientY, '#5be7ff', speedNorm > 0.5 ? 3 : 2, 0.6 + speedNorm);
      }
      return;
    }

    if (phase === 'ARMED_AIM' || phase === 'HOLD_CASTING') {
      onAimMove?.(ndcX, ndcY, e.clientX, e.clientY, 'mouse');
    }
  }

  function onPointerUp(e) {
    const phase = getInputPhase();

    if (e.pointerType === 'touch') {
      activeTouches.delete(e.pointerId);
      if (twoFingerGestureActive) {
        if (activeTouches.size === 0) {
          twoFingerGestureActive = false;
          lastTouchMidX = null;
          lastTouchMidY = null;
        } else {
          const mid = getTouchMidpoint();
          lastTouchMidX = mid.x;
          lastTouchMidY = mid.y;
        }
        try {
          canvasEl?.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        return;
      }
    }

    if ((e.button === 2 || e.button === 1) && dragButton === e.button) {
      const elapsedMs = performance.now() - dragStartTime;
      const wasRightClickTap = e.button === 2 && elapsedMs < 220 && dragDist < 6;
      dragButton = -1;
      try {
        canvasEl?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (wasRightClickTap && phase === 'ARMED_AIM') {
        onCancelRequest?.();
      }
      return;
    }

    if (e.button !== 0) return;

    if (isPointerDrawing) {
      isPointerDrawing = false;
      activePointerId = null;
      try {
        canvasEl?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      const pts = currentStroke.slice();
      currentStroke = [];
      const minLen = e.pointerType === 'touch' ? 22 : 24;
      if (pathLength(pts) >= minLen) {
        recognizePoints(pts, 'mouse');
      }
      return;
    }

    if (phase === 'ARMED_AIM' || phase === 'HOLD_CASTING') {
      const { ndcX, ndcY } = toNDC(e.clientX, e.clientY);
      onHoldEnd?.(ndcX, ndcY, 'mouse');
    }
  }

  function onPointerCancel(e) {
    if (e.pointerType === 'touch') {
      activeTouches.delete(e.pointerId);
      if (activeTouches.size === 0) {
        twoFingerGestureActive = false;
        lastTouchMidX = null;
        lastTouchMidY = null;
      }
    }
    if (dragButton !== -1) dragButton = -1;
    if (isPointerDrawing) {
      isPointerDrawing = false;
      currentStroke = [];
    }
    if (getInputPhase() === 'HOLD_CASTING') {
      const { ndcX, ndcY } = toNDC(e.clientX, e.clientY);
      onHoldEnd?.(ndcX, ndcY, 'mouse');
    }
  }

  if (canvasEl) {
    canvasEl.addEventListener('contextmenu', onContextMenu);
    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('resize', resize);
    resize();
  }

  // --- MediaPipe Webcam Hand Tracking ---
  async function enableHandTracking() {
    if (handEnabled) return true;
    if (handLoading) return false;
    handLoading = true;
    onHandStateChange?.({
      enabled: false,
      loading: true,
      statusText: 'Đang tải Camera & AI...',
      error: null,
    });

    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('Trình duyệt không hỗ trợ webcam (getUserMedia).');
      }

      const visionMod = await import(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm'
      );
      const { FilesetResolver, HandLandmarker } = visionMod;
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );

      try {
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      } catch {
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      }

      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });

      if (webcamVideoEl) {
        webcamVideoEl.srcObject = mediaStream;
        webcamVideoEl.muted = true;
        webcamVideoEl.playsInline = true;
        await webcamVideoEl.play();
      }

      handEnabled = true;
      handLoading = false;
      smoothFinger.init = false;
      handStroke = [];
      handDrawing = false;
      handHolding = false;

      onHandStateChange?.({
        enabled: true,
        loading: false,
        statusText: 'Đang theo dõi tay',
        error: null,
      });
      return true;
    } catch (err) {
      disableHandTracking(true);
      handLoading = false;
      const msg = err?.message || String(err || 'Không thể bật camera');
      onHandStateChange?.({
        enabled: false,
        loading: false,
        statusText: 'Không khả dụng',
        error: msg,
      });
      return false;
    }
  }

  function disableHandTracking(silent = false) {
    handEnabled = false;
    handLoading = false;
    handDrawing = false;
    handHolding = false;
    handStroke = [];
    smoothFinger.init = false;

    if (mediaStream) {
      for (const track of mediaStream.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      mediaStream = null;
    }
    if (webcamVideoEl) {
      webcamVideoEl.srcObject = null;
    }
    if (handLandmarker) {
      try {
        handLandmarker.close();
      } catch {
        // ignore
      }
      handLandmarker = null;
    }
    if (webcamCanvasEl) {
      const wCtx = webcamCanvasEl.getContext('2d');
      if (wCtx) wCtx.clearRect(0, 0, webcamCanvasEl.width, webcamCanvasEl.height);
    }
    if (!silent) {
      onHandStateChange?.({
        enabled: false,
        loading: false,
        statusText: 'Đã tắt',
        error: null,
      });
    }
  }

  function isHandTrackingEnabled() {
    return handEnabled;
  }

  function classifyHandGesture(lm) {
    const wrist = lm[0];
    const isExtended = (tipIdx, pipIdx) => {
      const dTip = Math.hypot(lm[tipIdx].x - wrist.x, lm[tipIdx].y - wrist.y);
      const dPip = Math.hypot(lm[pipIdx].x - wrist.x, lm[pipIdx].y - wrist.y);
      return dTip > dPip * 1.1;
    };

    const indexExt = isExtended(8, 6);
    const middleExt = isExtended(12, 10);
    const ringExt = isExtended(16, 14);
    const pinkyExt = isExtended(20, 18);
    const extCount = (indexExt ? 1 : 0) + (middleExt ? 1 : 0) + (ringExt ? 1 : 0) + (pinkyExt ? 1 : 0);

    const pinchDist = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
    const isPinch = pinchDist < 0.055;
    const isOpenPalm = extCount >= 4;
    const isFist = extCount === 0 && !isPinch;
    const isPointDraw = (indexExt && !middleExt && !ringExt && !pinkyExt) || isPinch;

    return { indexExt, middleExt, ringExt, pinkyExt, extCount, isPinch, isOpenPalm, isFist, isPointDraw };
  }

  function renderWebcamOverlay(landmarks, gestureLabel) {
    if (!webcamCanvasEl || !webcamVideoEl) return;
    const w = webcamCanvasEl.width || 240;
    const h = webcamCanvasEl.height || 180;
    const wCtx = webcamCanvasEl.getContext('2d');
    if (!wCtx) return;

    wCtx.clearRect(0, 0, w, h);
    if (webcamVideoEl.readyState >= 2) {
      wCtx.save();
      wCtx.translate(w, 0);
      wCtx.scale(-1, 1);
      wCtx.drawImage(webcamVideoEl, 0, 0, w, h);
      wCtx.restore();
    }

    if (landmarks) {
      wCtx.save();
      wCtx.lineWidth = 2;
      wCtx.strokeStyle = '#b4ff39';
      for (const [a, b] of HAND_CONNECTIONS) {
        const pa = landmarks[a];
        const pb = landmarks[b];
        wCtx.beginPath();
        wCtx.moveTo((1 - pa.x) * w, pa.y * h);
        wCtx.lineTo((1 - pb.x) * w, pb.y * h);
        wCtx.stroke();
      }
      for (let i = 0; i < landmarks.length; i++) {
        const p = landmarks[i];
        wCtx.beginPath();
        wCtx.arc((1 - p.x) * w, p.y * h, i === 8 ? 5 : 2.6, 0, Math.PI * 2);
        wCtx.fillStyle = i === 8 ? '#ffd24d' : '#a8ff44';
        wCtx.fill();
      }
      wCtx.restore();
    }

    if (gestureLabel) {
      wCtx.save();
      wCtx.fillStyle = 'rgba(10, 12, 22, 0.72)';
      wCtx.fillRect(6, 6, 126, 22);
      wCtx.fillStyle = '#ffd24d';
      wCtx.font = 'bold 11px sans-serif';
      wCtx.fillText(gestureLabel, 12, 21);
      wCtx.restore();
    }
  }

  function processHandTracking(now) {
    if (!handEnabled || !handLandmarker || !webcamVideoEl || webcamVideoEl.readyState < 2) return;
    // Throttle inference slightly to ~45fps for smooth CPU/GPU headroom
    if (now - lastHandDetectAt < 20) return;
    lastHandDetectAt = now;

    let result = null;
    try {
      result = handLandmarker.detectForVideo(webcamVideoEl, now);
    } catch {
      return;
    }

    const phase = getInputPhase();
    const lm = result?.landmarks?.[0] || null;

    if (!lm) {
      renderWebcamOverlay(null, 'Không thấy tay');
      if (handDrawing && now - lastHandSeenAt > 550) {
        const pts = handStroke.slice();
        handStroke = [];
        handDrawing = false;
        if (pathLength(pts) >= 45) {
          recognizePoints(pts, 'hand');
        }
      }
      if (handHolding) {
        handHolding = false;
        const { ndcX, ndcY } = toNDC(aimClientX, aimClientY);
        onHoldEnd?.(ndcX, ndcY, 'hand');
      }
      return;
    }

    lastHandSeenAt = now;
    const g = classifyHandGesture(lm);

    // Mirrored index fingertip (landmark 8) with EMA alpha = 0.35
    const rawX = clamp((1 - lm[8].x - 0.1) / 0.8, 0, 1);
    const rawY = clamp((lm[8].y - 0.1) / 0.8, 0, 1);
    if (!smoothFinger.init) {
      smoothFinger.x = rawX;
      smoothFinger.y = rawY;
      smoothFinger.init = true;
    } else {
      smoothFinger.x += (rawX - smoothFinger.x) * 0.35;
      smoothFinger.y += (rawY - smoothFinger.y) * 0.35;
    }

    const cx = smoothFinger.x * viewW;
    const cy = smoothFinger.y * viewH;
    aimClientX = cx;
    aimClientY = cy;
    const { ndcX, ndcY } = toNDC(cx, cy);

    let badge = 'Sẵn sàng';
    if (phase === 'IDLE_DRAW') {
      if (g.isPointDraw) {
        badge = g.isPinch ? 'CHỤM: VẼ RUNE' : 'TRỎ: VẼ RUNE';
        if (!handDrawing) {
          handDrawing = true;
          handStroke = [{ x: cx, y: cy }];
        } else {
          const prev = handStroke[handStroke.length - 1];
          const d = Math.hypot(cx - prev.x, cy - prev.y);
          if (d >= 4) {
            handStroke.push({ x: cx, y: cy });
            onDrawSoundTick?.(clamp(d / 32, 0, 1));
            spawnSparks(cx, cy, '#ffd24d', 2, 0.7);
          }
        }
        lastHandDrawAt = now;
      } else if (handDrawing && (g.isOpenPalm || now - lastHandDrawAt > 550)) {
        badge = 'XÒE TAY: CHỐT';
        const pts = handStroke.slice();
        handStroke = [];
        handDrawing = false;
        if (pathLength(pts) >= 45) {
          recognizePoints(pts, 'hand');
        }
      } else if (g.isOpenPalm) {
        badge = 'XÒE TAY';
      }
    } else if (phase === 'ARMED_AIM' || phase === 'HOLD_CASTING') {
      onAimMove?.(ndcX, ndcY, cx, cy, 'hand');
      const wantsHold = g.isPinch || g.isFist;
      if (wantsHold) {
        badge = g.isFist ? 'NẮM: TỤ/BẮN' : 'CHỤM: TỤ/BẮN';
        if (!handHolding) {
          handHolding = true;
          onHoldStart?.(ndcX, ndcY, 'hand');
        }
      } else {
        badge = 'DI CHUYỂN NGẮM';
        if (handHolding) {
          handHolding = false;
          onHoldEnd?.(ndcX, ndcY, 'hand');
        }
      }
    }

    renderWebcamOverlay(lm, badge);
  }

  // --- Canvas Rendering ---
  function drawSmoothStroke(pts, color, alpha = 1, width = 5) {
    if (!ctx || pts.length < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
    };

    // Outer arcane glow
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = color;
    ctx.lineWidth = width + 5;
    tracePath();
    ctx.stroke();

    // Inner bright core
    ctx.shadowBlur = 6;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, width * 0.48);
    tracePath();
    ctx.stroke();

    ctx.restore();
  }

  function drawAimReticle(elapsed) {
    if (!ctx) return;
    const phase = getInputPhase();
    if (phase !== 'ARMED_AIM' && phase !== 'HOLD_CASTING') return;

    const r = phase === 'HOLD_CASTING' ? 20 + Math.sin(elapsed * 12) * 3 : 24;
    ctx.save();
    ctx.translate(aimClientX, aimClientY);
    ctx.strokeStyle = aimActiveColor;
    ctx.shadowColor = aimActiveColor;
    ctx.shadowBlur = 12;

    ctx.save();
    ctx.rotate(elapsed * 1.4);
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-elapsed * 2.1);
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Crosshair ticks
    ctx.globalAlpha = 0.88;
    ctx.lineWidth = 1.5;
    const inner = r * 0.72;
    const outer = r * 1.26;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGuideAnim(dt) {
    if (!ctx || !guideAnim) return;
    guideAnim.elapsed += dt;
    const t = guideAnim.elapsed / guideAnim.duration;
    if (t >= 1) {
      guideAnim = null;
      return;
    }

    const fade = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 1;
    const pts = guideAnim.points;
    const headFrac = clamp(t / 0.78, 0, 1);
    const headIdx = Math.max(1, Math.floor(headFrac * (pts.length - 1)));

    ctx.save();
    ctx.globalAlpha = fade * 0.26;
    ctx.strokeStyle = guideAnim.color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.restore();

    // Active traced segment
    drawSmoothStroke(pts.slice(0, headIdx + 1), guideAnim.color, fade * 0.92, 5.5);

    // Start marker dot
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = guideAnim.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090b12';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1', pts[0].x, pts[0].y + 0.5);

    // Direction arrow at head
    const prev = pts[Math.max(0, headIdx - 2)];
    const head = pts[headIdx];
    const ang = Math.atan2(head.y - prev.y, head.x - prev.x);
    ctx.translate(head.x, head.y);
    ctx.rotate(ang);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function update(dt = 0.016, elapsed = 0) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (handEnabled) {
      processHandTracking(now);
    }

    if (!ctx) return;
    ctx.clearRect(0, 0, viewW, viewH);

    // Fading strokes
    for (let i = fadingStrokes.length - 1; i >= 0; i--) {
      const s = fadingStrokes[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        fadingStrokes.splice(i, 1);
        continue;
      }
      const p = s.life / s.maxLife;
      const alpha = (1 - p) * (1 - p);
      drawSmoothStroke(s.points, s.color, alpha, s.success ? 6 + p * 4 : 4);
    }

    // Active mouse/hand strokes
    if (currentStroke.length >= 2) {
      drawSmoothStroke(currentStroke, '#3ceeff', 0.96, 5.5);
    }
    if (handStroke.length >= 2) {
      drawSmoothStroke(handStroke, '#ffd24d', 0.96, 5.5);
    }

    // Sparks
    ctx.save();
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const a = 1 - sp.life / sp.maxLife;
      ctx.globalAlpha = a;
      ctx.fillStyle = sp.color;
      ctx.shadowColor = sp.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawGuideAnim(dt);
    drawAimReticle(elapsed);

    // Hand cursor indicator in IDLE_DRAW
    if (handEnabled && smoothFinger.init && getInputPhase() === 'IDLE_DRAW') {
      const hx = smoothFinger.x * viewW;
      const hy = smoothFinger.y * viewH;
      ctx.save();
      ctx.strokeStyle = handDrawing ? '#ffd24d' : '#a8ff44';
      ctx.lineWidth = 2;
      ctx.shadowColor = handDrawing ? '#ffd24d' : '#a8ff44';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(hx, hy, handDrawing ? 9 : 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function destroy() {
    disableHandTracking(true);
    if (canvasEl) {
      canvasEl.removeEventListener('contextmenu', onContextMenu);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('resize', resize);
    }
  }

  return {
    recognizePoints,
    flashTemplateGuide,
    enableHandTracking,
    disableHandTracking,
    isHandTrackingEnabled,
    getTemplatePoints,
    update,
    resize,
    destroy,
  };
}
