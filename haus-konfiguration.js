const tile = HAUS_THEME.neutrals.tile;
const oakVinyl = HAUS_THEME.oak.floor;
const groundScale = 130.2;
const upperScale = 126.6;
const groundOuterWallThickness = 0.36 * groundScale;
const groundInnerWallThickness = 0.16 * groundScale;
const upperOuterWallThickness = 0.36 * upperScale;
const upperInnerWallThickness = 0.16 * upperScale;
const groundBathroomWidth = 2.11 * groundScale;
const groundBathroomRight = 75 + groundBathroomWidth;
const groundStairRunWidth = 1.06 * groundScale;
const groundStairLeftX = groundBathroomRight + groundInnerWallThickness;
const groundStairDividerX = groundStairLeftX + groundStairRunWidth;
const groundStairRightX = groundStairDividerX + groundInnerWallThickness;
const groundStairEndX = groundStairRightX + groundStairRunWidth;
const hallwayWardrobeX = 75;
const hallwayWardrobeLeftWidth = 0.9 * groundScale;
const hallwayWardrobeNicheWidth = 1.53 * groundScale;
const hallwayWardrobeRightWidth = 0.9 * groundScale;
const hallwayWardrobeDepth = 0.6 * groundScale;
const hallwayWardrobeY = 820 - hallwayWardrobeDepth;
const hallwayWardrobeNicheX = hallwayWardrobeX + hallwayWardrobeLeftWidth;
const hallwayWardrobeRightX =
  hallwayWardrobeNicheX + hallwayWardrobeNicheWidth;
const hallwayWardrobeUpperGap = 4;
const hallwayWardrobeUpperWidth =
  (hallwayWardrobeNicheWidth - hallwayWardrobeUpperGap) / 2;
const kitchenUnit60 = 0.6 * groundScale;
const kitchenUnit90 = 0.9 * groundScale;
const hwrPassageStart = groundStairRightX + 5.5 * kitchenUnit60 + 5;
const hwrPassageWidth = kitchenUnit90;
const kitchenWorktopWidth = 3 * kitchenUnit60;
const kitchenIslandModules = [
  kitchenUnit90,
  kitchenUnit90,
  kitchenUnit60,
  kitchenUnit60,
];
const compactKitchenIslandModules = kitchenIslandModules.slice(0, -1);
const kitchenIslandWidth = kitchenIslandModules.reduce(
  (total, width) => total + width,
  0,
);
const compactKitchenIslandWidth = compactKitchenIslandModules.reduce(
  (total, width) => total + width,
  0,
);
const kitchenIslandStartX = 1085 - kitchenIslandWidth;
const kitchenIslandSeatSize = 32;
const kitchenIslandSeatCount = 2;
const kitchenIslandSeatSpacing = 24;
const kitchenIslandCounterOverhang = 0.25 * groundScale;
const kitchenIslandSeatX = kitchenIslandStartX + compactKitchenIslandWidth +
  kitchenIslandCounterOverhang + 0.1 * groundScale - kitchenIslandSeatSize / 2;
const kitchenIslandSeatStartY = 708 +
  (130 - kitchenIslandSeatCount * kitchenIslandSeatSize -
    (kitchenIslandSeatCount - 1) * kitchenIslandSeatSpacing) / 2;
