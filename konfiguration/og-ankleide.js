window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperRoomStartX, y: upperAnkleideTopY, width: upperInnerRightX - upperRoomStartX, depth: 2.1564, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: upperRoomStartX + 0.0237, y: 5.5292, width: 2.9937, depth: 0.4739, height: 2, color: HAUS_THEME.oak.surface, type: "wardrobe" },
  { x: upperRoomStartX + 0.0237, y: 7.267, width: 2.9937, depth: 0.4739, height: 2, color: HAUS_THEME.oak.surface, type: "wardrobe", rotation: 180 },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Ankleide", x: (upperRoomStartX + upperInnerRightX) / 2, y: 6.5561, sub: "3,05 × 2,16 m · 6,6 m²", rect: [upperRoomStartX, upperAnkleideTopY, upperInnerRightX, upperKind2WallY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperInnerRightX, y: 6.2006, width: 0.3633, depth: 0.8452, sill: 1.2, height: 0.5, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperStairRightX + innerWallThickness / 2, start: upperDressingDoorStart, width: upperDressingDoorWidth, hinge: "start", swing: 1 },
);
window.HAUS_KONFIGURATION.interiorViews.ankleide = { floor: "upper", x: 7.6619, y: 6.5561, yaw: 180 };
