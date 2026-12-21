window.HAUS_KONFIGURATION.floors.upper.push(
  { x: upperRoomStartX, y: upperInnerTopY, width: upperInnerRightX - upperRoomStartX, depth: 3.8073, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.upper.push(
  { x: 7.3539, y: 2.4763, width: 1.6193, depth: 2.0142, height: 0.5, color: HAUS_THEME.textiles.sage, type: "bed", rotation: 90, name: "Boxspringbett", oakHeadboard: true },
  { x: 7.267, y: 4.9368, width: 1.793, depth: 0.4344, height: 0.9, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, name: "Kommode" },
);
window.HAUS_KONFIGURATION.labels.upper.push(
  { text: "Schlafzimmer", x: (upperRoomStartX + upperInnerRightX) / 2, y: 3.1596, sub: "3,05 × 3,80 m · 11,6 m²", rect: [upperRoomStartX, upperInnerTopY, upperInnerRightX, upperAnkleideWallY] },
);
window.HAUS_KONFIGURATION.windows.upper.push(
  { x: upperInnerRightX, y: 2.6659, width: 0.3633, depth: 1.6351, sill: 1.2, height: 0.5, fixed: false },
);
window.HAUS_KONFIGURATION.doors.upper.push(
  { axis: "vertical", fixed: upperStairRightX + innerWallThickness / 2, start: 4.3839, width: 0.8926, hinge: "start", swing: 1 },
);
window.HAUS_KONFIGURATION.interiorViews.schlafzimmer = { floor: "upper", x: 6.4771, y: 3.5545, yaw: -90 };
