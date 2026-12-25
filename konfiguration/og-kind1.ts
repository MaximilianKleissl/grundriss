import { createConfigFragment } from './konfigurationsfragment';
import { innerWallThickness, oakVinyl, upperInnerBottomY, upperInnerLeftX, upperKind1TopY, upperOuterLeftX, upperPartitionWallX, upperTerraceWindowDepth, upperTerraceWindowY } from './masse';
import { HAUS_THEME } from '../theme';
export function createOgKind1Config() {
  const config = createConfigFragment('upper');
  config.floors.upper.push(
  { x: upperInnerLeftX, y: upperKind1TopY, width: 2.96, depth: 4.95, color: oakVinyl },
);
config.furniture.upper.push(
  { name: "Kleiderschrank (Kind 1)", x: upperInnerLeftX, y: 4.76, width: 2.88, depth: 0.58, height: 2, color: HAUS_THEME.textiles.sageDark, type: "wardrobe" },
  { name: "Bett (Kind 1)", x: 0.55, y: 6.91, width: 1.11, depth: 1.58, height: 0.5, color: HAUS_THEME.textiles.sageDark, type: "bed", rotation: 270 },
  { name: "Stehlampe (Kind 1)", x: 2.98, y: 4.83, width: 0.3, depth: 0.3, height: 1.55, color: HAUS_THEME.neutrals.linen, type: "floorLamp" },
  { name: "Schreibtisch (Kind 1)", x: upperInnerLeftX, y: 9.27, width: 2.96, depth: 0.43, height: 0.75, color: HAUS_THEME.oak.surface, type: "desk" },
  { name: "Stuhl (Kind 1)", x: 2.24, y: 8.85, width: 0.33, depth: 0.32, height: 0.85, color: HAUS_THEME.textiles.sage, type: "chair" },
  { name: "Vorhang Kind 1 links", x: -0.55, y: 7.62, width: 1.99, depth: 0.17, height: 2.35, color: HAUS_THEME.textiles.sage, type: "curtain", rotation: 90 },
  { name: "Vorhang Kind 1 unten", x: 1.75, y: 9.53, width: 1.11, depth: 0.17, height: 2.35, color: HAUS_THEME.textiles.sage, type: "curtain" },
);
config.labels.upper.push(
  { text: "Kind 1", x: 1.87, y: 7.08, sub: "2,97 × 4,96 m · 14,7 m²", rect: [upperInnerLeftX, upperKind1TopY, upperPartitionWallX, upperInnerBottomY] },
);
config.windows.upper.push(
  { x: upperOuterLeftX, y: upperTerraceWindowY, width: 0.36, depth: upperTerraceWindowDepth, sill: 1.2, height: 0.5, fixed: true },
  { x: 1.75, y: upperInnerBottomY, width: 1.11, depth: 0.36, sill: 0.9, height: 1.38, fixed: false },
);
config.doors.upper.push(
  { axis: "vertical", fixed: upperPartitionWallX + innerWallThickness / 2, start: 5.44, width: 0.9, hinge: "start", swing: -1 },
);
config.interiorViews.kind1 = { floor: "upper", x: 1.87, y: 7.08, yaw: 225 };
  return config;
}
