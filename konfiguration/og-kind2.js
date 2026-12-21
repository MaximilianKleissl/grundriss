window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperPartitionInnerX, y: upperKind2TopY, width: 4.6445, depth: 3.0569, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: 6.1848, y: 7.8989, width: 3.0806, depth: 0.5924, height: 2, color: HAUS_THEME.textiles.blue, type: "wardrobe" },
  { x: 8.2938, y: 8.673, width: 0.9005, depth: 1.9984, height: 0.5, color: HAUS_THEME.textiles.blue, type: "bed", rotation: 0 },
  { x: 5.1343, y: 9.6682, width: 0.3002, depth: 0.3002, height: 0.48, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, name: "Nachttisch" },
  { x: 6.951, y: 8.8073, width: 0.5529, depth: 0.5529, height: 0.5, color: HAUS_THEME.oak.surface, type: "coffeeTable", name: "Maltisch" },
  { x: 6.0427, y: 9.3207, width: 0.5924, depth: 0.5924, height: 0.45, color: HAUS_THEME.textiles.blue, type: "pouf", name: "Sitzpouf" },
  { x: 7.9384, y: 10.2291, width: 0.3002, depth: 0.3002, height: 1.6, color: HAUS_THEME.neutrals.linen, type: "floorLamp" },
  { x: 4.0916, y: 9.7946, width: 1.5798, depth: 0.4344, height: 0.75, color: HAUS_THEME.oak.surface, type: "desk", rotation: 90 },
  { x: 5.1896, y: 9.06, width: 0.3318, depth: 0.316, height: 0.85, color: HAUS_THEME.textiles.sage, type: "chair", rotation: 90 },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Kind 2", x: 6.951, y: 9.4787, sub: "4,65 × 3,06 m · 14,2 m²", rect: [upperPartitionInnerX, upperKind2TopY, upperInnerRightX, upperInnerBottomY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperInnerRightX, y: 8.0322, width: 0.3633, depth: upperTerraceWindowDepth, sill: 1.2, height: 0.5, fixed: true },
  { x: 6.6979, y: upperInnerBottomY, width: 1.1058, depth: 0.3633, sill: 0.9, height: 1.38, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "horizontal", fixed: upperKind2WallY + innerWallThickness / 2, start: 4.7235, width: 0.9005, hinge: "start", swing: 1 },
);
window.HAUS_KONFIGURATION.interiorViews.kind2 = { floor: "upper", x: 6.951, y: 9.4787, yaw: 225 };
