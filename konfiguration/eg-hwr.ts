import { createConfigFragment } from './konfigurationsfragment';
import { groundBadWallY, groundInnerRightX, groundInnerTopY, groundStairDividerX, groundStairEndX, groundStairLeftX, groundStairRightX, groundStairRunWidth, hwrPassageStart, hwrPassageWidth, innerWallThickness, kitchenUnit60, oakVinyl } from './masse';
import { HAUS_THEME } from '../theme';
export function createEgHwrConfig() {
  const config = createConfigFragment('ground');
  config.floors.ground.push(
  { x: groundStairLeftX, y: groundInnerTopY, width: groundStairEndX - groundStairLeftX, depth: 2, color: oakVinyl },
  { x: groundStairEndX, y: groundInnerTopY, width: groundInnerRightX - groundStairEndX, depth: 2.51, color: oakVinyl },
  { x: groundStairRightX, y: 2.35, width: groundStairRunWidth, depth: 0.51, color: oakVinyl },
);
config.furniture.ground.push(
  { name: "Versteckte Tür (HWR) waagerecht", x: groundStairRightX + 5.5 * kitchenUnit60, y: 2.94 + 0.6, width: hwrPassageWidth, depth: 0.04, height: 2.25, color: HAUS_THEME.oak.surface, type: "hiddenDoor" },
  { name: "Versteckte Tür (HWR) senkrecht", x: groundStairRightX + 5.5 * kitchenUnit60, y: 2.94, width: 0.04, depth: 0.61, height: 2.25, color: HAUS_THEME.oak.surface, type: "hiddenDoor" },
  { name: "Hochschrank über HWR-Tür", x: hwrPassageStart, y: 3.02, width: hwrPassageWidth, depth: 0.48, baseHeight: 2.25, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet" },
  { name: "Waschmaschine", x: 6.7, y: 0.37, width: 0.6, depth: 0.6, height: 0.85, color: HAUS_THEME.neutrals.white, type: "washer" },
  { name: "Trockner", x: 7.33, y: 0.37, width: 0.6, depth: 0.6, height: 0.85, color: HAUS_THEME.neutrals.white, type: "washer" },
);
config.labels.ground.push(
  { text: "HWR", x: 6.47, y: 1.67, sub: "8,8 m²" },
);
config.doors.ground.push(
  { axis: "vertical", fixed: groundStairDividerX + innerWallThickness / 2, start: 3.73, width: 0.88, hinge: "start", swing: 1, glazed: true },
  { axis: "horizontal", fixed: groundBadWallY, start: hwrPassageStart, width: hwrPassageWidth, hinge: "end", swing: -1 },

);
config.interiorViews.hwr = { floor: "ground", x: 6.47, y: 1.67, yaw: 180 };
  return config;
}
