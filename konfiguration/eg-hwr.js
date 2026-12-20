window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundStairLeftX, y: 158, width: groundStairEndX - groundStairLeftX, depth: 260, color: oakVinyl },
  { x: groundStairEndX, y: 158, width: 1088 - groundStairEndX, depth: 327, color: oakVinyl },
  { x: groundStairRightX, y: 418, width: groundStairRunWidth, depth: 67, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: groundStairRightX + 5.5 * kitchenUnit60, y: 495 + 78, width: hwrPassageWidth, depth: 5, height: 2.25, color: HAUS_THEME.oak.surface, type: "hiddenDoor" },
  { x: groundStairRightX + 5.5 * kitchenUnit60, y: 495, width: 5, depth: 80, height: 2.25, color: HAUS_THEME.oak.surface, type: "hiddenDoor" },
  { x: hwrPassageStart, y: 505, width: hwrPassageWidth, depth: 62, baseHeight: 2.25, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "Hochschrank über HWR-Tür" },
  { x: 900, y: 160, width: 78, depth: 78, height: 0.85, color: HAUS_THEME.neutrals.white, type: "washer", name: "Waschmaschine" },
  { x: 982, y: 160, width: 78, depth: 78, height: 0.85, color: HAUS_THEME.neutrals.white, type: "washer", name: "Trockner" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "HWR", x: 870, y: 330, sub: "8,8 m²" },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: groundStairDividerX + groundInnerWallThickness / 2, start: 597, width: 115, hinge: "start", swing: 1 },
  { axis: "horizontal", fixed: 485, start: hwrPassageStart, width: hwrPassageWidth, hinge: "end", swing: -1 },
  { axis: "horizontal", fixed: 112 + groundOuterWallThickness / 2, start: siteFeatures.garage.accessDoorStart, width: siteFeatures.garage.accessDoorWidth, height: siteFeatures.garage.accessDoorHeight, hinge: "start", swing: -1, garageAccess: true },
);
window.HAUS_KONFIGURATION.interiorViews.hwr = { floor: "ground", x: 870, y: 330, yaw: 180 };
