window.HAUS_KONFIGURATION.furniture.ground.push(
    // Apothekerschrank
    {
      x: groundStairRightX + 5 * kitchenUnit60,
      y: 505,
      width: kitchenUnit60 / 2,
      depth: 78,
      height: 2.5,
      color: "#c6b59a",
      type: "tallCabinet",
      name: "30-cm-Apothekerschrank",
    },

    // HWR-Zugang bündig in der Frontöffnung; gleiche Farbe, ohne sichtbaren Griff.
    {
      x: groundStairRightX + 5.5 * kitchenUnit60,
      y: 495 + 78,
      width: hwrPassageWidth,
      depth: 5,
      height: 2.25,
      color: "#c6b59a",
      type: "hiddenDoor",
    },
    {
      x: groundStairRightX + 5.5 * kitchenUnit60,
      y: 495,
      width: 5,
      depth: 80,
      height: 2.25,
      color: "#c6b59a",
      type: "hiddenDoor",
    },
    {
      x: hwrPassageStart,
      y: 505,
      width: hwrPassageWidth,
      depth: 62,
      baseHeight: 2.25,
      height: 2.5,
      color: "#c6b59a",
      type: "wallCabinet",
      name: "Hochschrank über HWR-Tür",
    },

    // Waschmaschine und Trockner
    {
      x: 900,
      y: 160,
      width: 78,
      depth: 78,
      height: 0.85,
      color: "#e8e8e5",
      type: "washer",
      name: "Waschmaschine",
    },
    {
      x: 982,
      y: 160,
      width: 78,
      depth: 78,
      height: 0.85,
      color: "#e8e8e5",
      type: "washer",
      name: "Trockner",
    },

    // Bad: Dusche
    {
      x: 80,
      y: 160,
      width: 110,
      depth: 150,
      height: 0.05,
      color: "#bfe0ea",
      type: "shower",
    },

    // Bad: WC
    {
      x: 235,
      y: 160,
      width: 63,
      depth: 90,
      height: 0.4,
      color: "#fff",
      type: "toilet",
    },

    // Bad: Waschtisch
    {
      x: 242,
      y: 392,
      width: 130,
      depth: 57,
      height: 0.85,
      color: "#fff",
      type: "vanity",
      rotation: 90,
    },
    {
      x: 318,
      y: 414,
      width: 14,
      depth: 12,
      baseHeight: 0.85,
      height: 1.15,
      color: "#9da9aa",
      type: "faucet",
    },
    {
      x: 258,
      y: 407,
      width: 130,
      depth: 25,
      baseHeight: 1.3,
      height: 1.95,
      color: "#e8e4dc",
      type: "wallCabinet",
      rotation: 90,
      name: "Spiegelschrank",
    },
);
