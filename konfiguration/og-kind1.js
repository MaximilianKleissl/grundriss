window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperInnerLeftX, y: upperKind1TopY, width: 375, depth: 627, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: upperInnerLeftX, y: 757, width: 365, depth: 73, height: 2, color: HAUS_THEME.textiles.sageDark, type: "wardrobe" },
  { x: 212, y: 1029, width: 140, depth: 200, height: 0.5, color: HAUS_THEME.textiles.sageDark, type: "bed", rotation: 270 },
  { x: 520, y: 765, width: 38, depth: 38, height: 1.55, color: HAUS_THEME.neutrals.linen, type: "floorLamp" },
  { x: upperInnerLeftX, y: 1327, width: 375, depth: 55, height: 0.75, color: HAUS_THEME.oak.surface, type: "desk" },
  { x: 426, y: 1275, width: 42, depth: 40, height: 0.85, color: HAUS_THEME.textiles.sage, type: "chair" },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Kind 1", x: 380, y: 1050, sub: "2,97 × 4,96 m · 14,7 m²", rect: [upperInnerLeftX, upperKind1TopY, upperPartitionWallX, upperInnerBottomY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperOuterLeftX, y: terraceDiningDoorStart, width: 46, depth: terraceDiningOpeningWidth, sill: 1.2, height: 0.5, fixed: true },
  { x: 364.71, y: upperInnerBottomY, width: 140, depth: 46, sill: 0.9, height: 1.38, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperPartitionWallX + innerWallThickness / 2, start: 843, width: 114, hinge: "start", swing: -1 },
);
window.HAUS_KONFIGURATION.interiorViews.kind1 = { floor: "upper", x: 380, y: 1050, yaw: 225 };
