window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundInnerLeftX, y: groundInnerTopY, width: groundBathroomWidth, depth: 327, color: tile },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: 80, y: 160, width: 110, depth: 150, height: 0.05, color: HAUS_THEME.bath.water, type: "shower" },
  { x: 235, y: 160, width: 63, depth: 90, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet" },
  { x: 242, y: 392, width: 130, depth: 57, height: 0.85, color: HAUS_THEME.neutrals.white, type: "vanity", rotation: 90 },
  { x: 318, y: 414, width: 14, depth: 12, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet" },
  { x: 258, y: 407, width: 130, depth: 25, baseHeight: 1.3, height: 1.95, color: HAUS_THEME.neutrals.white, type: "wallCabinet", rotation: 90, name: "Spiegelschrank" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Bad", x: (groundInnerLeftX + groundBathroomRight) / 2, y: 330, sub: "2,11 × 2,50 m · 5,3 m²", rect: [groundInnerLeftX, groundInnerTopY, groundBathroomRight, groundBadWallY] },
);
window.HAUS_KONFIGURATION.windows.ground.push(
  { x: groundOuterLeftX, y: 348, width: 47, depth: 109, sill: 0.9, height: 1.38, fixed: false },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "horizontal", fixed: groundBadWallY, start: 95, width: 115, hinge: "start", swing: -1 },
);
window.HAUS_KONFIGURATION.interiorViews.badEg = { floor: "ground", x: 220, y: 330, yaw: 135 };
