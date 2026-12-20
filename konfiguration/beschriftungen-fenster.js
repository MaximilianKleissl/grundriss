window.HAUS_KONFIGURATION.labels = {
  ground: [
    {
      text: "Bad",
      x: (75 + groundBathroomRight) / 2,
      y: 330,
      sub: "2,11 × 2,50 m · 5,3 m²",
      rect: [75, 158, groundBathroomRight, 485],
    },
    {
      text: "Treppe",
      x: (groundStairLeftX + groundStairEndX) / 2,
      y: 290,
      sub: "2,28 × 2,00 m · 4,6 m²",
    },
    { text: "HWR", x: 870, y: 330, sub: "8,8 m²" },
    { text: "Flur", x: 280, y: 660, sub: "8,5 m²" },
    {
      text: "Küche",
      x: (groundStairRightX + 1088) / 2,
      y: 640,
      sub: "4,29 × 2,56 m · 11,0 m²",
      rect: [groundStairRightX, 503, 1088, 838],
    },
    {
      text: "Wohnen / Essen",
      x: 580,
      y: 1100,
      sub: "7,78 × 4,13 m · 32,1 m²",
      rect: [75, 838, 1088, 1375],
    },
  ],
  upper: [
    { text: "Bad", x: 300, y: 500, sub: "10,7 m²" },
    {
      text: "Flur",
      x: (585 + upperStairRightX) / 2,
      y: 600,
      sub: "1,43 × 4,13 m · 5,9 m²",
      rect: [585, 453, upperStairRightX, 975],
    },
    {
      text: "Schlafzimmer",
      x: (upperRoomStartX + 1173) / 2,
      y: 400,
      sub: "3,05 × 3,80 m · 11,6 m²",
      rect: [upperRoomStartX, 200, 1173, 682],
    },
    {
      text: "Ankleide",
      x: (upperRoomStartX + 1173) / 2,
      y: 830,
      sub: "3,05 × 2,16 m · 6,6 m²",
      rect: [upperRoomStartX, 702, 1173, 975],
    },
    {
      text: "Kind 1",
      x: 380,
      y: 1050,
      sub: "2,97 × 4,96 m · 14,7 m²",
      rect: [190, 755, 565, 1382],
    },
    {
      text: "Kind 2",
      x: 880,
      y: 1200,
      sub: "4,65 × 3,06 m · 14,2 m²",
      rect: [585, 995, 1173, 1382],
    },
  ],
};
window.HAUS_KONFIGURATION.windows = {
  ground: [
    { x: 28, y: 348, width: 47, depth: 109, sill: 0.9, height: 1.38 }, // Bad EG
    { x: 218, y: 1375, width: 220, depth: 47, sill: 0.4, height: 1.6 }, // Wohnzimmer, Sitzfenster zur Straße
    { x: 715, y: 1375, width: 220, depth: 47, sill: 0.4, height: 1.6 }, // Wohnen/Essen zur Straße
    {
      x: 1088,
      y: terraceDiningDoorStart + terraceDoorWidth,
      width: 47,
      depth: terraceDiningOpeningWidth - terraceDoorWidth,
      sill: 0,
      height: 2.2,
    }, // Essbereich, feste Verglasung neben der Terrassentür
  ],
  upper: [
    { x: 600, y: 154, width: 145, depth: 46, sill: 0.3, height: 2.2 }, // Treppenhaus
    // { x: 810, y: 154, width: 223, depth: 46, sill: 0.9, height: 1.38 }, Schlafzimmer hinten
    { x: 1173, y: 235, width: 46, depth: 207, sill: 1.2, height: 0.5 }, // Schlafzimmer, Nachbarseite
    { x: 1173, y: terraceDiningDoorStart + 0 * terraceDoorWidth, width: 46, depth: terraceDiningOpeningWidth, sill: 1.2, height: 0.5 }, // Kinderzimmer nachbarn
    { x: 123, y: terraceDiningDoorStart + 0 * terraceDoorWidth, width: 46, depth: terraceDiningOpeningWidth, sill: 1.2, height: 0.5 }, // Kinderzimmer nachbarn
    { x: 365, y: 1382, width: 140, depth: 46, sill: 0.9, height: 1.38 }, // Kind 1
    { x: 850, y: 1382, width: 140, depth: 46, sill: 0.9, height: 1.38 }, // Kind 2
    { x: 123, y: 315, width: 47, depth: 182, sill: 1.2, height: 0.5 }, // Bad OG
    { x: 1173, y: 785, width: 46, depth: 107, sill: 1.2, height: 0.5 }, // Ankleidezimmer
  ],
};
