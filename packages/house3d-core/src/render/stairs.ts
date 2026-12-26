import { stairGroup } from '../scene';
import { surfaceMaterial } from '../materials';
import { HAUS_THEME } from '../theme';
import { config } from '../runtime';
import { box } from './primitives';
import type { Material } from 'three';
// Staircase: treads and risers between ground and upper floor.
// config.stairs describes a switchback stair along `axis` ('x' or 'y'):
// two runs side by side in the cross direction, a landing at the `outer`
// end and the entry at the `entry` end.
export function renderStairs() {
  const stairMaterial = surfaceMaterial('wood', HAUS_THEME.oak.surface, .78, 0, { repeat: [2, 2], bumpScale: .004 });
  const riserMaterial = surfaceMaterial('plaster', HAUS_THEME.walls.interior, .92, 0, { bumpScale: .003 });
  const s = config.stairs;
  const count = s.steps;
  const treadThickness = s.treadThickness;
  const riserDepth = 0.023;
  const dy = (s.entry - s.landing) / count;
  const horizontal = s.axis === 'x';
  // boxUV(v0, u0, v1, u1): u runs along the stair, v across it.
  const boxUV = (v0: number, u0: number, v1: number, u1: number, bottom: number, top: number, meshMaterial: Material): void => {
    const [x0, y0] = horizontal ? [u0, v0] : [v0, u0];
    const [x1, y1] = horizontal ? [u1, v1] : [v1, u1];
    box(stairGroup, x0, y0, x1, y1, bottom, top, meshMaterial);
  };
  const runEnd = (run: { start: number; width: number }): number => run.start + run.width;
  const crossMin = Math.min(s.runA.start, s.runB.start);
  const crossMax = Math.max(runEnd(s.runA), runEnd(s.runB));

  for (let i = 0; i < count; i++) {
    const top = s.entry - dy * (i + 1);
    const treadHeight = s.height * (i + 1) / count;
    const previousHeight = s.height * i / count;
    boxUV(s.runA.start, top, runEnd(s.runA), top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    boxUV(s.runA.start, top + dy - riserDepth, runEnd(s.runA), top + dy,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
  boxUV(crossMin, s.outer, crossMax, s.landing, s.height - treadThickness, s.height, stairMaterial);
  for (let i = 0; i < count; i++) {
    const top = s.landing + dy * i;
    const treadHeight = s.height + s.height * (i + 1) / count;
    const previousHeight = s.height + s.height * i / count;
    boxUV(s.runB.start, top, runEnd(s.runB), top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    boxUV(s.runB.start, top, runEnd(s.runB), top + riserDepth,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
}
