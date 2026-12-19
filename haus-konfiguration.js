window.HAUS_KONFIGURATION = (() => {
  const tile = '#cfd8dc';
  const oakVinyl = '#d9bf93';
  const groundScale = 130.2;
  const upperScale = 126.6;
  const groundOuterWallThickness = .36 * groundScale;
  const groundInnerWallThickness = .16 * groundScale;
  const upperOuterWallThickness = .36 * upperScale;
  const upperInnerWallThickness = .16 * upperScale;
  const groundBathroomWidth = 2.11 * groundScale;
  const groundBathroomRight = 75 + groundBathroomWidth;
  const groundStairRunWidth = 1.06 * groundScale;
  const groundStairLeftX = groundBathroomRight + groundInnerWallThickness;
  const groundStairDividerX = groundStairLeftX + groundStairRunWidth;
  const groundStairRightX = groundStairDividerX + groundInnerWallThickness;
  const groundStairEndX = groundStairRightX + groundStairRunWidth;
  const hallwayWardrobeX = 75;
  const hallwayWardrobeLeftWidth = .9 * groundScale;
  const hallwayWardrobeNicheWidth = 1.53 * groundScale;
  const hallwayWardrobeRightWidth = .9 * groundScale;
  const hallwayWardrobeDepth = .6 * groundScale;
  const hallwayWardrobeY = 820 - hallwayWardrobeDepth;
  const hallwayWardrobeNicheX = hallwayWardrobeX + hallwayWardrobeLeftWidth;
  const hallwayWardrobeRightX = hallwayWardrobeNicheX + hallwayWardrobeNicheWidth;
  const kitchenUnit60 = .6 * groundScale;
  const kitchenUnit90 = .9 * groundScale;
  const hwrPassageStart = groundStairRightX + 5.5 * kitchenUnit60 + 5;
  const hwrPassageWidth = kitchenUnit90;
  const kitchenWorktopWidth = 3*kitchenUnit60;
  const kitchenIslandModules = [kitchenUnit90, kitchenUnit90, kitchenUnit60, kitchenUnit60];
  const kitchenIslandWidth = kitchenIslandModules.reduce((total, width) => total + width, 0);
  const kitchenIslandStartX = 1085 - kitchenIslandWidth;
  const kitchenHobWidth = .5 * groundScale;
  const upperBathroomWidth = 2.11 * upperScale;
  const upperBathroomRight = 190 + upperBathroomWidth;
  const upperBathroomShift = upperBathroomRight - 445;
  const upperBathroomDividerX = 343 + upperBathroomShift;
  const upperStairLeftX = upperBathroomRight + upperInnerWallThickness;
  const upperStairRightX = upperStairLeftX + 2.28 * upperScale;
  const upperRoomStartX = upperStairRightX + upperInnerWallThickness;
  const upperDressingDoorWidth = 113;
  const upperDressingDoorStart = (702 + 975 - upperDressingDoorWidth) / 2;
  const opening = (start, width, bottom = 0, top = 2.05) => ({
    start, width, bottom, top
  });

  return {
    factors: {
      ground: { ox: 28, oy: 112, s: groundScale, y: 0 },
      upper: { ox: 143, oy: 154, s: upperScale, y: 2.7 }
    },
    plot: {
      length: 29.1,
      widthAtStreet: 21.1,
      widthAtRear: 20.5,
      sideSetback: 4,
      rearSetback: 3,
      walkwayWidth: 3.5,
      frontRoadLength: 6,
      slope: .07,
      rotation: 0,
      houseRotation: 180,
      houseWidth: 8.5,
      houseLength: 10.07
    },
    floors: {
      ground: [
        { x: 75, y: 158, width: groundBathroomWidth, depth: 327, color: tile },
        // HWR-Bodenfläche, einschließlich des offenen Raums unter der Treppe.
        { x: groundStairLeftX, y: 158, width: groundStairEndX - groundStairLeftX, depth: 260, color: oakVinyl },
        { x: groundStairEndX, y: 158, width: 1088 - groundStairEndX, depth: 327, color: oakVinyl },
        { x: groundStairRightX, y: 418, width: groundStairRunWidth, depth: 67, color: oakVinyl },
        { x: 75, y: 503, width: groundStairDividerX - 75, depth: 317, color: oakVinyl },
        { x: groundStairLeftX, y: 418, width: groundStairRunWidth, depth: 85, color: oakVinyl },
        { x: groundStairRightX, y: 503, width: 1088 - groundStairRightX, depth: 335, color: oakVinyl },
        { x: 75, y: 838, width: 1013, depth: 537, color: oakVinyl }
      ],
      upper: [
        { x: 190, y: 200, width: upperBathroomWidth, depth: 253, color: tile },
        { x: 190, y: 453, width: upperBathroomDividerX - 190, depth: 20, color: tile },
        { x: 190, y: 473, width: 375, depth: 262, color: tile },
        { x: 585, y: 453, width: upperStairRightX - 585, depth: 522, color: oakVinyl },
        { x: upperRoomStartX, y: 200, width: 1173 - upperRoomStartX, depth: 482, color: oakVinyl },
        { x: upperRoomStartX, y: 702, width: 1173 - upperRoomStartX, depth: 273, color: oakVinyl },
        { x: 190, y: 755, width: 375, depth: 627, color: oakVinyl },
        { x: 585, y: 995, width: 588, depth: 387, color: oakVinyl }
      ]
    },
    furniture: {
  ground: [
        // Wohnbereich: TV an der Westwand, Sofa als Raumteiler zum Essplatz.
        { x: 700, y: 1292, width: 260, depth: 75, height: .56, color: '#f8f6ef', accentColor: '#e7ddd0', type: 'seatWindowFrame', windowSill: .9, windowHead: 2.28, name: 'Sitzfenster Wohnzimmer' },
      { x: 150, y: 925, width: 340, depth: 350, height: .035, color: '#d8cdbb', accentColor: '#bda98f', type: 'rug', name: 'Wohnteppich' },
      { x: -18, y: 1089, width: 220, depth: 32, height: .55, color: '#b08d65', type: 'mediaConsole', rotation: 270, name: 'TV-Sideboard' },
      { x: 25, y: 1101, width: 110, depth: 8, baseHeight: 1.05, height: 1.85, color: '#171b1e', type: 'tv', rotation: 270, name: 'Fernseher' },
      { x: 336, y: 1048, width: 312, depth: 124, height: .8, color: '#b9b1a5', type: 'sofa', rotation: 270, name: 'Dreisitzer-Sofa' },
      { x: 278, y: 1057, width: 105, depth: 105, height: .42, color: '#b08d65', type: 'roundCoffeeTable' },
      { x: 205, y: 1215, width: 115, depth: 110, height: .82, color: '#879b8c', type: 'armchair', name: 'Lesesessel' },
      { x: 325, y: 1285, width: 42, depth: 42, height: 1.7, color: '#e8d8ba', type: 'floorLamp' },
      { x: 110, y: 838, width: 300, depth: 50, height: .85, color: '#b7aa97', type: 'cabinet', name: 'Sideboard' },
      { x: 80, y: 1300, width: 68, depth: 68, height: 1.5, color: '#b08d65', type: 'plant', name: 'Zimmerpflanze' },
      { x: 470, y: 1317, width: 215, depth: 58, height: .8, color: '#b7aa97', type: 'cabinet', rotation: 180, name: 'Anrichte' },

    // Essplatz
      { x: 695, y: 955, width: 290, depth: 385, height: .035, color: '#d6cbbb', accentColor: '#bda98f', type: 'rug', name: 'Essplatzteppich' },
      { x: 765, y: 1030, width: 130, depth: 235, height: .75, color: '#b08d65', type: 'diningTable' },
      { x: 1000, y: 1285, width: 68, depth: 68, height: 1.5, color: '#b08d65', type: 'plant', name: 'Zimmerpflanze' },
      { x: 193, y: 1353, width: 230, depth: 22, height: 2.35, color: '#e7dfd1', type: 'curtain' },
      { x: 715, y: 1353, width: 230, depth: 22, height: 2.35, color: '#e7dfd1', type: 'curtain' },

    // Garderobe im Flur: 90-cm-Schrank, Sitznische und 90-cm-Schrank.
      { x: hallwayWardrobeX, y: hallwayWardrobeY, width: hallwayWardrobeLeftWidth, depth: hallwayWardrobeDepth, height: 2.5, color: '#c8c1b6', type: 'tallCabinet', rotation: 180, name: 'Garderobe links' },
      { x: hallwayWardrobeNicheX, y: hallwayWardrobeY, width: hallwayWardrobeNicheWidth, depth: hallwayWardrobeDepth, height: 2.5, color: '#c8c1b6', type: 'hallNiche', name: 'Garderobe mit Sitznische' },
      { x: hallwayWardrobeRightX, y: hallwayWardrobeY, width: hallwayWardrobeRightWidth, depth: hallwayWardrobeDepth, height: 2.5, color: '#c8c1b6', type: 'tallCabinet', rotation: 180, name: 'Garderobe rechts' },

    // Kücheninsel
      { x: kitchenIslandStartX, y: 708, width: kitchenIslandWidth, depth: 130, height: .9, color: '#e8e3da', type: 'island', moduleWidths: kitchenIslandModules, name: 'Kücheninsel (90+90+60+60 cm)' },
      { x: kitchenIslandStartX + (kitchenUnit90 - kitchenHobWidth) / 2, y: 720, width: kitchenHobWidth, depth: 67, height: .9, type: 'hob' },
      { x: 808, y: 848, width: 32, depth: 32, height: .7, color: '#8a6a4a', type: 'stool' },
      { x: 925, y: 848, width: 32, depth: 32, height: .7, color: '#8a6a4a', type: 'stool' },
      { x: 796, y: 1012, width: 42, depth: 40, height: .85, color: '#d7d1c7', type: 'chair' },
      { x: 796, y: 1282, width: 42, depth: 40, height: .85, color: '#d7d1c7', type: 'chair', rotation: 180 },

    // Küchenfront: 60-cm-Module neben der Treppe und eine 60-cm-Einheit am rechten Ende.
      { x: groundStairRightX, y: 505, width: kitchenUnit60, depth: 78, height: 2.35, color: '#c6b59a', type: 'tallCabinet', name: '60-cm-Hochschrank' },
      { x: groundStairRightX + kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: 2.35, color: '#c6b59a', type: 'tallCabinet', name: '60-cm-Backofenhochschrank' },
      { x: groundStairRightX + kitchenUnit60 + 4, y: 579, width: kitchenUnit60 - 8, depth: 6, baseHeight: 1.52, height: 1.93, color: '#aeb4b3', type: 'microwave', name: 'Mikrowelle' },
      { x: groundStairRightX + kitchenUnit60 + 4, y: 579, width: kitchenUnit60 - 8, depth: 6, baseHeight: .72, height: 1.42, color: '#737b7d', type: 'oven', name: 'Backofen' },

    // Arbeitszone mit einem 60-cm-Spülenmodul und einem 90-cm-Arbeitsmodul.
      { x: groundStairRightX + 2 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: .83, color: '#b7aa97', type: 'baseCabinet', name: '60-cm-Spülenunterschrank' },
      { x: groundStairRightX + 3 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: .83, color: '#b7aa97', type: 'baseCabinet', name: '90-cm-Auszugsschrank' },
      { x: groundStairRightX + 4 * kitchenUnit60, y: 505, width: kitchenUnit60, depth: 78, height: .83, color: '#b7aa97', type: 'baseCabinet', name: '90-cm-Auszugsschrank' },
      { x: groundStairRightX + 2 * kitchenUnit60, y: 500, width: kitchenWorktopWidth, depth: 90, height: .94, color: '#e4ded2', type: 'countertop' },

    // Hängeschränke in denselben 60-/90-cm-Breiten.
      { x: groundStairRightX + 2*kitchenUnit60,  y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.3, color: '#c6b59a', type: 'wallCabinet', name: '60-cm-Hängeschrank' },
      { x: groundStairRightX + 3*kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.3, color: '#c6b59a', type: 'wallCabinet', name: '90-cm-Hängeschrank' },
      { x: groundStairRightX + 4*kitchenUnit60, y: 505, width: kitchenUnit60, depth: 62, baseHeight: 1.48, height: 2.3, color: '#c6b59a', type: 'wallCabinet', name: '90-cm-Hängeschrank' },

    // Spüle und dezenter Wasserhahn.
      { x: groundStairRightX + 3*kitchenUnit60 + (kitchenUnit60 - kitchenHobWidth) / 2, y: 516, width: kitchenHobWidth, depth: 42, height: .96, color: '#c5d5d7', type: 'sink' },
      { x: groundStairRightX + 3*kitchenUnit60 + kitchenUnit60 / 2 - 2.5, y: 511, width: 5, depth: 7, height: 1.2, color: '#777d7b', baseHeight: .94, type: 'faucet' },

    // Freier Geräteplatz im 90-cm-Arbeitsmodul.
      { x: groundStairRightX + 3 * kitchenUnit60 + 10, y: 516, width: 33, depth: 34, height: 1.24, baseHeight: .94, color: '#8e9694', type: 'coffeeMachine' },
      { x: groundStairRightX + 3 * kitchenUnit60 + 16, y: 511, width: 21, depth: 6, height: 1.3, baseHeight: .94, color: '#d7dddc', type: 'applianceDetail' },
      { x: groundStairRightX + 3 * kitchenUnit60 + 75, y: 521, width: 23, depth: 28, height: 1.1, baseHeight: .94, color: '#a7aaa5', type: 'appliance' },

    // Schneidebrett im vorderen Bereich des 90-cm-Arbeitsmoduls.
      { x: groundStairRightX + 3 * kitchenUnit60 + 22, y: 553, width: 70, depth: 34, height: .965, color: '#c4a176', type: 'cuttingBoard' },

      // Apothekerschrank
      { x: groundStairRightX + 5 * kitchenUnit60, y: 505, width: kitchenUnit60 / 2, depth: 78, height: 2.35, color: '#c6b59a', type: 'tallCabinet', name: '30-cm-Apothekerschrank' },


      // HWR-Zugang bündig in der Frontöffnung; gleiche Farbe, ohne sichtbaren Griff.
      { x: groundStairRightX + 5.5 * kitchenUnit60, y: 495+78, width: hwrPassageWidth, depth: 5, height: 2.25, color: '#c6b59a', type: 'hiddenDoor' },
      { x: groundStairRightX + 5.5 * kitchenUnit60, y: 495, width: 5, depth: 80, height: 2.25, color: '#c6b59a', type: 'hiddenDoor' },

    // Waschmaschine und Trockner
      { x: 900, y: 160, width: 78, depth: 78, height: .85, color: '#e8e8e5', type: 'washer', name: 'Waschmaschine' },
      { x: 982, y: 160, width: 78, depth: 78, height: .85, color: '#e8e8e5', type: 'washer', name: 'Trockner' },

    // Bad: Dusche
      { x: 80, y: 160, width: 110, depth: 150, height: .05, color: '#bfe0ea', type: 'shower' },

    // Bad: WC
      { x: 235, y: 160, width: 63, depth: 90, height: .4, color: '#fff', type: 'toilet' },

    // Bad: Waschtisch
      { x: 242, y: 392, width: 130, depth: 57, height: .85, color: '#fff', type: 'vanity', rotation: 90 },
      { x: 318, y: 414, width: 14, depth: 12, baseHeight: .85, height: 1.15, color: '#9da9aa', type: 'faucet' },
      { x: 258, y: 407, width: 130, depth: 25, baseHeight: 1.3, height: 1.95, color: '#e8e4dc', type: 'wallCabinet', rotation: 90, name: 'Spiegelschrank' }
  ],

  upper: [
    // Schlafzimmer: Doppelbett
      { x: 938, y: 302, width: 205, depth: 255, height: .5, color: '#c8d3cc', type: 'bed', rotation: 90 },
      { x: 1128, y: 285, width: 40, depth: 40, height: .45, color: '#c6b59a', type: 'cabinet', rotation: 90, name: 'Nachttisch' },
      { x: 1128, y: 534, width: 40, depth: 40, height: .45, color: '#c6b59a', type: 'cabinet', rotation: 90, name: 'Nachttisch' },
      { x: 920, y: 625, width: 227, depth: 55, height: .9, color: '#b7aa97', type: 'cabinet', rotation: 180, name: 'Kommode' },

    // Kind 1: Bett
            { x: 192, y: 1129, width: 114, depth: 253, height: .5, color: '#9eaf9e', type: 'bed', rotation: 180 },
      { x: 308, y: 1344, width: 38, depth: 38, height: .48, color: '#c6b59a', type: 'cabinet', rotation: 180, name: 'Nachttisch' },
      { x: 265, y: 880, width: 280, depth: 240, height: .035, color: '#ded5c7', accentColor: '#b8a88f', type: 'rug', name: 'Teppich Kind 1' },
      { x: 330, y: 1000, width: 75, depth: 75, height: .45, color: '#b9a58f', type: 'pouf', name: 'Lesesitz' },
      { x: 190, y: 850, width: 65, depth: 165, height: 1.5, color: '#a78d6d', type: 'bookshelf', name: 'Bücherregal' },
      { x: 523, y: 1340, width: 38, depth: 38, height: 1.55, color: '#e8d8ba', type: 'floorLamp' },
      { x: 372, y: 1327, width: 150, depth: 55, height: .75, color: '#b08d65', type: 'desk' },
      { x: 426, y: 1275, width: 42, depth: 40, height: .85, color: '#aabbb0', type: 'chair' },
      
    // Kind 2: Bett
      { x: 590, y: 1129, width: 114, depth: 253, height: .5, color: '#c28e72', type: 'bed', rotation: 180 },
      { x: 708, y: 1344, width: 38, depth: 38, height: .48, color: '#c6b59a', type: 'cabinet', rotation: 180, name: 'Nachttisch' },
      { x: 880, y: 1115, width: 70, depth: 70, height: .5, color: '#c4a176', type: 'coffeeTable', name: 'Maltisch' },
      { x: 750, y: 1090, width: 330, depth: 215, height: .035, color: '#d6cbbb', accentColor: '#bda98f', type: 'rug', name: 'Teppich Kind 2' },
      { x: 765, y: 1180, width: 75, depth: 75, height: .45, color: '#8798aa', type: 'pouf', name: 'Sitzpouf' },
      { x: 1095, y: 1100, width: 65, depth: 180, height: 1.45, color: '#a78d6d', type: 'bookshelf', rotation: 180, name: 'Bücherregal' },
      { x: 765, y: 1287, width: 38, depth: 38, height: 1.6, color: '#e8d8ba', type: 'floorLamp' },
      { x: 833, y: 1327, width: 200, depth: 55, height: .75, color: '#b08d65', type: 'desk' },
      { x: 912, y: 1275, width: 42, depth: 40, height: .85, color: '#aabbb0', type: 'chair' },

    // Bad: Dusche
      { x: 305, y: 200, width: 140, depth: 125, height: .05, color: '#bfe0ea', type: 'shower' },

    // Bad: Badewanne
      { x: 190, y: 615, width: 215, depth: 114, height: .55, color: '#f5f4ef', type: 'bathtub' },

    // Kind 1: Schrank
      { x: 190, y: 757, width: 365, depth: 73, height: 2, color: '#91a394', type: 'wardrobe' },

    // Kind 2: Schrank
      { x: 783, y: 1000, width: 390, depth: 75, height: 2, color: '#8798aa', type: 'wardrobe' },

    // Schlafzimmer: Kleiderschrank

    // Ankleide: Schränke
    { x: upperRoomStartX + 3, y: 700, width: 379, depth: 75, height: 2, color: '#b08d5b', type: 'wardrobe' },
    { x: upperRoomStartX + 3, y: 900, width: 379, depth: 75, height: 2, color: '#b08d5b', type: 'wardrobe', rotation: 180 },

    // Schlafzimmer: Kommode

    // Bad: WC
    { x: 360, y: 355, width: 55, depth: 65, height: .4, color: '#fff', type: 'toilet', rotation: 90 },

    // Bad: Waschtisch und Stauraum
    { x: 305, y: 473, width: 140, depth: 57, height: .85, color: '#e9e2d3', type: 'vanity' },
    { x: 355, y: 481, width: 25, depth: 20, baseHeight: .85, height: 1.15, color: '#9da9aa', type: 'faucet' },
    { x: 445, y: 473, width: 120, depth: 51, height: 1.9, color: '#e8e4dc', type: 'tallCabinet' }
  ]
},
    labels: {
      ground: [
        { text: 'Bad', x: (75 + groundBathroomRight) / 2, y: 330, sub: '2,11 × 2,50 m · 5,3 m²', rect: [75, 158, groundBathroomRight, 485] },
        { text: 'Treppe', x: (groundStairLeftX + groundStairEndX) / 2, y: 290, sub: '2,28 × 2,00 m · 4,6 m²' },
        { text: 'HWR', x: 870, y: 330, sub: '8,8 m²' },
        { text: 'Flur', x: 280, y: 660, sub: '8,5 m²' },
        { text: 'Küche', x: (groundStairRightX + 1088) / 2, y: 640, sub: '4,29 × 2,56 m · 11,0 m²', rect: [groundStairRightX, 503, 1088, 838] },
        { text: 'Wohnen / Essen', x: 580, y: 1100, sub: '7,78 × 4,13 m · 32,1 m²', rect: [75, 838, 1088, 1375] }
      ],
      upper: [
        { text: 'Bad', x: 300, y: 500, sub: '10,7 m²' },
        { text: 'Flur', x: (585 + upperStairRightX) / 2, y: 600, sub: '1,43 × 4,13 m · 5,9 m²', rect: [585, 453, upperStairRightX, 975] },
        { text: 'Schlafzimmer', x: (upperRoomStartX + 1173) / 2, y: 400, sub: '3,05 × 3,80 m · 11,6 m²', rect: [upperRoomStartX, 200, 1173, 682] },
        { text: 'Ankleide', x: (upperRoomStartX + 1173) / 2, y: 830, sub: '3,05 × 2,16 m · 6,6 m²', rect: [upperRoomStartX, 702, 1173, 975] },
        { text: 'Kind 1', x: 380, y: 1050, sub: '2,97 × 4,96 m · 14,7 m²', rect: [190, 755, 565, 1382] },
        { text: 'Kind 2', x: 880, y: 1200, sub: '4,65 × 3,06 m · 14,2 m²', rect: [585, 995, 1173, 1382] }
      ]
    },
    windows: {
      ground: [
        { x: 28, y: 348, width: 47, depth: 109, sill: .9, height: 1.38 },
        { x: 193, y: 1375, width: 230, depth: 47, sill: 0, height: 2.2 }, // Hohe Festverglasung, keine Tür
        { x: 715, y: 1375, width: 230, depth: 47, sill: .9, height: 1.38 },
        { x: 1088, y: 592, width: 47, depth: 113, sill: 0, height: 2.2 },
        { x: 1088, y: 1003, width: 47, depth: 252, sill: 0, height: 2.2 }
      ],
      upper: [
        { x: 550, y: 154, width: 145, depth: 46, sill: .9, height: 1.3 },
        { x: 810, y: 154, width: 223, depth: 46, sill: .9, height: 1.38 },
        { x: 305, y: 1382, width: 223, depth: 46, sill: .9, height: 1.38 },
        { x: 810, y: 1382, width: 223, depth: 46, sill: .9, height: 1.38 },
        { x: 143, y: 315, width: 47, depth: 182, sill: .9, height: 1.38 },
        { x: 1173, y: 760, width: 46, depth: 107, sill: .1, height: 1.35 }
      ]
    },
    walls: {
      ground: [
        { x: 28, y: 112, width: 1107, depth: groundOuterWallThickness, openings: [], outer: true },
        { x: 28, y: 1375, width: 1107, depth: groundOuterWallThickness, openings: [opening(193, 230, 0, 2.2), opening(715, 230, .9, 2.28)], outer: true },
        { x: 28, y: 158, width: groundOuterWallThickness, depth: 1217, openings: [opening(348, 109, .9, 2.28), opening(595, 115, 0, 2.1)], outer: true },
        { x: 1088, y: 158, width: groundOuterWallThickness, depth: 1217, openings: [opening(592, 113, 0, 2.2), opening(1003, 252, 0, 2.2)], outer: true },
        { x: groundBathroomRight, y: 158, width: groundInnerWallThickness, depth: 345, openings: [] },
        { x: 75, y: 485, width: groundStairLeftX - 75, depth: groundInnerWallThickness, openings: [opening(95, 115)] },
        { x: groundStairDividerX, y: 290, width: groundInnerWallThickness, depth: 548, openings: [opening(597, 115, 0, 2.05)] },
        { x: groundStairRightX, y: 485, width: 1088 - groundStairRightX, depth: groundInnerWallThickness, openings: [opening(hwrPassageStart, hwrPassageWidth)] },
        { x: 75, y: 820, width: groundStairRightX - 75, depth: groundInnerWallThickness, openings: [] }
      ],
      upperOuter: [
        { x: 143, y: 154, width: 1076, depth: upperOuterWallThickness, openings: [opening(550, 145, .9, 2.2), opening(810, 223, .9, 2.28)], outer: true, upper: true },
        { x: 143, y: 1382, width: 1076, depth: upperOuterWallThickness, openings: [opening(305, 223, .9, 2.28), opening(810, 223, .9, 2.28)], outer: true, upper: true },
        { x: 143, y: 200, width: upperOuterWallThickness, depth: 1182, openings: [opening(315, 182, .9, 2.28)], outer: true, upper: true },
        { x: 1173, y: 200, width: upperOuterWallThickness, depth: 1182, openings: [opening(760, 107, .1, 1.45)], outer: true, upper: true }
      ],
      upperInner: [
        { x: upperBathroomRight, y: 200, width: upperInnerWallThickness, depth: 255, openings: [] },
        { x: upperBathroomDividerX, y: 453, width: 272, depth: upperInnerWallThickness, openings: [] },
        { x: 565, y: 473, width: upperInnerWallThickness, depth: 909, openings: [opening(595, 115), opening(843, 114)] },
        { x: 190, y: 735, width: 375, depth: upperInnerWallThickness, openings: [] },
        { x: upperStairRightX, y: 200, width: upperInnerWallThickness, depth: 775, openings: [opening(555, 113), opening(upperDressingDoorStart, upperDressingDoorWidth)] },
        { x: upperRoomStartX, y: 682, width: 1173 - upperRoomStartX, depth: upperInnerWallThickness, openings: [] },
        { x: 585, y: 975, width: 588, depth: upperInnerWallThickness, openings: [opening(598, 114)] }
      ]
    },
    doors: {
      ground: [
        { axis: 'vertical', fixed: 28 + groundOuterWallThickness, start: 595, width: 115, hinge: 'start', swing: 1 },
        { axis: 'horizontal', fixed: 485, start: 95, width: 115, hinge: 'start', swing: -1 },
        { axis: 'vertical', fixed: groundStairDividerX + groundInnerWallThickness / 2, start: 597, width: 115, hinge: 'start', swing: 1 },
        { axis: 'horizontal', fixed: 485, start: hwrPassageStart, width: hwrPassageWidth, hinge: 'end', swing: -1 }
      ],
      upper: [
        { axis: 'vertical', fixed: 565 + upperInnerWallThickness / 2, start: 595, width: 115, hinge: 'start', swing: -1 },
        { axis: 'vertical', fixed: 565 + upperInnerWallThickness / 2, start: 843, width: 114, hinge: 'start', swing: -1 },
        { axis: 'vertical', fixed: upperStairRightX + upperInnerWallThickness / 2, start: 555, width: 113, hinge: 'start', swing: 1 },
        { axis: 'vertical', fixed: upperStairRightX + upperInnerWallThickness / 2, start: upperDressingDoorStart, width: upperDressingDoorWidth, hinge: 'start', swing: 1 },
        { axis: 'horizontal', fixed: 975 + upperInnerWallThickness / 2, start: 598, width: 114, hinge: 'start', swing: 1 }
      ]
    },
    stairs: {
      steps: 8,
      height: 1.35,
      treadThickness: 0.12,
      leftStartX: groundStairLeftX,
      runWidth: groundStairRunWidth,
      rightStartX: groundStairRightX,
      endX: groundStairEndX
    },
    // Erste-Person-Positionen: Grundriss-Pixel (x, y), Blickrichtung (yaw in Grad)
    // und Stockwerk. yaw 0 blickt nach Norden; positive Werte drehen im Uhrzeigersinn.
    interiorViews: {
      wohnen: { floor: 'ground', x: 430, y: 1250, yaw: -90 },
      kueche: { floor: 'ground', x: 850, y: 650, yaw: 180 },
      badEg: { floor: 'ground', x: 220, y: 330, yaw: 135 },
      flurEg: { floor: 'ground', x: 280, y: 650, yaw: 225 },
      hwr: { floor: 'ground', x: 870, y: 330, yaw: 180 },
      schlafzimmer: { floor: 'upper', x: 820, y: 450, yaw: -90 },
      badOg: { floor: 'upper', x: 330, y: 575, yaw: 0 },
      kind1: { floor: 'upper', x: 380, y: 1050, yaw: 225 },
      kind2: { floor: 'upper', x: 880, y: 1200, yaw: 225 },
      ankleide: { floor: 'upper', x: 970, y: 830, yaw: 180 }
    },
    roof: {
      width: 8.5,
      overhang: .4,
      lengthZ: 10.87,
      thickness: .14,
      ridgeHeightOffset: .05,
      material: '#b5543a'
    },
    ceiling: {
      x: 143 + upperOuterWallThickness,
      y: 154 + upperOuterWallThickness,
      width: 1173 - (143 + upperOuterWallThickness),
      depth: 1382 - (154 + upperOuterWallThickness),
      thickness: .15
    }
  };
})();
