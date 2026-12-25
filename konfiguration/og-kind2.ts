import { createConfigFragment } from './konfigurationsfragment';
import { innerWallThickness, oakVinyl, upperInnerBottomY, upperInnerRightX, upperKind2TopY, upperKind2WallY, upperPartitionInnerX, upperTerraceWindowDepth } from './masse';
import { HAUS_THEME } from '../theme';
export function createOgKind2Config() {
  const config = createConfigFragment('upper');
  config.floors.upper.push(
  { x: upperPartitionInnerX, y: upperKind2TopY, width: 4.64, depth: 3.06, color: oakVinyl },
);
config.furniture.upper.push(
  { name: "Kleiderschrank (Kind 2)", x: 5.06, y: 6.68, width: 3.08, depth: 0.59, height: 2, color: HAUS_THEME.textiles.blue, type: "wardrobe" },
  { name: "Bett (Kind 2)", x: 7.16, y: 7.46, width: 0.9, depth: 2, height: 0.5, color: HAUS_THEME.textiles.blue, type: "bed", rotation: 0 },
  { name: "Nachttisch", x: 4, y: 8.45, width: 0.3, depth: 0.3, height: 0.48, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180 },
  { name: "Maltisch", x: 5.82, y: 7.59, width: 0.55, depth: 0.55, height: 0.5, color: HAUS_THEME.oak.surface, type: "coffeeTable" },
  { name: "Sitzpouf", x: 4.91, y: 8.1, width: 0.59, depth: 0.59, height: 0.45, color: HAUS_THEME.textiles.blue, type: "pouf" },
  { name: "Stehlampe (Kind 2)", x: 6.81, y: 9.01, width: 0.3, depth: 0.3, height: 1.6, color: HAUS_THEME.neutrals.linen, type: "floorLamp" },
  { name: "Schreibtisch (Kind 2)", x: 2.96, y: 8.58, width: 1.58, depth: 0.43, height: 0.75, color: HAUS_THEME.oak.surface, type: "desk", rotation: 90 },
  { name: "Stuhl (Kind 2)", x: 4.06, y: 7.84, width: 0.33, depth: 0.32, height: 0.85, color: HAUS_THEME.textiles.sage, type: "chair", rotation: 90 },
  { name: "Vorhang Kind 2 unten", x: 5.57, y: 9.53, width: 1.11, depth: 0.17, height: 2.35, color: HAUS_THEME.textiles.blue, type: "curtain" },
);
config.labels.upper.push(
  { text: "Kind 2", x: 5.82, y: 8.26, sub: "4,65 × 3,06 m · 14,2 m²", rect: [upperPartitionInnerX, upperKind2TopY, upperInnerRightX, upperInnerBottomY] },
);
config.windows.upper.push(
  { x: upperInnerRightX, y: 6.82, width: 0.36, depth: upperTerraceWindowDepth, sill: 1.2, height: 0.5, fixed: true },
  { x: 5.57, y: upperInnerBottomY, width: 1.11, depth: 0.36, sill: 0.9, height: 1.38, fixed: false },
);
config.doors.upper.push(
  { axis: "horizontal", fixed: upperKind2WallY + innerWallThickness / 2, start: 3.59, width: 0.9, hinge: "start", swing: 1 },
);
config.interiorViews.kind2 = { floor: "upper", x: 5.82, y: 8.26, yaw: 225 };
  return config;
}
