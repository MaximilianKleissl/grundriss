import { createConfigFragment } from './konfigurationsfragment';
import { groundInnerTopY, groundStairEndX, groundStairLeftX, groundStairRightX, groundStairRunWidth, oakVinyl } from './masse';
export function createEgTreppeConfig() {
  const config = createConfigFragment('ground');
  config.floors.ground.push(
  { x: groundStairLeftX, y: 2.35, width: groundStairRunWidth, depth: 0.65, color: oakVinyl },
);
config.labels.ground.push(
  { text: "Treppe", x: (groundStairLeftX + groundStairEndX) / 2, y: 1.37, sub: "2,28 × 2,00 m · 4,6 m²" },
);
config.stairs = {
  steps: 6,
  height: 1.35,
  treadThickness: 0.12,
  axis: 'y',
  entry: 2.35,
  landing: 1.35,
  outer: groundInnerTopY,
  runA: { start: groundStairLeftX, width: groundStairRunWidth },
  runB: { start: groundStairRightX, width: groundStairEndX - groundStairRightX },
};
  return config;
}
