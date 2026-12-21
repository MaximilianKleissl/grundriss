window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundInnerLeftX, y: groundLivingTopY, width: 1013, depth: 537, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: 218, y: 1292, width: 220, depth: 83, height: 0.48, color: HAUS_THEME.oak.surface, accentColor: HAUS_THEME.neutrals.linen, type: "seatWindowFrame", windowSill: 0.4, windowHead: 2, name: "Sitzfenster Wohnzimmer" },
  { x: 150, y: 925, width: 340, depth: 350, height: 0.035, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.neutrals.stone, type: "rug", name: "Wohnteppich" },
  { x: -80, y: 1100, width: 320, depth: 10, baseHeight: 0.02, height: 2.5, color: HAUS_THEME.oak.dark, accentColor: HAUS_THEME.oak.surface, type: "tvFeatureWall", rotation: 270, name: "TV-Akzentwand mit Eichenlamellen" },
  { x: -30, y: 1080, width: 260, depth: 50, height: 0.46, color: HAUS_THEME.oak.surface, type: "mediaConsole", rotation: 270, name: "TV-Sideboard" },
  { x: 10, y: 1103, width: 160, depth: 8, baseHeight: 0.72, height: 1.45, color: HAUS_THEME.neutrals.black, type: "tv", rotation: 270, name: "55-Zoll-Fernseher" },
  { x: 336, y: 1048, width: 312, depth: 124, height: 0.8, color: HAUS_THEME.neutrals.linen, type: "sofa", rotation: 270, name: "Dreisitzer-Sofa" },
  { x: 278, y: 1057, width: 105, depth: 105, height: 0.42, color: HAUS_THEME.oak.surface, type: "roundCoffeeTable" },
  { x: 80, y: 1300, width: 68, depth: 68, height: 1.5, color: HAUS_THEME.oak.surface, type: "plant", name: "Zimmerpflanze" },
  { x: 470, y: 1317, width: 215, depth: 58, height: 0.8, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, name: "Anrichte" },
  { x: 695, y: 955, width: 290, depth: 385, height: 0.035, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.neutrals.stone, type: "rug", name: "Essplatzteppich" },
  { x: 765, y: 1030, width: 130, depth: 235, height: 0.75, color: HAUS_THEME.oak.surface, type: "diningTable" },
  { x: 1000, y: 1285, width: 68, depth: 68, height: 1.5, color: HAUS_THEME.oak.surface, type: "plant", name: "Zimmerpflanze" },
  { x: 218, y: 1353, width: 220, depth: 22, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain" },
  { x: 715, y: 1353, width: 220, depth: 22, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain" },
  { x: 796, y: 1012, width: 42, depth: 40, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair" },
  { x: 796, y: 1282, width: 42, depth: 40, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair", rotation: 180 },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Wohnen / Essen", x: 580, y: 1100, sub: "7,78 × 4,13 m · 32,1 m²", rect: [groundInnerLeftX, groundLivingTopY, groundInnerRightX, groundInnerBottomY] },
);
window.HAUS_KONFIGURATION.windows.ground.push(
  { x: 218, y: groundInnerBottomY, width: 220, depth: 47, sill: 0.4, height: 1.6, fixed: true },
  { x: 715, y: groundInnerBottomY, width: 220, depth: 47, sill: 0.4, height: 1.6, fixed: true },
  { x: groundInnerRightX, y: terraceDiningDoorStart + terraceDoorWidth, width: 47, depth: terraceDiningOpeningWidth - terraceDoorWidth, sill: 0, height: 2.2, fixed: false },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: groundInnerRightX + outerWallThickness / 2, start: terraceDiningDoorStart, width: terraceDoorWidth, height: 2.2, hinge: "start", swing: 1, glazed: true, terraceAccess: true },
);
window.HAUS_KONFIGURATION.interiorViews.wohnen = { floor: "ground", x: 430, y: 1250, yaw: -90 };
