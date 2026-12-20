window.HAUS_KONFIGURATION.floors.ground.push(
  { x: groundStairRightX, y: 503, width: 1088 - groundStairRightX, depth: 335, color: oakVinyl },
);
window.HAUS_KONFIGURATION.furniture.ground.push(
  { x: groundStairRightX, y: 505, width: kitchenUnit60, depth: 78, height: 2.5, color: "#c6b59a", type: "tallCabinet", name: "60-cm-Hochschrank" },
  { x: groundStairRightX + kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 2.5, color: "#c6b59a", type: "tallCabinet", name: "60-cm-Backofenhochschrank" },
  { x: groundStairRightX + kitchenUnit60 + 4, y: 579, width: kitchenUnit60 - 8, depth: 6, baseHeight: 1.52, height: 1.93, color: "#aeb4b3", type: "microwave", name: "Mikrowelle" },
  { x: groundStairRightX + kitchenUnit60 + 4, y: 579, width: kitchenUnit60 - 8, depth: 6, baseHeight: 0.72, height: 1.42, color: "#737b7d", type: "oven", name: "Backofen" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 0.83, color: "#b7aa97", type: "baseCabinet", name: "60-cm-Spülenunterschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 0.83, color: "#b7aa97", type: "baseCabinet", name: "90-cm-Auszugsschrank" },
  { x: groundStairRightX + 4 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 0.83, color: "#b7aa97", type: "baseCabinet", name: "90-cm-Auszugsschrank" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 500, width: kitchenWorktopWidth, depth: 90, height: 0.94, color: "#e4ded2", type: "countertop" },
  { x: groundStairRightX + 2 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.5, color: "#c6b59a", type: "wallCabinet", name: "60-cm-Hängeschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.5, color: "#c6b59a", type: "wallCabinet", name: "90-cm-Hängeschrank" },
  { x: groundStairRightX + 4 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.5, color: "#c6b59a", type: "wallCabinet", name: "90-cm-Hängeschrank" },
  { x: groundStairRightX + 3 * kitchenUnit60 + (kitchenUnit60 - kitchenHobWidth) / 2, y: 516, width: kitchenHobWidth, depth: 42, height: 0.96, color: "#c5d5d7", type: "sink" },
  { x: groundStairRightX + 3 * kitchenUnit60 + kitchenUnit60 / 2 - 2.5, y: 511, width: 5, depth: 7, height: 1.2, color: "#777d7b", baseHeight: 0.94, type: "faucet" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 10, y: 516, width: 33, depth: 34, height: 1.24, baseHeight: 0.94, color: "#8e9694", type: "coffeeMachine" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 16, y: 511, width: 21, depth: 6, height: 1.3, baseHeight: 0.94, color: "#d7dddc", type: "applianceDetail" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 75, y: 521, width: 23, depth: 28, height: 1.1, baseHeight: 0.94, color: "#a7aaa5", type: "appliance" },
  { x: groundStairRightX + 3 * kitchenUnit60 + 22, y: 553, width: 70, depth: 34, height: 0.965, color: "#c4a176", type: "cuttingBoard" },
  { x: groundStairRightX + 5 * kitchenUnit60, y: 505, width: kitchenUnit60 / 2, depth: 78, height: 2.5, color: "#c6b59a", type: "tallCabinet", name: "30-cm-Apothekerschrank" },
  { x: kitchenIslandStartX, y: 708, width: kitchenIslandWidth, depth: 130, height: 0.9, color: "#e8e3da", type: "island", moduleWidths: kitchenIslandModules, name: "Kücheninsel (90+90+60+60 cm)", variant: { category: "kitchenIsland", id: "standard" } },
  { x: kitchenIslandStartX + (kitchenUnit90 - kitchenHobWidth) / 2, y: 720, width: kitchenHobWidth, depth: 67, height: 0.9, type: "hob", variant: { category: "kitchenIsland", id: "standard" } },
  { x: kitchenIslandStartX, y: 708, width: compactKitchenIslandWidth, depth: 130, height: 0.9, color: "#e8e3da", type: "island", moduleWidths: compactKitchenIslandModules, countertopOverhang: kitchenIslandCounterOverhang, name: "Kücheninsel (90+90+60 cm)", variant: { category: "kitchenIsland", id: "with-seat" } },
  { x: kitchenIslandStartX + (kitchenUnit90 - kitchenHobWidth) / 2, y: 720, width: kitchenHobWidth, depth: 67, height: 0.9, type: "hob", variant: { category: "kitchenIsland", id: "with-seat" } },
  ...Array.from({ length: kitchenIslandSeatCount }, (_, index) => ({ x: kitchenIslandSeatX, y: kitchenIslandSeatStartY + index * (kitchenIslandSeatSize + kitchenIslandSeatSpacing), width: kitchenIslandSeatSize, depth: kitchenIslandSeatSize, height: 0.7, color: "#8a6a4a", type: "stool", name: "Barhocker an der Kücheninsel", variant: { category: "kitchenIsland", id: "with-seat" } })),
  { x: 808, y: 848, width: 32, depth: 32, height: 0.7, color: "#8a6a4a", type: "stool" },
  { x: 925, y: 848, width: 32, depth: 32, height: 0.7, color: "#8a6a4a", type: "stool" },
);
window.HAUS_KONFIGURATION.labels.ground.push(
  { text: "Küche", x: (groundStairRightX + 1088) / 2, y: 640, sub: "4,29 × 2,56 m · 11,0 m²", rect: [groundStairRightX, 503, 1088, 838] },
);
window.HAUS_KONFIGURATION.doors.ground.push(
  { axis: "vertical", fixed: 1088 + groundOuterWallThickness / 2, start: terraceKitchenDoorStart, width: terraceDoorWidth, height: 2.2, hinge: "start", swing: 1, glazed: true, terraceAccess: true },
);
window.HAUS_KONFIGURATION.interiorViews.kueche = { floor: "ground", x: 850, y: 650, yaw: 180 };
