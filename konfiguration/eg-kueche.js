window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundStairRightX, y: groundHallTopY, width: groundInnerRightX - groundStairRightX, depth: 2.57, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: groundStairRightX, y: 3.02, width: kitchenUnit60, depth: 0.6, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", name: "60-cm-Hochschrank" },
  { x: groundStairRightX + kitchenUnit60, y: 3.02, width: kitchenUnit60, depth: 0.6, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", name: "60-cm-Backofenhochschrank" },
  { x: groundStairRightX + kitchenUnit60 + 0.03, y: 3.59, width: kitchenUnit60 - 0.06, depth: 0.05, baseHeight: 1.52, height: 1.93, color: HAUS_THEME.neutrals.metal, type: "microwave", name: "Mikrowelle" },
  { x: groundStairRightX + kitchenUnit60 + 0.03, y: 3.59, width: kitchenUnit60 - 0.06, depth: 0.05, baseHeight: 0.72, height: 1.42, color: HAUS_THEME.neutrals.dark, type: "oven", name: "Backofen" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 3.02, width: kitchenUnit60, depth: 0.6, height: 0.83, color: HAUS_THEME.oak.surface, type: "baseCabinet", name: "60-cm-Spülenunterschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60, y: 3.02, width: kitchenUnit60, depth: 0.6, height: 0.83, color: HAUS_THEME.oak.surface, type: "baseCabinet", name: "90-cm-Auszugsschrank" },
  { x: groundStairRightX + 4 * kitchenUnit60, y: 3.02, width: kitchenUnit60, depth: 0.6, height: 0.83, color: HAUS_THEME.oak.surface, type: "baseCabinet", name: "90-cm-Auszugsschrank" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 2.98, width: kitchenWorktopWidth, depth: 0.69, height: 0.94, color: HAUS_THEME.neutrals.white, type: "countertop" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 3.02, width: kitchenUnit60, depth: 0.48, baseHeight: 1.48, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "60-cm-Hängeschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60, y: 3.02, width: kitchenUnit60, depth: 0.48, baseHeight: 1.48, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "90-cm-Hängeschrank" },
  { x: groundStairRightX + 4 * kitchenUnit60, y: 3.02, width: kitchenUnit60, depth: 0.48, baseHeight: 1.48, height: 2.5, color: HAUS_THEME.oak.surface, type: "wallCabinet", name: "90-cm-Hängeschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60 + (kitchenUnit60 - kitchenHobWidth) / 2, y: 3.1, width: kitchenHobWidth, depth: 0.32, height: 0.96, color: HAUS_THEME.neutrals.metal, type: "sink" },
  { x: groundStairRightX + 3 * kitchenUnit60 + kitchenUnit60 / 2 - 0.02, y: 3.06, width: 0.04, depth: 0.05, height: 1.2, color: HAUS_THEME.neutrals.metal, baseHeight: 0.94, type: "faucet" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 0.08, y: 3.1, width: 0.25, depth: 0.26, height: 1.24, baseHeight: 0.94, color: HAUS_THEME.neutrals.metal, type: "coffeeMachine" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 0.12, y: 3.06, width: 0.16, depth: 0.05, height: 1.3, baseHeight: 0.94, color: HAUS_THEME.neutrals.white, type: "applianceDetail" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 0.58, y: 3.14, width: 0.18, depth: 0.22, height: 1.1, baseHeight: 0.94, color: HAUS_THEME.neutrals.metal, type: "appliance" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 0.17, y: 3.39, width: 0.54, depth: 0.26, height: 0.96, color: HAUS_THEME.oak.surface, type: "cuttingBoard" },
  { x: groundStairRightX + 5 * kitchenUnit60, y: 3.02, width: kitchenUnit60 / 2, depth: 0.6, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", name: "30-cm-Apothekerschrank" },
  { x: kitchenIslandStartX, y: 4.58, width: kitchenIslandWidth, depth: 1, height: 0.9, color: HAUS_THEME.neutrals.white, type: "island", moduleWidths: kitchenIslandModules, name: "Kücheninsel (90+90+60+60 cm)", variant: { category: "kitchenIsland", id: "standard" } },
  { x: kitchenIslandStartX + (kitchenUnit90 - kitchenHobWidth) / 2, y: 4.67, width: kitchenHobWidth, depth: 0.51, height: 0.9, type: "hob", variant: { category: "kitchenIsland", id: "standard" } },
  { x: kitchenIslandStartX, y: 4.58, width: compactKitchenIslandWidth, depth: 1, height: 0.9, color: HAUS_THEME.neutrals.white, type: "island", moduleWidths: compactKitchenIslandModules, countertopOverhang: kitchenIslandCounterOverhang, name: "Kücheninsel (90+90+60 cm)", variant: { category: "kitchenIsland", id: "with-seat" } },
  { x: kitchenIslandStartX + (kitchenUnit90 - kitchenHobWidth) / 2, y: 4.67, width: kitchenHobWidth, depth: 0.51, height: 0.9, type: "hob", variant: { category: "kitchenIsland", id: "with-seat" } },
  ...Array.from({ length: kitchenIslandSeatCount }, (_, index) => ({ x: kitchenIslandSeatX, y: kitchenIslandSeatStartY + index * (kitchenIslandSeatSize + kitchenIslandSeatSpacing), width: kitchenIslandSeatSize, depth: kitchenIslandSeatSize, height: 0.7, color: HAUS_THEME.oak.dark, type: "stool", name: "Barhocker an der Kücheninsel", variant: { category: "kitchenIsland", id: "with-seat" } })),
  { x: 5.99, y: 5.65, width: 0.25, depth: 0.25, height: 0.7, color: HAUS_THEME.oak.dark, type: "stool" },
  { x: 6.89, y: 5.65, width: 0.25, depth: 0.25, height: 0.7, color: HAUS_THEME.oak.dark, type: "stool" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Küche", x: (groundStairRightX + groundInnerRightX) / 2, y: 4.06, sub: "4,29 × 2,56 m · 11,0 m²", rect: [groundStairRightX, groundHallTopY, groundInnerRightX, groundLivingTopY] },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: groundInnerRightX + outerWallThickness / 2, start: terraceKitchenDoorStart, width: terraceDoorWidth, height: 2.2, hinge: "start", swing: 1, glazed: true, terraceAccess: true },
);
window.HAUS_KONFIGURATION.interiorViews.kueche = { floor: "ground", x: 6.31, y: 4.13, yaw: 180 };
