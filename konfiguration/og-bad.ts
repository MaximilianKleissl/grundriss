import { createConfigFragment } from './konfigurationsfragment';
import { innerWallThickness, tile, upperBadWallBottomY, upperBadWallTopY, upperBathroomDoorStart, upperBathroomRight, upperBathroomWidth, upperInnerLeftX, upperInnerTopY, upperKind1WallY, upperOuterLeftX, upperPartitionWallX } from './masse';
import { HAUS_THEME } from '../theme';
export function createOgBadConfig() {
  const config = createConfigFragment('upper');
  config.floors.upper.push(
  { x: upperInnerLeftX, y: upperInnerTopY, width: upperBathroomWidth, depth: 2, color: tile },
  { x: upperInnerLeftX, y: upperBadWallTopY, width: 2.96, depth: 0.16, color: tile },
  { x: upperInnerLeftX, y: upperBadWallBottomY, width: 2.96, depth: 2.07, color: tile },
);
config.furniture.upper.push(
  { name: "Shower (Bad OG)", x: upperInnerLeftX, y: upperKind1WallY - 1.2, width: 0.9, depth: 1.2, height: 0.05, color: HAUS_THEME.bath.water, type: "shower" },
  { name: "Bathtub (Bad OG)", x: upperInnerLeftX, y: upperInnerTopY, width: upperBathroomWidth, depth: 0.9, height: 0.55, color: HAUS_THEME.neutrals.white, type: "bathtub" },
  { name: "WC (Bad OG)", x: upperBathroomRight - 0.47, y: 1.59, width: 0.43, depth: 0.51, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet", rotation: 90 },
  { name: "Waschtisch (Bad OG)", x: 1.64, y: upperKind1WallY - 0.45, width: 1.11, depth: 0.45, height: 0.85, color: HAUS_THEME.neutrals.white, type: "vanity", rotation: 180 },
  { name: "Wasserhahn (Bad OG)", x: 2.19, y: upperKind1WallY - 0.22, width: 0.2, depth: 0.16, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet", rotation: 180 },
  { name: "Vorhang Bad OG", x: -0.265, y: 2.145, width: 1.44, depth: 0.17, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain", rotation: 90 },
  { name: "Hochschrank (Bad OG)", x: 2.74, y: upperKind1WallY - 0.4, width: 0.59, depth: 0.4, height: 2.5, color: HAUS_THEME.neutrals.white, type: "tallCabinet", rotation: 180 },
);
config.labels.upper.push(
  { text: "Bad", x: 1.24, y: 2.73, sub: "10,7 m²" },
);
config.windows.upper.push(
  { x: upperOuterLeftX, y: 1.51, width: 0.37, depth: 1.44, sill: 1.2, height: 0.5, fixed: false },
);
config.doors.upper.push(
  { axis: "vertical", fixed: upperPartitionWallX + innerWallThickness / 2, start: upperBathroomDoorStart, width: 0.91, hinge: "start", swing: -1 },
);
config.interiorViews.badOg = { floor: "upper", x: 1.48, y: 3.33, yaw: 0 };
  return config;
}
