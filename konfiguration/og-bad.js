window.HAUS_KONFIGURATION.floors.upper.push(
  { x: 190, y: 200, width: upperBathroomWidth, depth: 253, color: tile },
  { x: 190, y: 453, width: 375, depth: 20, color: tile },
  { x: 190, y: 473, width: 375, depth: 262, color: tile },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: 190, y: 735 - 1.2 * upperScale, width: 0.9 * upperScale, depth: 1.2 * upperScale, height: 0.05, color: HAUS_THEME.bath.water, type: "shower", name: "Shower" },
  { x: 190, y: 200, width: upperBathroomWidth, depth: 0.9 * upperScale, height: 0.55, color: HAUS_THEME.neutrals.white, type: "bathtub", name: "Bathtub" },
  { x: upperBathroomRight - 60, y: 355, width: 55, depth: 65, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet", rotation: 90 },
  { x: 350, y: 735 - 57, width: 140, depth: 57, height: 0.85, color: HAUS_THEME.neutrals.white, type: "vanity", rotation: 180 },
  { x: 420, y: 735 - 28, width: 25, depth: 20, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet", rotation: 180 },
  { x: 490, y: 735 - 51, width: 75, depth: 51, height: 2.5, color: HAUS_THEME.neutrals.white, type: "tallCabinet", rotation: 180 },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Bad", x: 300, y: 500, sub: "10,7 m²" },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: 143, y: 345.47, width: 47, depth: 182, sill: 1.2, height: 0.5, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: 565 + innerWallThickness / 2, start: upperBathroomDoorStart, width: 115, hinge: "start", swing: -1 },
);
window.HAUS_KONFIGURATION.interiorViews.badOg = { floor: "upper", x: 330, y: 575, yaw: 0 };
