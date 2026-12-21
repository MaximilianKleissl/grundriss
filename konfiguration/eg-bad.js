window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundInnerLeftX, y: groundInnerTopY, width: groundBathroomWidth, depth: 2.51, color: tile },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: 0.4, y: 0.37, width: 0.84, depth: 1.15, height: 0.05, color: HAUS_THEME.bath.water, type: "shower" },
  { x: 1.59, y: 0.37, width: 0.48, depth: 0.69, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet" },
  { x: 1.64, y: 2.15, width: 1, depth: 0.44, height: 0.85, color: HAUS_THEME.neutrals.white, type: "vanity", rotation: 90 },
  { x: 2.23, y: 2.32, width: 0.11, depth: 0.09, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet" },
  { x: 1.77, y: 2.27, width: 1, depth: 0.19, baseHeight: 1.3, height: 1.95, color: HAUS_THEME.neutrals.white, type: "wallCabinet", rotation: 90, name: "Spiegelschrank" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Bad", x: (groundInnerLeftX + groundBathroomRight) / 2, y: 1.67, sub: "2,11 × 2,50 m · 5,3 m²", rect: [groundInnerLeftX, groundInnerTopY, groundBathroomRight, groundBadWallY] },
);
window.HAUS_KONFIGURATION.windows.ground.push(
  { x: groundOuterLeftX, y: 1.81, width: 0.36, depth: 0.84, sill: 0.9, height: 1.38, fixed: false },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "horizontal", fixed: groundBadWallY, start: 0.51, width: 0.88, hinge: "start", swing: -1 },
);
window.HAUS_KONFIGURATION.interiorViews.badEg = { floor: "ground", x: 1.47, y: 1.67, yaw: 135 };
