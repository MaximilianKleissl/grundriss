import { createConfigFragment } from './konfigurationsfragment';
import { oakVinyl, upperBadWallTopY, upperKind2WallY, upperOuterTopY, upperPartitionInnerX, upperStairRightX } from './masse';
import { HAUS_THEME } from '../theme';
export function createOgFlurConfig() {
  const config = createConfigFragment('upper');
  config.floors.upper.push(
  { x: upperPartitionInnerX, y: upperBadWallTopY, width: upperStairRightX - upperPartitionInnerX, depth: 4.12, color: oakVinyl },
);
config.furniture.upper.push(
  { name: "Vorhang Flur OG", x: 3.61, y: 0.36, width: 1.15, depth: 0.17, height: 2.55, color: HAUS_THEME.neutrals.white, type: "curtain" },
);
config.labels.upper.push(
  { text: "Flur", x: (upperPartitionInnerX + upperStairRightX) / 2, y: 3.52, sub: "1,43 × 4,13 m · 5,9 m²", rect: [upperPartitionInnerX, upperBadWallTopY, upperStairRightX, upperKind2WallY] },
);
config.windows.upper.push(
  { x: 3.61, y: upperOuterTopY, width: 1.15, depth: 0.36, sill: 0.3, height: 2.2, fixed: true },
);
config.interiorViews.flurOg = { floor: "upper", x: 4.2, y: 5.66, yaw: 0 };
  return config;
}
