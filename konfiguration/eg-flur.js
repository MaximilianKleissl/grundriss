window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundInnerLeftX, y: groundHallTopY, width: groundStairDividerX - groundInnerLeftX, depth: 2.4347, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: hallwayWardrobeX, y: hallwayWardrobeY, width: hallwayWardrobeLeftWidth, depth: hallwayWardrobeDepth, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", rotation: 180, name: "Garderobe links" },
  { x: hallwayWardrobeNicheX, y: hallwayWardrobeY, width: hallwayWardrobeNicheWidth, depth: hallwayWardrobeDepth, height: 2.5, color: HAUS_THEME.oak.surface, type: "hallNiche", name: "Garderobe mit Sitznische" },
  { x: hallwayWardrobeNicheX, y: hallwayWardrobeY, width: hallwayWardrobeUpperWidth, depth: hallwayWardrobeDepth, baseHeight: 2.16, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "Hochschrank über Sitznische links" },
  { x: hallwayWardrobeNicheX + hallwayWardrobeUpperWidth + hallwayWardrobeUpperGap, y: hallwayWardrobeY, width: hallwayWardrobeUpperWidth, depth: hallwayWardrobeDepth, baseHeight: 2.16, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "Hochschrank über Sitznische rechts" },
  { x: hallwayWardrobeRightX, y: hallwayWardrobeY, width: hallwayWardrobeRightWidth, depth: hallwayWardrobeDepth, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", rotation: 180, name: "Garderobe rechts" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Flur", x: 2.1505, y: 5.0691, sub: "8,5 m²" },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: groundOuterLeftX + outerWallThickness, start: entranceDoorStart, width: entranceDoorWidth, leafWidth: entranceDoorLeafWidth, sideGlassPanel: true, hinge: "start", swing: 1, entrance: true },
);
window.HAUS_KONFIGURATION.interiorViews.flurEg = { floor: "ground", x: 2.1505, y: 4.9923, yaw: 225 };
