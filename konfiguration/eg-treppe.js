window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundStairLeftX, y: 3.2104, width: groundStairRunWidth, depth: 0.6528, color: oakVinyl },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Treppe", x: (groundStairLeftX + groundStairEndX) / 2, y: 2.2273, sub: "2,28 × 2,00 m · 4,6 m²" },
);
window.HAUS_KONFIGURATION.stairs = {
  steps: 8,
  height: 1.35,
  treadThickness: 0.12,
  leftStartX: groundStairLeftX,
  runWidth: groundStairRunWidth,
  rightStartX: groundStairRightX,
  endX: groundStairEndX,
};
