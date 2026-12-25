import { createConfigFragment } from './konfigurationsfragment';
import { innerWallThickness, oakVinyl, upperAnkleideWallY, upperInnerRightX, upperInnerTopY, upperRoomStartX, upperStairRightX } from './masse';
import { HAUS_THEME } from '../theme';
export function createOgSchlafzimmerConfig() {
  const config = createConfigFragment('upper');
  config.floors.upper.push(
  { x: upperRoomStartX, y: upperInnerTopY, width: upperInnerRightX - upperRoomStartX, depth: 3.81, color: oakVinyl },
);
config.furniture.upper.push(
  { name: "Boxspringbett", x: 6.2, y: 1.27, width: 2, depth: 2, height: 0.5, color: HAUS_THEME.textiles.sage, type: "bed", rotation: 90, headboardHeight: 0.8, nightstands: true },
  { name: "Vorhang Schlafzimmer", x: 7.235, y: 2.185, width: 1.64, depth: 0.17, height: 2.35, color: HAUS_THEME.neutrals.linen, type: "curtain", rotation: 90 },
);
config.labels.upper.push(
  { text: "Schlafzimmer", x: (upperRoomStartX + upperInnerRightX) / 2, y: 1.94, sub: "3,05 × 3,80 m · 11,6 m²", rect: [upperRoomStartX, upperInnerTopY, upperInnerRightX, upperAnkleideWallY] },
);
config.windows.upper.push(
  { x: upperInnerRightX, y: 1.45, width: 0.36, depth: 1.64, sill: 1.2, height: 0.5, fixed: false },
);
config.doors.upper.push(
  { axis: "vertical", fixed: upperStairRightX + innerWallThickness / 2, start: 3.17, width: 0.89, hinge: "start", swing: 1 },
);
config.interiorViews.schlafzimmer = { floor: "upper", x: 5.35, y: 2.34, yaw: -90 };
  return config;
}
