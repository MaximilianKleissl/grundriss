window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperInnerLeftX, y: upperInnerTopY, width: upperBathroomWidth, depth: 1.9984, color: tile },
  { x: upperInnerLeftX, y: upperBadWallTopY, width: 2.9621, depth: 0.158, color: tile },
  { x: upperInnerLeftX, y: upperBadWallBottomY, width: 2.9621, depth: 2.0695, color: tile },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: upperInnerLeftX, y: upperKind1WallY - 1.2, width: 0.9, depth: 1.2, height: 0.05, color: HAUS_THEME.bath.water, type: "shower", name: "Shower" },
  { x: upperInnerLeftX, y: upperInnerTopY, width: upperBathroomWidth, depth: 0.9, height: 0.55, color: HAUS_THEME.neutrals.white, type: "bathtub", name: "Bathtub" },
  { x: upperBathroomRight - 0.4739, y: 2.8041, width: 0.4344, depth: 0.5134, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet", rotation: 90 },
  { x: 2.7646, y: upperKind1WallY - 0.4502, width: 1.1058, depth: 0.4502, height: 0.85, color: HAUS_THEME.neutrals.white, type: "vanity", rotation: 180 },
  { x: 3.3175, y: upperKind1WallY - 0.2212, width: 0.1975, depth: 0.158, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet", rotation: 180 },
  { x: 3.8705, y: upperKind1WallY - 0.4028, width: 0.5924, depth: 0.4028, height: 2.5, color: HAUS_THEME.neutrals.white, type: "tallCabinet", rotation: 180 },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Bad", x: 2.3697, y: 3.9494, sub: "10,7 m²" },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperOuterLeftX, y: 2.7288, width: 0.3712, depth: 1.4376, sill: 1.2, height: 0.5, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperPartitionWallX + innerWallThickness / 2, start: upperBathroomDoorStart, width: 0.9084, hinge: "start", swing: -1 },
);
window.HAUS_KONFIGURATION.interiorViews.badOg = { floor: "upper", x: 2.6066, y: 4.5419, yaw: 0 };
