window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundStairLeftX, y: 2.35, width: groundStairRunWidth, depth: 0.65, color: oakVinyl },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Treppe", x: (groundStairLeftX + groundStairEndX) / 2, y: 1.37, sub: "2,28 × 2,00 m · 4,6 m²" },
);
window.HAUS_KONFIGURATION.stairs = {
  steps: 8,
  height: 1.35,
  treadThickness: 0.12,
  axis: 'y',
  entry: 2.35,
  landing: 0.75,
  outer: groundInnerTopY,
  runA: { start: groundStairLeftX, width: groundStairRunWidth },
  runB: { start: groundStairRightX, width: groundStairEndX - groundStairRightX },
};
