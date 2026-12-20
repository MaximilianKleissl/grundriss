window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperRoomStartX, y: 702, width: 1173 - upperRoomStartX, depth: 273, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: upperRoomStartX + 3, y: 700, width: 379, depth: 60, height: 2, color: HAUS_THEME.oak.surface, type: "wardrobe" },
  { x: upperRoomStartX + 3, y: 920, width: 379, depth: 60, height: 2, color: HAUS_THEME.oak.surface, type: "wardrobe", rotation: 180 },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Ankleide", x: (upperRoomStartX + 1173) / 2, y: 830, sub: "3,05 × 2,16 m · 6,6 m²", rect: [upperRoomStartX, 702, 1173, 975] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: 1173, y: 785, width: 46, depth: 107, sill: 1.2, height: 0.5, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperStairRightX + upperInnerWallThickness / 2, start: upperDressingDoorStart, width: upperDressingDoorWidth, hinge: "start", swing: 1 },
);
window.HAUS_KONFIGURATION.interiorViews.ankleide = { floor: "upper", x: 970, y: 830, yaw: 180 };
