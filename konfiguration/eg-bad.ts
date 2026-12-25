import { createConfigFragment } from './konfigurationsfragment';
import { groundBadWallY, groundBathroomRight, groundBathroomWidth, groundInnerLeftX, groundInnerTopY, groundOuterLeftX, tile } from './masse';
import { HAUS_THEME } from '../theme';
export function createEgBadConfig() {
  const config = createConfigFragment('ground');
  config.floors.ground.push(
  { x: groundInnerLeftX, y: groundInnerTopY, width: groundBathroomWidth, depth: 2.51, color: tile },
);
config.furniture.ground.push(
  { name: "Dusche (Bad EG)", x: groundInnerLeftX, y: groundInnerTopY, width: groundBathroomWidth, depth: 0.9, height: 0.05, color: HAUS_THEME.bath.water, type: "shower", entry: "west" },
  { name: "WC (Bad EG)", x: 1.87, y: 1.355, width: 0.5, depth: 0.7, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet", rotation: 90 },
  { name: "Waschtisch (Bad EG)", x: 1.9, y: 2.29, width: 0.7, depth: 0.44, height: 0.85, color: HAUS_THEME.neutrals.white, type: "vanity", rotation: 90 },
  { name: "Wasserhahn (Bad EG)", x: 2.235, y: 2.465, width: 0.11, depth: 0.09, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet", rotation: 90 },
{ name: "Vorhang Bad EG", x: 0, y: 2.17, width: 0.84, depth: 0.12, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain", rotation: 90 },  { name: "Spiegelschrank (Bad EG)", x: 2.025, y: 2.415, width: 0.7, depth: 0.19, baseHeight: 1.3, height: 1.95, color: HAUS_THEME.neutrals.white, type: "wallCabinet", rotation: 90 },
);
config.labels.ground.push(
  { text: "Bad", x: (groundInnerLeftX + groundBathroomRight) / 2, y: 1.67, sub: "2,11 × 2,50 m · 5,3 m²", rect: [groundInnerLeftX, groundInnerTopY, groundBathroomRight, groundBadWallY] },
);
config.windows.ground.push(
  { x: groundOuterLeftX, y: 1.81, width: 0.36, depth: 0.84, sill: 0.9, height: 1.38, fixed: false },
);
config.doors.ground.push(
  { axis: "horizontal", fixed: groundBadWallY, start: 0.51, width: 0.88, hinge: "start", swing: -1 },
);
config.interiorViews.badEg = { floor: "ground", x: 1.47, y: 1.67, yaw: 135 };
  return config;
}