const kitchenHobWidth = 0.5 * groundScale;
const upperBathroomWidth = 2.11 * upperScale;
const upperBathroomRight = 190 + upperBathroomWidth;
const upperBathroomDoorStart = 500;
const upperStairLeftX = upperBathroomRight + upperInnerWallThickness;
const upperStairDividerX = upperStairLeftX + 1.06 * upperScale;
const upperStairRightX = upperStairLeftX + 2.28 * upperScale;
const upperRoomStartX = upperStairRightX + upperInnerWallThickness;
const upperDressingDoorWidth = 113;
const upperDressingDoorStart = (702 + 975 - upperDressingDoorWidth) / 2;
const entranceDoorLeafWidth = 1.0 * groundScale;
const entranceGlassPanelWidth = 0.4 * groundScale;
const entranceDoorWidth = entranceDoorLeafWidth + entranceGlassPanelWidth;
const entranceDoorStart = 595 + (115 - entranceDoorWidth) / 2;
const opening = (start, width, bottom = 0, top = 2.05) => ({
  start,
  width,
  bottom,
  top,
});
const garageAccessDoorWidth = kitchenUnit90;
const garageAccessDoorStart = 870 - garageAccessDoorWidth / 2;
const terraceKitchenDoorStart = 592;
const terraceDiningDoorStart = 1003;
const terraceDiningOpeningWidth = 252;
const terraceDoorWidth = kitchenUnit90;
const siteFeatures = {
  garage: {
    width: 6,
    depth: 3.5,
    height: 2.5,
    doorWidth: 2.5,
    accessDoorHeight: 2.1,
    accessDoorStart: garageAccessDoorStart,
    accessDoorWidth: garageAccessDoorWidth,
  },
  terrace: {
    width: 5,
    length: 8,
    steps: { count: 4, depth: 0.3, width: 2 },
  },
  beachVolleyball: {
    x: 0.6,
    z: 8.4,
    width: 6,
    length: 12,
    rotation: 90,
    netHeight: 2.2,
  },
  bungalow: { width: 8, length: 17, eavesHeight: 3, roofRise: 1.8, gapBehind: 20, boundaryGap: 2, terraceWidth: 5, terraceDepth: 3, wallColor: HAUS_THEME.walls.exterior, roofColor: HAUS_THEME.walls.roof },
  cellar: {
    depth: 2.5,
    floorThickness: 0.18,
    windows: [
      { x: 200, y: 112, width: 150, depth: 47, sill: 1.6, height: 0.6, fixed: false },
      { x: 800, y: 112, width: 150, depth: 47, sill: 1.6, height: 0.6, fixed: false },
      { x: 350, y: 1375, width: 150, depth: 47, sill: 1.6, height: 0.6, fixed: false },
      { x: 800, y: 1375, width: 150, depth: 47, sill: 1.6, height: 0.6, fixed: false },
      { x: 28, y: 600, width: 47, depth: 150, sill: 1.6, height: 0.6, fixed: false },
      { x: 1088, y: 900, width: 47, depth: 150, sill: 1.6, height: 0.6, fixed: false },
    ],
  },
  neighbors: {
    propertyWidth: 12,
    houseWidth: 8.5,
    houseLength: 10.07,
    streetSetback: 3,
    eavesHeight: 3,
    heightIncrease: 3,
    roofRise: 1.9,
    rearBoundaryWallHeight: 4,
    rearBoundaryWallThickness: 0.2,
    drivewaySideBoundaryWallHeight: 1,
    houses: {
      terraceSide: { wallColor: HAUS_THEME.walls.exterior, roofColor: HAUS_THEME.walls.roof },
      drivewaySide: { wallColor: HAUS_THEME.walls.exterior, roofColor: HAUS_THEME.walls.roof },
    },
  },
  garden: {
    tree: { x: -6.8, z: 8.2 },
    hedge: { x: -9.25, startZ: 2.5, spacing: 2.25, count: 6 },
    streetHedge: {
      z: 0.55,
      inset: 1,
      spacing: 0.9,
      scale: 2,
      baseHeight: 0.18,
      drivewayOpeningWidth: 3.5,
    },
    frontBorder: { x: -8.8, z: 8, width: 1.6, length: 13.6, flowerCount: 9 },
    terraceBed: { width: 1.1, length: 6.1, offset: 0.35, grassCount: 9, flowerCount: 5 },
    pathLights: [3, 7, 11, 15, 24.5],
    rearHedge: { startX: -1.75, width: 8.5, depth: 0.9, height: 2, zOffset: 0.7 },
  },
  fence: { height: 1.8, postSpacing: 2.05, color: HAUS_THEME.oak.surface },
};

window.HAUS_KONFIGURATION = {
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
    beachVolleyball: [
      { id: "without-beach-volleyball", label: "Ohne Beachvolleyballfeld", enabled: false },
      { id: "with-beach-volleyball", label: "Beachvolleyballfeld", enabled: true },
    ],
  },
};
window.HAUS_KONFIGURATION.floors = { ground: [], upper: [] };
window.HAUS_KONFIGURATION.furniture = { ground: [], upper: [] };
window.HAUS_KONFIGURATION.labels = { ground: [], upper: [] };
window.HAUS_KONFIGURATION.windows = { ground: [], upper: [] };
window.HAUS_KONFIGURATION.doors = { ground: [], upper: [] };
window.HAUS_KONFIGURATION.interiorViews = {};
