window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperRoomStartX, y: upperInnerTopY, width: upperInnerRightX - upperRoomStartX, depth: 482, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: 931, y: 313.5, width: 205, depth: 255, height: 0.5, color: HAUS_THEME.textiles.sage, type: "bed", rotation: 90, name: "Boxspringbett", oakHeadboard: true },
  { x: 920, y: 625, width: 227, depth: 55, height: 0.9, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, name: "Kommode" },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Schlafzimmer", x: (upperRoomStartX + upperInnerRightX) / 2, y: 400, sub: "3,05 × 3,80 m · 11,6 m²", rect: [upperRoomStartX, upperInnerTopY, upperInnerRightX, upperAnkleideWallY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperInnerRightX, y: 337.5, width: 46, depth: 207, sill: 1.2, height: 0.5, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperStairRightX + innerWallThickness / 2, start: 555, width: 113, hinge: "start", swing: 1 },
);
window.HAUS_KONFIGURATION.interiorViews.schlafzimmer = { floor: "upper", x: 820, y: 450, yaw: -90 };
