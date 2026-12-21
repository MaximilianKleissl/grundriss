// Dimensions shared by all room files.
// All lengths are in metres, measured in each floor's plan coordinate space
// (the origin offset lives in haus-konfiguration.js `factors`).

// Materials
const tile = HAUS_THEME.neutrals.tile;
const oakVinyl = HAUS_THEME.oak.floor;

// Wall thicknesses
const outerWallThickness = 0.36;
const innerWallThickness = 0.16;

// Shared plan coordinates (metres)
const groundOuterLeftX = 0.2151;
const groundOuterTopY = 0.8602;
const groundInnerLeftX = 0.576;
const groundInnerTopY = 1.2135;
const groundInnerRightX = 8.3564;
const groundInnerBottomY = 10.5607;
const groundBadWallY = 3.725;
const groundHallTopY = 3.8633;
const groundLivingTopY = 6.4363;

const upperOuterLeftX = 1.1295;
const upperOuterTopY = 1.2164;
const upperInnerLeftX = 1.5008;
const upperInnerTopY = 1.5798;
const upperInnerRightX = 9.2654;
const upperInnerBottomY = 10.9163;
const upperPartitionWallX = 4.4629;
const upperPartitionInnerX = 4.6209;
const upperBadWallTopY = 3.5782;
const upperBadWallBottomY = 3.7362;
const upperAnkleideWallY = 5.387;
const upperAnkleideTopY = 5.545;
const upperKind1WallY = 5.8057;
const upperKind1TopY = 5.9637;
const upperKind2WallY = 7.7014;
const upperKind2TopY = 7.8594;

// Ground floor: bathroom and stairs
const groundBathroomWidth = 2.11;
const groundBathroomRight = groundInnerLeftX + groundBathroomWidth;
const groundStairRunWidth = 1.06;
const groundStairLeftX = groundBathroomRight + innerWallThickness;
const groundStairDividerX = groundStairLeftX + groundStairRunWidth;
const groundStairRightX = groundStairDividerX + innerWallThickness;
const groundStairEndX = groundStairRightX + groundStairRunWidth;

// Ground floor: hallway wardrobe
const hallwayWardrobeX = groundInnerLeftX;
const hallwayWardrobeLeftWidth = 0.9;
const hallwayWardrobeNicheWidth = 1.53;
const hallwayWardrobeRightWidth = 0.9;
const hallwayWardrobeDepth = 0.6;
const hallwayWardrobeY = 6.298 - hallwayWardrobeDepth;
const hallwayWardrobeNicheX = hallwayWardrobeX + hallwayWardrobeLeftWidth;
const hallwayWardrobeRightX = hallwayWardrobeNicheX + hallwayWardrobeNicheWidth;
const hallwayWardrobeUpperGap = 0.0307;
const hallwayWardrobeUpperWidth = (hallwayWardrobeNicheWidth - hallwayWardrobeUpperGap) / 2;

// Kitchen and utility room
const kitchenUnit60 = 0.6;
const kitchenUnit90 = 0.9;
const kitchenWorktopWidth = 3 * kitchenUnit60;
const kitchenHobWidth = 0.5;
const hwrPassageStart = groundStairRightX + 5.5 * kitchenUnit60 + 0.0384;
const hwrPassageWidth = kitchenUnit90;

// Kitchen island
const kitchenIslandModules = [
  kitchenUnit90,
  kitchenUnit90,
  kitchenUnit60,
  kitchenUnit60,
];
const compactKitchenIslandModules = kitchenIslandModules.slice(0, -1);
const [kitchenIslandWidth, compactKitchenIslandWidth] = [
  kitchenIslandModules,
  compactKitchenIslandModules,
].map((modules) => modules.reduce((total, width) => total + width, 0));
const kitchenIslandStartX = 8.3333 - kitchenIslandWidth;
const kitchenIslandCounterOverhang = 0.25;

// Kitchen island seats (seat size ~0.25 m, span ~1 m)
const kitchenIslandSeatSize = 0.2458;
const kitchenIslandSeatCount = 2;
const kitchenIslandSeatSpacing = 0.1843;
const kitchenIslandSeatX =
  kitchenIslandStartX +
  compactKitchenIslandWidth +
  kitchenIslandCounterOverhang +
  0.1 -
  kitchenIslandSeatSize / 2;
const kitchenIslandSeatStartY =
  5.437 +
  (1 -
    kitchenIslandSeatCount * kitchenIslandSeatSize -
    (kitchenIslandSeatCount - 1) * kitchenIslandSeatSpacing) /
    2;

// Upper floor
const upperBathroomWidth = 2.11;
const upperBathroomRight = upperInnerLeftX + upperBathroomWidth;
const upperBathroomDoorStart = 3.9494;
const upperStairLeftX = upperBathroomRight + innerWallThickness;
const upperStairDividerX = upperStairLeftX + 1.06;
const upperStairRightX = upperStairLeftX + 2.28;
const upperRoomStartX = upperStairRightX + innerWallThickness;
const upperDressingDoorWidth = 0.8926;
const upperDressingDoorStart = (upperAnkleideTopY + upperKind2WallY - upperDressingDoorWidth) / 2;

// Upper-floor windows on the gable walls near the terrace (upper plan scale)
const upperTerraceWindowY = 7.9226;
const upperTerraceWindowDepth = 1.9905;

// Doors and openings
const opening = (start, width, bottom = 0, top = 2.05) => ({
  start,
  width,
  bottom,
  top,
});
const entranceDoorLeafWidth = 1.0;
const entranceGlassPanelWidth = 0.4;
const entranceDoorWidth = entranceDoorLeafWidth + entranceGlassPanelWidth;
const entranceDoorStart = 4.5699 + (0.8833 - entranceDoorWidth) / 2;
const terraceDoorWidth = kitchenUnit90;
const terraceKitchenDoorStart = 4.5469;
const terraceDiningDoorStart = 7.7035;
const terraceDiningOpeningWidth = 1.9355;
