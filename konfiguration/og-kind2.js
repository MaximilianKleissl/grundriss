window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperPartitionInnerX, y: upperKind2TopY, width: 588, depth: 387, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: 783, y: 1000, width: 390, depth: 75, height: 2, color: HAUS_THEME.textiles.blue, type: "wardrobe" },
  { x: 1050, y: 1098, width: 114, depth: 253, height: 0.5, color: HAUS_THEME.textiles.blue, type: "bed", rotation: 0 },
  { x: 650, y: 1224, width: 38, depth: 38, height: 0.48, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, name: "Nachttisch" },
  { x: 880, y: 1115, width: 70, depth: 70, height: 0.5, color: HAUS_THEME.oak.surface, type: "coffeeTable", name: "Maltisch" },
  { x: 765, y: 1180, width: 75, depth: 75, height: 0.45, color: HAUS_THEME.textiles.blue, type: "pouf", name: "Sitzpouf" },
  { x: 1005, y: 1295, width: 38, depth: 38, height: 1.6, color: HAUS_THEME.neutrals.linen, type: "floorLamp" },
  { x: 518, y: 1240, width: 200, depth: 55, height: 0.75, color: HAUS_THEME.oak.surface, type: "desk", rotation: 90 },
  { x: 657, y: 1147, width: 42, depth: 40, height: 0.85, color: HAUS_THEME.textiles.sage, type: "chair", rotation: 90 },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Kind 2", x: 880, y: 1200, sub: "4,65 × 3,06 m · 14,2 m²", rect: [upperPartitionInnerX, upperKind2TopY, upperInnerRightX, upperInnerBottomY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperInnerRightX, y: 1016.88, width: 46, depth: terraceDiningOpeningWidth, sill: 1.2, height: 0.5, fixed: true },
  { x: 847.96, y: upperInnerBottomY, width: 140, depth: 46, sill: 0.9, height: 1.38, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "horizontal", fixed: upperKind2WallY + innerWallThickness / 2, start: 598, width: 114, hinge: "start", swing: 1 },
);
window.HAUS_KONFIGURATION.interiorViews.kind2 = { floor: "upper", x: 880, y: 1200, yaw: 225 };
