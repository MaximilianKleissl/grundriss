window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperRoomStartX, y: upperInnerTopY, width: upperInnerRightX - upperRoomStartX, depth: 3.81, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { name: "Boxspringbett", x: 6.22, y: 1.26, width: 2.62, depth: 2.01, height: 0.5, color: HAUS_THEME.textiles.sage, type: "bed", rotation: 90,  oakHeadboard: true },
  { name: "Kommode", x: 6.14, y: 3.72, width: 1.79, depth: 0.43, height: 0.9, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180 },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Schlafzimmer", x: (upperRoomStartX + upperInnerRightX) / 2, y: 1.94, sub: "3,05 × 3,80 m · 11,6 m²", rect: [upperRoomStartX, upperInnerTopY, upperInnerRightX, upperAnkleideWallY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperInnerRightX, y: 1.45, width: 0.36, depth: 1.64, sill: 1.2, height: 0.5, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperStairRightX + innerWallThickness / 2, start: 3.17, width: 0.89, hinge: "start", swing: 1 },
);
window.HAUS_KONFIGURATION.interiorViews.schlafzimmer = { floor: "upper", x: 5.35, y: 2.34, yaw: -90 };
