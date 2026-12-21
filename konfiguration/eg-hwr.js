window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundStairLeftX, y: groundInnerTopY, width: groundStairEndX - groundStairLeftX, depth: 1.9969, color: oakVinyl },
  { x: groundStairEndX, y: groundInnerTopY, width: groundInnerRightX - groundStairEndX, depth: 2.5115, color: oakVinyl },
  { x: groundStairRightX, y: 3.2104, width: groundStairRunWidth, depth: 0.5146, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: groundStairRightX + 5.5 * kitchenUnit60, y: 3.8018 + 0.5991, width: hwrPassageWidth, depth: 0.0384, height: 2.25, color: HAUS_THEME.oak.surface, type: "hiddenDoor" },
  { x: groundStairRightX + 5.5 * kitchenUnit60, y: 3.8018, width: 0.0384, depth: 0.6144, height: 2.25, color: HAUS_THEME.oak.surface, type: "hiddenDoor" },
  { x: hwrPassageStart, y: 3.8786, width: hwrPassageWidth, depth: 0.4762, baseHeight: 2.25, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "Hochschrank über HWR-Tür" },
  { x: 6.9124, y: 1.2289, width: 0.5991, depth: 0.5991, height: 0.85, color: HAUS_THEME.neutrals.white, type: "washer", name: "Waschmaschine" },
  { x: 7.5422, y: 1.2289, width: 0.5991, depth: 0.5991, height: 0.85, color: HAUS_THEME.neutrals.white, type: "washer", name: "Trockner" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "HWR", x: 6.682, y: 2.5346, sub: "8,8 m²" },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: groundStairDividerX + innerWallThickness / 2, start: 4.5853, width: 0.8833, hinge: "start", swing: 1 },
  { axis: "horizontal", fixed: groundBadWallY, start: hwrPassageStart, width: hwrPassageWidth, hinge: "end", swing: -1 },

);
window.HAUS_KONFIGURATION.interiorViews.hwr = { floor: "ground", x: 6.682, y: 2.5346, yaw: 180 };
