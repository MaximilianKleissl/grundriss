import { entranceDoorLeafWidth, entranceDoorStart, entranceDoorWidth, groundHallTopY, groundInnerLeftX, groundOuterLeftX, groundStairDividerX, hallwayWardrobeDepth, hallwayWardrobeLeftWidth, hallwayWardrobeNicheWidth, hallwayWardrobeNicheX, hallwayWardrobeRightWidth, hallwayWardrobeRightX, hallwayWardrobeUpperGap, hallwayWardrobeUpperWidth, hallwayWardrobeX, hallwayWardrobeY, oakVinyl, outerWallThickness } from './masse';
import { HAUS_THEME } from '../theme';
export function createEgFlurConfig() {
  const config: any = {
    floors: { ground: [] },
    furniture: { ground: [] },
    labels: { ground: [] },
    doors: { ground: [] },
    interiorViews: {},
  };
  config.floors.ground.push(
    { x: groundInnerLeftX, y: groundHallTopY, width: groundStairDividerX - groundInnerLeftX, depth: 2.43, color: oakVinyl },
  );
  config.furniture.ground.push(
    { name: "Garderobe links", x: hallwayWardrobeX, y: hallwayWardrobeY, width: hallwayWardrobeLeftWidth, depth: hallwayWardrobeDepth, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", rotation: 180 },
    { name: "Garderobe mit Sitznische", x: hallwayWardrobeNicheX, y: hallwayWardrobeY, width: hallwayWardrobeNicheWidth, depth: hallwayWardrobeDepth, height: 2.5, color: HAUS_THEME.oak.surface, type: "hallNiche" },
    { name: "Hochschrank über Sitznische links", x: hallwayWardrobeNicheX, y: hallwayWardrobeY, width: hallwayWardrobeUpperWidth, depth: hallwayWardrobeDepth, baseHeight: 2.16, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet" },
    { name: "Hochschrank über Sitznische rechts", x: hallwayWardrobeNicheX + hallwayWardrobeUpperWidth + hallwayWardrobeUpperGap, y: hallwayWardrobeY, width: hallwayWardrobeUpperWidth, depth: hallwayWardrobeDepth, baseHeight: 2.16, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet" },
    { name: "Garderobe rechts", x: hallwayWardrobeRightX, y: hallwayWardrobeY, width: hallwayWardrobeRightWidth, depth: hallwayWardrobeDepth, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", rotation: 180 },
  );
  config.labels.ground.push(
    { text: "Flur", x: 1.94, y: 4.21, sub: "8,5 m²" },
  );
  config.doors.ground.push(
    { axis: "vertical", fixed: groundOuterLeftX + outerWallThickness, start: entranceDoorStart, width: entranceDoorWidth, leafWidth: entranceDoorLeafWidth, sideGlassPanel: true, hinge: "start", swing: 1, entrance: true },
  );
  config.interiorViews.flurEg = { floor: "ground", x: 1.94, y: 4.13, yaw: 225 };
  return config;
}
