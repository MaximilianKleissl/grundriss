// Dimensions shared by all room files.
// All lengths are in metres in floor-local coordinates: the origin is each
// floor's outer top-left corner, so both floors share one convention.

// Materials
const tile = HAUS_THEME.neutrals.tile;
const oakVinyl = HAUS_THEME.oak.floor;

// Wall thicknesses
const outerWallThickness = 0.36;
const innerWallThickness = 0.16;

// Shared plan coordinates (metres)
const groundOuterLeftX = 0;
const groundOuterTopY = 0;
const groundInnerLeftX = 0.36;
const groundInnerTopY = 0.35;
const groundInnerRightX = 8.14;
const groundInnerBottomY = 9.7;
const groundOuterRightX = 8.5;
const groundOuterBottomY = 10.06;
const groundBadWallY = 2.86;
const groundHallTopY = 3;
const groundLivingTopY = 5.58;

const upperOuterLeftX = 0;
const upperOuterTopY = 0;
const upperInnerLeftX = 0.37;
const upperInnerTopY = 0.36;
const upperInnerRightX = 8.14;
const upperInnerBottomY = 9.7;
const upperOuterRightX = 8.5;
const upperOuterBottomY = 10.06;
const upperPartitionWallX = 3.33;
const upperPartitionInnerX = 3.49;
const upperBadWallTopY = 2.36;
const upperBadWallBottomY = 2.52;
const upperAnkleideWallY = 4.17;
const upperAnkleideTopY = 4.33;
const upperKind1WallY = 4.59;
const upperKind1TopY = 4.75;
const upperKind2WallY = 6.49;
const upperKind2TopY = 6.64;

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
const hallwayWardrobeY = 5.44 - hallwayWardrobeDepth;
const hallwayWardrobeNicheX = hallwayWardrobeX + hallwayWardrobeLeftWidth;
const hallwayWardrobeRightX = hallwayWardrobeNicheX + hallwayWardrobeNicheWidth;
const hallwayWardrobeUpperGap = 0.03;
const hallwayWardrobeUpperWidth = (hallwayWardrobeNicheWidth - hallwayWardrobeUpperGap) / 2;

// Kitchen and utility room
const kitchenUnit60 = 0.6;
const kitchenUnit90 = 0.9;
const kitchenWorktopWidth = 3 * kitchenUnit60;
const kitchenHobWidth = 0.5;
const hwrPassageStart = groundStairRightX + 5.5 * kitchenUnit60 + 0.04;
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
const kitchenIslandStartX = 8.12 - kitchenIslandWidth;
const kitchenIslandCounterOverhang = 0.25;

// Kitchen island seats (seat size ~0.25 m, span ~1 m)
const kitchenIslandSeatSize = 0.25;
const kitchenIslandSeatCount = 2;
const kitchenIslandSeatSpacing = 0.18;
const kitchenIslandSeatX =
  kitchenIslandStartX +
  compactKitchenIslandWidth +
  kitchenIslandCounterOverhang +
  0.1 -
  kitchenIslandSeatSize / 2;
const kitchenIslandSeatStartY =
  4.58 +
  (1 -
    kitchenIslandSeatCount * kitchenIslandSeatSize -
    (kitchenIslandSeatCount - 1) * kitchenIslandSeatSpacing) /
    2;

// Upper floor
const upperBathroomWidth = 2.11;
const upperBathroomRight = upperInnerLeftX + upperBathroomWidth;
const upperBathroomDoorStart = 2.73;
const upperStairLeftX = upperBathroomRight + innerWallThickness;
const upperStairDividerX = upperStairLeftX + 1.06;
const upperStairRightX = upperStairLeftX + 2.28;
const upperRoomStartX = upperStairRightX + innerWallThickness;
const upperDressingDoorWidth = 0.89;
const upperDressingDoorStart = (upperAnkleideTopY + upperKind2WallY - upperDressingDoorWidth) / 2;

// Upper-floor windows on the gable walls near the terrace (upper plan scale)
const upperTerraceWindowY = 6.71;
const upperTerraceWindowDepth = 1.99;

// Doors and openings
const opening = (start, width, bottom = 0, top = 2.05) => ({
  start,
  width,
  bottom,
  top,
});
const entranceDoorLeafWidth = 1;
const entranceGlassPanelWidth = 0.4;
const entranceDoorWidth = entranceDoorLeafWidth + entranceGlassPanelWidth;
const entranceDoorStart = 3.71 + (0.88 - entranceDoorWidth) / 2;
const terraceDoorWidth = kitchenUnit90;
const terraceKitchenDoorStart = 3.69;
const terraceDiningDoorStart = 6.84;
const terraceDiningOpeningWidth = 1.94;
