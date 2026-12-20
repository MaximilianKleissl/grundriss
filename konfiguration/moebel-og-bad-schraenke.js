window.HAUS_KONFIGURATION.furniture.upper.push(
    // Bad: Dusche
    {
      x: 190,
      y: 735 - 0.9 * upperScale,
      width: 1.2 * upperScale,
      depth: 0.9 * upperScale,
      height: 0.05,
      color: "#bfe0ea",
      type: "shower",
    },

    // Bad: Badewanne
    {
      x: 190,
      y: 200,
      width: upperBathroomWidth,
      depth: 0.9 * upperScale,
      height: 0.55,
      color: "#f5f4ef",
      type: "bathtub",
    },

    // Kind 1: Schrank
    {
      x: 190,
      y: 757,
      width: 365,
      depth: 73,
      height: 2,
      color: "#91a394",
      type: "wardrobe",
    },

    // Kind 2: Schrank
    {
      x: 783,
      y: 1000,
      width: 390,
      depth: 75,
      height: 2,
      color: "#8798aa",
      type: "wardrobe",
    },

    // Schlafzimmer: Kleiderschrank

    // Ankleide: Schränke
    {
      x: upperRoomStartX + 3,
      y: 700,
      width: 379,
      depth: 60,
      height: 2,
      color: "#b08d5b",
      type: "wardrobe",
    },
    {
      x: upperRoomStartX + 3,
      y: 920,
      width: 379,
      depth: 60,
      height: 2,
      color: "#b08d5b",
      type: "wardrobe",
      rotation: 180,
    },

    // Schlafzimmer: Kommode

    // Bad: WC
    {
      x: 360,
      y: 355,
      width: 55,
      depth: 65,
      height: 0.4,
      color: "#fff",
      type: "toilet",
      rotation: 90,
    },

    // Bad: Waschtisch und Stauraum
    {
      x: 325,
      y: 473,
      width: 140,
      depth: 57,
      height: 0.85,
      color: "#e9e2d3",
      type: "vanity",
    },
    {
      x: 395,
      y: 481,
      width: 25,
      depth: 20,
      baseHeight: 0.85,
      height: 1.15,
      color: "#9da9aa",
      type: "faucet",
    },
    {
      x: 465,
      y: 473,
      width: 100,
      depth: 51,
      height: 2.5,
      color: "#e8e4dc",
      type: "tallCabinet",
    },
);
