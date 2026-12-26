import { HAUS_THEME } from './theme';
import type { OpeningSpec } from './types';
// Dimensions shared by all room files.
// All lengths are in metres in floor-local coordinates: the origin is each
// floor's outer top-left corner, so both floors share one convention.

// Materials
export const tile = HAUS_THEME.neutrals.tile;
export const oakVinyl = HAUS_THEME.oak.floor;

// Wall thicknesses
export const outerWallThickness = 0.36;
export const innerWallThickness = 0.16;

// Shared plan coordinates (metres)
export const groundOuterLeftX = 0;
export const groundOuterTopY = 0;
export const groundInnerLeftX = 0.36;
export const groundInnerTopY = 0.35;
export const groundInnerRightX = 8.14;
export const groundInnerBottomY = 9.7;
export const groundOuterRightX = 8.5;
export const groundOuterBottomY = 10.06;
export const groundBadWallY = 2.86;
export const groundHallTopY = 3;
export const groundLivingTopY = 5.58;

export const upperOuterLeftX = 0;
export const upperOuterTopY = 0;
export const upperInnerLeftX = 0.37;
export const upperInnerTopY = 0.36;
export const upperInnerRightX = 8.14;
export const upperInnerBottomY = 9.7;
export const upperOuterRightX = 8.5;
export const upperOuterBottomY = 10.06;
export const upperPartitionWallX = 3.33;
export const upperPartitionInnerX = 3.49;
export const upperBadWallTopY = 2.36;
export const upperBadWallBottomY = 2.52;
export const upperAnkleideWallY = 4.17;
export const upperAnkleideTopY = 4.33;
export const upperKind1WallY = 4.59;
export const upperKind1TopY = 4.75;
export const upperKind2WallY = 6.49;
export const upperKind2TopY = 6.64;

// Ground floor: bathroom and stairs
export const groundBathroomWidth = 2.11;
export const groundBathroomRight = groundInnerLeftX + groundBathroomWidth;
export const groundStairRunWidth = 1.06;
export const groundStairLeftX = groundBathroomRight + innerWallThickness;
export const groundStairDividerX = groundStairLeftX + groundStairRunWidth;
export const groundStairRightX = groundStairDividerX + innerWallThickness;
export const groundStairEndX = groundStairRightX + groundStairRunWidth;

// Ground floor: hallway wardrobe
export const hallwayWardrobeX = groundInnerLeftX;
export const hallwayWardrobeLeftWidth = 0.9;
export const hallwayWardrobeNicheWidth = 1.53;
export const hallwayWardrobeRightWidth = 0.9;
export const hallwayWardrobeDepth = 0.6;
export const hallwayWardrobeY = 5.44 - hallwayWardrobeDepth;
export const hallwayWardrobeNicheX = hallwayWardrobeX + hallwayWardrobeLeftWidth;
export const hallwayWardrobeRightX = hallwayWardrobeNicheX + hallwayWardrobeNicheWidth;
export const hallwayWardrobeUpperGap = 0.03;
export const hallwayWardrobeUpperWidth = (hallwayWardrobeNicheWidth - hallwayWardrobeUpperGap) / 2;

// Kitchen and utility room
export const kitchenUnit60 = 0.6;
export const kitchenUnit90 = 0.9;
export const kitchenWorktopWidth = 3 * kitchenUnit60;
export const kitchenHobWidth = 0.5;
export const hwrPassageStart = groundStairRightX + 5.5 * kitchenUnit60 + 0.04;
export const hwrPassageWidth = kitchenUnit90;

// Kitchen island
export const kitchenIslandModules = [
  kitchenUnit90,
  kitchenUnit90,
  kitchenUnit60,
  kitchenUnit60,
];
export const compactKitchenIslandModules = kitchenIslandModules.slice(0, -1);
export const [kitchenIslandWidth, compactKitchenIslandWidth] = [
  kitchenIslandModules,
  compactKitchenIslandModules,
].map((modules) => modules.reduce((total, width) => total + width, 0));
export const kitchenIslandStartX = 8.12 - kitchenIslandWidth;
export const kitchenIslandCounterOverhang = 0.25;

// Kitchen island seats (seat size ~0.25 m, span ~1 m)
export const kitchenIslandSeatSize = 0.25;
export const kitchenIslandSeatCount = 2;
export const kitchenIslandSeatSpacing = 0.18;
export const kitchenIslandSeatX =
  kitchenIslandStartX +
  compactKitchenIslandWidth +
  kitchenIslandCounterOverhang +
  0.1 -
  kitchenIslandSeatSize / 2;
export const kitchenIslandSeatStartY =
  4.58 +
  (1 -
    kitchenIslandSeatCount * kitchenIslandSeatSize -
    (kitchenIslandSeatCount - 1) * kitchenIslandSeatSpacing) /
    2;

// Upper floor
export const upperBathroomWidth = 2.11;
export const upperBathroomRight = upperInnerLeftX + upperBathroomWidth;
export const upperBathroomDoorStart = 2.73;
export const upperStairLeftX = upperBathroomRight + innerWallThickness;
export const upperStairDividerX = upperStairLeftX + 1.06;
export const upperStairRightX = upperStairLeftX + 2.28;
export const upperRoomStartX = upperStairRightX + innerWallThickness;
export const upperDressingDoorWidth = 0.89;
export const upperDressingDoorStart = (upperAnkleideTopY + upperKind2WallY - upperDressingDoorWidth) / 2;

// Upper-floor windows on the gable walls near the terrace (upper plan scale)
export const upperTerraceWindowY = 6.71;
export const upperTerraceWindowDepth = 1.99;

// Doors and openings
export const opening = (start: number, width: number, bottom = 0, top = 2.05): OpeningSpec => ({
  start,
  width,
  bottom,
  top,
});
export const entranceDoorLeafWidth = 1;
export const entranceGlassPanelWidth = 0.4;
export const entranceDoorWidth = entranceDoorLeafWidth + entranceGlassPanelWidth;
export const entranceDoorStart = 3.71 + (0.88 - entranceDoorWidth) / 2;
export const terraceDoorWidth = kitchenUnit90;
export const terraceKitchenDoorStart = 3.69;
export const terraceDiningDoorStart = 6.84;
export const terraceDiningOpeningWidth = 1.94;
