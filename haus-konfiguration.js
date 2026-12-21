// Assembles the global configuration.
// Requires theme.js, konfiguration/masse.js and konfiguration/aussenanlagen.js.
window.HAUS_KONFIGURATION = (() => {
  // Filled by the room files in konfiguration/.
  const perFloor = () => ({ ground: [], upper: [] });

  return {
    factors: {
      ground: { ox: 28, oy: 112, s: groundScale, y: 0 },
      upper: { ox: 143, oy: 154, s: upperScale, y: 2.7 },
    },
    solarSite: { latitude: 51, longitude: 10, timeOffsetHours: -3 },
    plot: {
      length: 29.1,
      widthAtStreet: 21.1,
      widthAtRear: 20.5,
      sideSetback: 4,
      rearSetback: 0,
      walkwayWidth: 3.5,
      frontRoadLength: 6,
      slope: 0.07,
      rotation: 45,
      houseRotation: 180,
      houseWidth: 8.5,
      houseLength: 10.07,
    },
    siteFeatures,
    variants: {
      garage: [
        { id: "without-garage", label: "Ohne Garage", enabled: false, houseShiftZ: 0.5 },
        { id: "with-garage", label: "Mit Garage", enabled: true, houseShiftZ: 0 },
      ],
      cellar: [
        { id: "without-cellar", label: "Ohne Keller", enabled: false, exposedHeight: 0 },
        { id: "with-cellar", label: "Mit Keller", enabled: true, exposedHeight: 0.2 },
      ],
      kitchenIsland: [
        { id: "standard", label: "Kücheninsel", enabled: false },
        { id: "with-seat", label: "Kücheninsel mit Sitzplatz", enabled: true },
      ],
    },
    floors: perFloor(),
    furniture: perFloor(),
    labels: perFloor(),
    windows: perFloor(),
    doors: perFloor(),
    interiorViews: {},
  };
})();