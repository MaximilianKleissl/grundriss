import { createConfigFragment } from './konfigurationsfragment';
import { innerWallThickness, oakVinyl, upperAnkleideTopY, upperDressingDoorStart, upperDressingDoorWidth, upperInnerRightX, upperKind2WallY, upperRoomStartX, upperStairRightX } from './masse';
import { HAUS_THEME } from '../theme';
export function createOgAnkleideConfig() {
  const config = createConfigFragment('upper');
  config.floors.upper.push(
  { x: upperRoomStartX, y: upperAnkleideTopY, width: upperInnerRightX - upperRoomStartX, depth: 2.16, color: oakVinyl },
);
config.furniture.upper.push(
  { name: "Kleiderschrank (Ankleide) 1", x: upperRoomStartX + 0.02, y: 4.31, width: 2.99, depth: 0.47, height: 2, color: HAUS_THEME.oak.surface, type: "wardrobe" },
  { name: "Kleiderschrank (Ankleide) 2", x: upperRoomStartX + 0.02, y: 6.05, width: 2.99, depth: 0.47, height: 2, color: HAUS_THEME.oak.surface, type: "wardrobe", rotation: 180 },
  { name: "Vorhang Ankleide", x: 7.63, y: 5.32, width: 0.85, depth: 0.17, height: 2.35, color: HAUS_THEME.neutrals.linen, type: "curtain", rotation: 90 },
);
config.labels.upper.push(
  { text: "Ankleide", x: (upperRoomStartX + upperInnerRightX) / 2, y: 5.34, sub: "3,05 × 2,16 m · 6,6 m²", rect: [upperRoomStartX, upperAnkleideTopY, upperInnerRightX, upperKind2WallY] },
);
config.windows.upper.push(
  { x: upperInnerRightX, y: 4.98, width: 0.36, depth: 0.85, sill: 1.2, height: 0.5, fixed: false },
);
config.doors.upper.push(
  { axis: "vertical", fixed: upperStairRightX + innerWallThickness / 2, start: upperDressingDoorStart, width: upperDressingDoorWidth, hinge: "start", swing: 1 },
);
config.interiorViews.ankleide = { floor: "upper", x: 6.53, y: 5.34, yaw: 180 };
  return config;
}
