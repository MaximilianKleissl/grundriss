// Plan dimensions shared by all room files.
// Lengths are plan units; "<metres> * scale" converts from metres.

// Materials
const tile = HAUS_THEME.neutrals.tile;
const oakVinyl = HAUS_THEME.oak.floor;

// Scales and walls
const groundScale = 130.2;
const upperScale = 126.6;
const outerWallThickness = 0.36 * groundScale;
const innerWallThickness = 0.16 * groundScale;

// Shared plan coordinates (plan units)
const groundOuterLeftX = 28;
const groundOuterTopY = 112;
const groundInnerLeftX = 75;
const groundInnerTopY = 158;
const groundInnerRightX = 1088;
const groundInnerBottomY = 1375;
const groundBadWallY = 485;
const groundHallTopY = 503;
const groundLivingTopY = 838;

const upperOuterLeftX = 143;
const upperOuterTopY = 154;
const upperInnerLeftX = 190;
const upperInnerTopY = 200;
const upperInnerRightX = 1173;
const upperInnerBottomY = 1382;
const upperPartitionWallX = 565;
const upperPartitionInnerX = 585;
const upperBadWallTopY = 453;
const upperBadWallBottomY = 473;
const upperAnkleideWallY = 682;
const upperAnkleideTopY = 702;
const upperKind1WallY = 735;
const upperKind1TopY = 755;
const upperKind2WallY = 975;
const upperKind2TopY = 995;

// Ground floor: bathroom and stairs
const groundBathroomWidth = 2.11 * groundScale;
const groundBathroomRight = groundInnerLeftX + groundBathroomWidth;
const groundStairRunWidth = 1.06 * groundScale;
const groundStairLeftX = groundBathroomRight + innerWallThickness;
const groundStairDividerX = groundStairLeftX + groundStairRunWidth;
const groundStairRightX = groundStairDividerX + innerWallThickness;
const groundStairEndX = groundStairRightX + groundStairRunWidth;

// Ground floor: hallway wardrobe
const hallwayWardrobeX = groundInnerLeftX;
const hallwayWardrobeLeftWidth = 0.9 * groundScale;
const hallwayWardrobeNicheWidth = 1.53 * groundScale;
const hallwayWardrobeRightWidth = 0.9 * groundScale;
const hallwayWardrobeDepth = 0.6 * groundScale;
const hallwayWardrobeY = 820 - hallwayWardrobeDepth;
const hallwayWardrobeNicheX = hallwayWardrobeX + hallwayWardrobeLeftWidth;
const hallwayWardrobeRightX = hallwayWardrobeNicheX + hallwayWardrobeNicheWidth;
const hallwayWardrobeUpperGap = 4;
const hallwayWardrobeUpperWidth = (hallwayWardrobeNicheWidth - hallwayWardrobeUpperGap) / 2;

// Kitchen and utility room
const kitchenUnit60 = 0.6 * groundScale;
const kitchenUnit90 = 0.9 * groundScale;
const kitchenWorktopWidth = 3 * kitchenUnit60;
const kitchenHobWidth = 0.5 * groundScale;
const hwrPassageStart = groundStairRightX + 5.5 * kitchenUnit60 + 5;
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
const kitchenIslandStartX = 1085 - kitchenIslandWidth;
const kitchenIslandCounterOverhang = 0.25 * groundScale;

// Kitchen island seats
const kitchenIslandSeatSize = 32;
const kitchenIslandSeatCount = 2;
const kitchenIslandSeatSpacing = 24;
const kitchenIslandSeatX =
  kitchenIslandStartX +
  compactKitchenIslandWidth +
  kitchenIslandCounterOverhang +
  0.1 * groundScale -
  kitchenIslandSeatSize / 2;
const kitchenIslandSeatStartY =
  708 +
  (130 -
    kitchenIslandSeatCount * kitchenIslandSeatSize -
    (kitchenIslandSeatCount - 1) * kitchenIslandSeatSpacing) /
    2;

// Upper floor
const upperBathroomWidth = 2.11 * upperScale;
const upperBathroomRight = 190 + upperBathroomWidth;
const upperBathroomDoorStart = 500;
const upperStairLeftX = upperBathroomRight + innerWallThickness;
const upperStairDividerX = upperStairLeftX + 1.06 * upperScale;
const upperStairRightX = upperStairLeftX + 2.28 * upperScale;
const upperRoomStartX = upperStairRightX + innerWallThickness;
const upperDressingDoorWidth = 113;
const upperDressingDoorStart = (702 + 975 - upperDressingDoorWidth) / 2;

// Doors and openings
const opening = (start, width, bottom = 0, top = 2.05) => ({
  start,
  width,
  bottom,
  top,
});
const entranceDoorLeafWidth = 1.0 * groundScale;
const entranceGlassPanelWidth = 0.4 * groundScale;
const entranceDoorWidth = entranceDoorLeafWidth + entranceGlassPanelWidth;
const entranceDoorStart = 595 + (115 - entranceDoorWidth) / 2;
const terraceDoorWidth = kitchenUnit90;
const terraceKitchenDoorStart = 592;
const terraceDiningDoorStart = 1003;
const terraceDiningOpeningWidth = 252;