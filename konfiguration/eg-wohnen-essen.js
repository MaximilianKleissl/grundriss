window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundInnerLeftX, y: groundLivingTopY, width: 7.7803, depth: 4.1244, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: 1.6743, y: 9.9232, width: 1.6897, depth: 0.6375, height: 0.48, color: HAUS_THEME.oak.surface, accentColor: HAUS_THEME.neutrals.linen, type: "seatWindowFrame", windowSill: 0.4, windowHead: 2, name: "Sitzfenster Wohnzimmer" },
  { x: 1.1521, y: 7.1045, width: 2.6114, depth: 2.6882, height: 0.035, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.neutrals.stone, type: "rug", name: "Wohnteppich" },
  { x: -0.6144, y: 8.4485, width: 2.4578, depth: 0.0768, baseHeight: 0.02, height: 2.5, color: HAUS_THEME.oak.dark, accentColor: HAUS_THEME.oak.surface, type: "tvFeatureWall", rotation: 270, name: "TV-Akzentwand mit Eichenlamellen" },
  { x: -0.2304, y: 8.2949, width: 1.9969, depth: 0.384, height: 0.46, color: HAUS_THEME.oak.surface, type: "mediaConsole", rotation: 270, name: "TV-Sideboard" },
  { x: 0.0768, y: 8.4716, width: 1.2289, depth: 0.0614, baseHeight: 0.72, height: 1.45, color: HAUS_THEME.neutrals.black, type: "tv", rotation: 270, name: "55-Zoll-Fernseher" },
  { x: 2.5806, y: 8.0492, width: 2.3963, depth: 0.9524, height: 0.8, color: HAUS_THEME.neutrals.linen, type: "sofa", rotation: 270, name: "Dreisitzer-Sofa" },
  { x: 2.1352, y: 8.1183, width: 0.8065, depth: 0.8065, height: 0.42, color: HAUS_THEME.oak.surface, type: "roundCoffeeTable" },
  { x: 0.6144, y: 9.9846, width: 0.5223, depth: 0.5223, height: 1.5, color: HAUS_THEME.oak.surface, type: "plant", name: "Zimmerpflanze" },
  { x: 3.6098, y: 10.1152, width: 1.6513, depth: 0.4455, height: 0.8, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, name: "Anrichte" },
  { x: 5.3379, y: 7.3349, width: 2.2273, depth: 2.957, height: 0.035, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.neutrals.stone, type: "rug", name: "Essplatzteppich" },
  { x: 5.8756, y: 7.9109, width: 0.9985, depth: 1.8049, height: 0.75, color: HAUS_THEME.oak.surface, type: "diningTable" },
  { x: 7.6805, y: 9.8694, width: 0.5223, depth: 0.5223, height: 1.5, color: HAUS_THEME.oak.surface, type: "plant", name: "Zimmerpflanze" },
  { x: 1.6743, y: 10.3917, width: 1.6897, depth: 0.169, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain" },
  { x: 5.4916, y: 10.3917, width: 1.6897, depth: 0.169, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain" },
  { x: 6.1137, y: 7.7727, width: 0.3226, depth: 0.3072, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair" },
  { x: 6.1137, y: 9.8464, width: 0.3226, depth: 0.3072, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair", rotation: 180 },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Wohnen / Essen", x: 4.4547, y: 8.4485, sub: "7,78 × 4,13 m · 32,1 m²", rect: [groundInnerLeftX, groundLivingTopY, groundInnerRightX, groundInnerBottomY] },
);
window.HAUS_KONFIGURATION.windows.ground.push(
  { x: 1.6743, y: groundInnerBottomY, width: 1.6897, depth: 0.361, sill: 0.4, height: 1.6, fixed: true },
  { x: 5.4916, y: groundInnerBottomY, width: 1.6897, depth: 0.361, sill: 0.4, height: 1.6, fixed: true },
  { x: groundInnerRightX, y: terraceDiningDoorStart + terraceDoorWidth, width: 0.361, depth: terraceDiningOpeningWidth - terraceDoorWidth, sill: 0, height: 2.2, fixed: false },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: groundInnerRightX + outerWallThickness / 2, start: terraceDiningDoorStart, width: terraceDoorWidth, height: 2.2, hinge: "start", swing: 1, glazed: true, terraceAccess: true },
);
window.HAUS_KONFIGURATION.interiorViews.wohnen = { floor: "ground", x: 3.3026, y: 9.6006, yaw: -90 };
