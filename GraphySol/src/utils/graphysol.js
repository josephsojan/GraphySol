// src/utils/lppSolver.js

const EPSILON = 1e-7;
const BOUND = 1e6; // Large artificial boundary to detect unbounded regions

function getIntersection(l1, l2) {
  const det = l1.a * l2.b - l2.a * l1.b;
  if (Math.abs(det) < EPSILON) return null;

  const x = (l1.rhs * l2.b - l2.rhs * l1.b) / det;
  const y = (l1.a * l2.rhs - l2.a * l1.rhs) / det;
  return { x, y };
}

function isFeasible(pt, constraints) {
  if (pt.x < -EPSILON || pt.y < -EPSILON) return false;
  if (pt.x > BOUND + EPSILON || pt.y > BOUND + EPSILON) return false;

  for (const c of constraints) {
    const val = c.a * pt.x + c.b * pt.y;
    if (c.sign === '<=' && val > c.rhs + EPSILON) return false;
    if (c.sign === '>=' && val < c.rhs - EPSILON) return false;
    if (c.sign === '=' && Math.abs(val - c.rhs) > EPSILON) return false;
  }
  return true;
}

export function solveLPP(goal, c1, c2, constraints) {
  // 1. Intercepts for Step 1 explanation
  const lineSteps = constraints.map((c, idx) => {
    const xInt = Math.abs(c.a) > EPSILON ? +(c.rhs / c.a).toFixed(2) : null;
    const yInt = Math.abs(c.b) > EPSILON ? +(c.rhs / c.b).toFixed(2) : null;
    return {
      id: idx + 1,
      equation: `${c.a}x_1 + ${c.b}x_2 = ${c.rhs}`,
      xIntercept: xInt !== null ? `(${xInt}, 0)` : 'None (Parallel to x₁)',
      yIntercept: yInt !== null ? `(0, ${yInt})` : 'None (Parallel to x₂)'
    };
  });

  // 2. Include axes (x1 >= 0, x2 >= 0) AND artificial upper bounds (x1 <= BOUND, x2 <= BOUND)
  const allLines = [
    ...constraints,
    { a: 1, b: 0, sign: '>=', rhs: 0 },
    { a: 0, b: 1, sign: '>=', rhs: 0 },
    { a: 1, b: 0, sign: '<=', rhs: BOUND },
    { a: 0, b: 1, sign: '<=', rhs: BOUND }
  ];

  // 3. Find all valid corner points
  const validPoints = [];
  for (let i = 0; i < allLines.length; i++) {
    for (let j = i + 1; j < allLines.length; j++) {
      const pt = getIntersection(allLines[i], allLines[j]);
      if (pt && isFeasible(pt, constraints)) {
        const cleanX = Math.abs(pt.x) < EPSILON ? 0 : +pt.x.toFixed(4);
        const cleanY = Math.abs(pt.y) < EPSILON ? 0 : +pt.y.toFixed(4);

        const exists = validPoints.some(
          (p) => Math.abs(p.x - cleanX) < 1e-4 && Math.abs(p.y - cleanY) < 1e-4
        );
        if (!exists) {
          validPoints.push({
            x: cleanX,
            y: cleanY,
            isBoundary: cleanX >= BOUND - 1 || cleanY >= BOUND - 1
          });
        }
      }
    }
  }

  if (validPoints.length === 0) {
    return { status: 'INFEASIBLE', lineSteps, cornerPoints: [], optimal: null, plotPoints: [] };
  }

  // 4. Separate real corner points from artificial boundary points
  const realCorners = validPoints.filter((p) => !p.isBoundary);
  const isRegionOpen = validPoints.some((p) => p.isBoundary);

  // Check if objective improves infinitely along the open boundary
  let bestAll = validPoints[0];
  for (const pt of validPoints) {
    const z = c1 * pt.x + c2 * pt.y;
    const bestZ = c1 * bestAll.x + c2 * bestAll.y;
    if (goal === 'MAX' && z > bestZ + 1e-3) bestAll = pt;
    if (goal === 'MIN' && z < bestZ - 1e-3) bestAll = pt;
  }

  if (bestAll.isBoundary) {
    return {
      status: 'UNBOUNDED',
      lineSteps,
      cornerPoints: realCorners.map((pt, idx) => ({
        name: String.fromCharCode(65 + idx),
        x: pt.x,
        y: pt.y,
        z: +(c1 * pt.x + c2 * pt.y).toFixed(4)
      })),
      optimal: null,
      isRegionOpen
    };
  }

  // 5. Sort real corner points counter-clockwise for clean polygon rendering
  const cx = realCorners.reduce((s, p) => s + p.x, 0) / realCorners.length;
  const cy = realCorners.reduce((s, p) => s + p.y, 0) / realCorners.length;
  realCorners.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));

  const evaluatedPoints = realCorners.map((pt, idx) => ({
    name: String.fromCharCode(65 + idx),
    x: pt.x,
    y: pt.y,
    z: +(c1 * pt.x + c2 * pt.y).toFixed(4)
  }));

  let optimal = evaluatedPoints[0];
  for (const pt of evaluatedPoints) {
    if (goal === 'MAX' && pt.z > optimal.z) optimal = pt;
    if (goal === 'MIN' && pt.z < optimal.z) optimal = pt;
  }

  return {
    status: 'OPTIMAL',
    lineSteps,
    cornerPoints: evaluatedPoints,
    optimal,
    isRegionOpen
  };
}