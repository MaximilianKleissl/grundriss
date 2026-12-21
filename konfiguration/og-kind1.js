window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperInnerLeftX, y: upperKind1TopY, width: 2.9621, depth: 4.9526, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: upperInnerLeftX, y: 5.9795, width: 2.8831, depth: 0.5766, height: 2, color: HAUS_THEME.textiles.sageDark, type: "wardrobe" },
  { x: 1.6746, y: 8.128, width: 1.1058, depth: 1.5798, height: 0.5, color: HAUS_THEME.textiles.sageDark, type: "bed", rotation: 270 },
  { x: 4.1074, y: 6.0427, width: 0.3002, depth: 0.3002, height: 1.55, color: HAUS_THEME.neutrals.linen, type: "floorLamp" },
  { x: upperInnerLeftX, y: 10.4818, width: 2.9621, depth: 0.4344, height: 0.75, color: HAUS_THEME.oak.surface, type: "desk" },
  { x: 3.3649, y: 10.0711, width: 0.3318, depth: 0.316, height: 0.85, color: HAUS_THEME.textiles.sage, type: "chair" },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Kind 1", x: 3.0016, y: 8.2938, sub: "2,97 × 4,96 m · 14,7 m²", rect: [upperInnerLeftX, upperKind1TopY, upperPartitionWallX, upperInnerBottomY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperOuterLeftX, y: upperTerraceWindowY, width: 0.3633, depth: upperTerraceWindowDepth, sill: 1.2, height: 0.5, fixed: true },
  { x: 2.8808, y: upperInnerBottomY, width: 1.1058, depth: 0.3633, sill: 0.9, height: 1.38, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperPartitionWallX + innerWallThickness / 2, start: 6.6588, width: 0.9005, hinge: "start", swing: -1 },
);
window.HAUS_KONFIGURATION.interiorViews.kind1 = { floor: "upper", x: 3.0016, y: 8.2938, yaw: 225 };
