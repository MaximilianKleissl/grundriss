window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundStairRightX, y: groundHallTopY, width: groundInnerRightX - groundStairRightX, depth: 335, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: groundStairRightX, y: 505, width: kitchenUnit60, depth: 78, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", name: "60-cm-Hochschrank" },
  { x: groundStairRightX + kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", name: "60-cm-Backofenhochschrank" },
  { x: groundStairRightX + kitchenUnit60 + 4, y: 579, width: kitchenUnit60 - 8, depth: 6, baseHeight: 1.52, height: 1.93, color: HAUS_THEME.neutrals.metal, type: "microwave", name: "Mikrowelle" },
  { x: groundStairRightX + kitchenUnit60 + 4, y: 579, width: kitchenUnit60 - 8, depth: 6, baseHeight: 0.72, height: 1.42, color: HAUS_THEME.neutrals.dark, type: "oven", name: "Backofen" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 0.83, color: HAUS_THEME.oak.surface, type: "baseCabinet", name: "60-cm-Spülenunterschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 0.83, color: HAUS_THEME.oak.surface, type: "baseCabinet", name: "90-cm-Auszugsschrank" },
  { x: groundStairRightX + 4 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 0.83, color: HAUS_THEME.oak.surface, type: "baseCabinet", name: "90-cm-Auszugsschrank" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 500, width: kitchenWorktopWidth, depth: 90, height: 0.94, color: HAUS_THEME.neutrals.white, type: "countertop" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "60-cm-Hängeschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "90-cm-Hängeschrank" },
  { x: groundStairRightX + 4 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "90-cm-Hängeschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60 + (kitchenUnit60 - kitchenHobWidth) / 2, y: 516, width: kitchenHobWidth, depth: 42, height: 0.96, color: HAUS_THEME.neutrals.metal, type: "sink" },
  { x: groundStairRightX + 3 * kitchenUnit60 + kitchenUnit60 / 2 - 2.5, y: 511, width: 5, depth: 7, height: 1.2, color: HAUS_THEME.neutrals.metal, baseHeight: 0.94, type: "faucet" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 10, y: 516, width: 33, depth: 34, height: 1.24, baseHeight: 0.94, color: HAUS_THEME.neutrals.metal, type: "coffeeMachine" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 16, y: 511, width: 21, depth: 6, height: 1.3, baseHeight: 0.94, color: HAUS_THEME.neutrals.white, type: "applianceDetail" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 75, y: 521, width: 23, depth: 28, height: 1.1, baseHeight: 0.94, color: HAUS_THEME.neutrals.metal, type: "appliance" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 22, y: 553, width: 70, depth: 34, height: 0.965, color: HAUS_THEME.oak.surface, type: "cuttingBoard" },
  { x: groundStairRightX + 5 * kitchenUnit60, y: 505, width: kitchenUnit60 / 2, depth: 78, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", name: "30-cm-Apothekerschrank" },
  { x: kitchenIslandStartX, y: 708, width: kitchenIslandWidth, depth: 130, height: 0.9, color: HAUS_THEME.neutrals.white, type: "island", moduleWidths: kitchenIslandModules, name: "Kücheninsel (90+90+60+60 cm)", variant: { category: "kitchenIsland", id: "standard" } },
  { x: kitchenIslandStartX + (kitchenUnit90 - kitchenHobWidth) / 2, y: 720, width: kitchenHobWidth, depth: 67, height: 0.9, type: "hob", variant: { category: "kitchenIsland", id: "standard" } },
  { x: kitchenIslandStartX, y: 708, width: compactKitchenIslandWidth, depth: 130, height: 0.9, color: HAUS_THEME.neutrals.white, type: "island", moduleWidths: compactKitchenIslandModules, countertopOverhang: kitchenIslandCounterOverhang, name: "Kücheninsel (90+90+60 cm)", variant: { category: "kitchenIsland", id: "with-seat" } },
  { x: kitchenIslandStartX + (kitchenUnit90 - kitchenHobWidth) / 2, y: 720, width: kitchenHobWidth, depth: 67, height: 0.9, type: "hob", variant: { category: "kitchenIsland", id: "with-seat" } },
  ...Array.from({ length: kitchenIslandSeatCount }, (_, index) => ({ x: kitchenIslandSeatX, y: kitchenIslandSeatStartY + index * (kitchenIslandSeatSize + kitchenIslandSeatSpacing), width: kitchenIslandSeatSize, depth: kitchenIslandSeatSize, height: 0.7, color: HAUS_THEME.oak.dark, type: "stool", name: "Barhocker an der Kücheninsel", variant: { category: "kitchenIsland", id: "with-seat" } })),
  { x: 808, y: 848, width: 32, depth: 32, height: 0.7, color: HAUS_THEME.oak.dark, type: "stool" },
  { x: 925, y: 848, width: 32, depth: 32, height: 0.7, color: HAUS_THEME.oak.dark, type: "stool" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Küche", x: (groundStairRightX + groundInnerRightX) / 2, y: 640, sub: "4,29 × 2,56 m · 11,0 m²", rect: [groundStairRightX, groundHallTopY, groundInnerRightX, groundLivingTopY] },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: groundInnerRightX + outerWallThickness / 2, start: terraceKitchenDoorStart, width: terraceDoorWidth, height: 2.2, hinge: "start", swing: 1, glazed: true, terraceAccess: true },
);
window.HAUS_KONFIGURATION.interiorViews.kueche = { floor: "ground", x: 850, y: 650, yaw: 180 };
