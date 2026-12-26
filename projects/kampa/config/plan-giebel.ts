import { entranceDoorLeafWidth, entranceDoorWidth, groundBadWallY, groundBathroomWidth, groundHallTopY, groundInnerBottomY, groundInnerLeftX, groundInnerRightX, groundInnerTopY, groundLivingTopY, groundOuterLeftX, groundOuterRightX, groundOuterTopY, groundStairDividerX, groundStairEndX, groundStairLeftX, groundStairRightX, innerWallThickness, oakVinyl, opening, outerWallThickness, terraceDiningDoorStart, terraceDiningOpeningWidth, terraceDoorWidth, terraceKitchenDoorStart, tile, upperBadWallBottomY, upperBadWallTopY, upperBathroomDoorStart, upperBathroomRight, upperInnerBottomY, upperInnerLeftX, upperInnerTopY, upperKind1TopY, upperKind1WallY, upperKind2WallY, upperPartitionInnerX, upperPartitionWallX, upperStairRightX } from './masse';
import { HAUS_THEME } from './theme';
import { addWindowOpenings } from './waende';
import type { DoorRow, FloorRow, FloorRows, FurnitureRow, HouseConfig, LabelRow } from './types';
// Floor-plan variant "Eingang auf Giebelseite".
// The entrance moves to the top gable wall (where the stairwell was) and the
// stairwell rotates 90° into the former entrance zone on the left wall.
// Built as a patched copy of the standard configuration so unchanged rooms
// (living, kitchen, bedrooms) stay in sync automatically.

// Gable-variant coordinates (floor-local metres)
export const gableEntranceStartX = 3.07;
export const gableStairTopY = 3.18;
export const gableStairBottomY = 5.46;
export const gableStairWallX = 2.52;
export const gableFlurWallX = 2.68;
export const gableStairEntryX = 2.36;
// HWR west wall, moved 0.5 m toward the entry hall (HWR is wider).
export const gableHwrWallX = 4.6;
export const gableRunWidth = 1.06;
export const gableRunDividerY = gableStairTopY + gableRunWidth;
export const gableCorridorX = gableFlurWallX;
export const gableBadDoorStart = 3.5;       // x position, door in the south wall
export const gableKind1DoorStart = 5.70;
export const gableUpperBadWallY = gableStairTopY - innerWallThickness;
export const gableBathroomWidth = 1.6;
export const gableBathroomRight = groundInnerLeftX + gableBathroomWidth;

export function createGiebelConfig(basePlan: HouseConfig): HouseConfig {
const perFloor = <T>(): FloorRows<T> => ({ ground: [], upper: [] });
const gable: HouseConfig = {
  ...basePlan,
  floors: perFloor<FloorRow>(),
  furniture: perFloor<FurnitureRow>(),
  labels: perFloor<LabelRow>(),
  windows: perFloor(),
  doors: perFloor<DoorRow>(),
  walls: { ground: [], upperOuter: [], upperInner: [] },
  interiorViews: {},
};

// --- Ground floor -----------------------------------------------------------

// Floors: drop the old stair strips and the hallway floor, add entry hall,
// stairwell and remaining hallway strip.
gable.floors.ground = basePlan.floors.ground.filter(row =>
  !(row.x >= groundStairLeftX && row.x < groundStairEndX && row.y < groundHallTopY) &&
  !(row.x < gableFlurWallX && row.y >= groundHallTopY && row.y < groundLivingTopY)
).map((row): FloorRow => {
  if (row.x === groundInnerLeftX && row.y === groundInnerTopY && row.width === groundBathroomWidth) {
    return { ...row, width: gableBathroomWidth, depth: gableStairTopY - groundInnerTopY };
  }
  if (row.x === groundStairRightX && row.y === groundHallTopY) {
    // West of the HWR wall the kitchen floor keeps its full depth; east of
    // it the floor starts at the hallway-top wall (added below).
    return { ...row, x: groundStairDividerX, width: gableHwrWallX - groundStairDividerX };
  }
  if (row.x === groundStairEndX && row.y === groundInnerTopY) {
    return { ...row, x: gableHwrWallX, width: groundInnerRightX - gableHwrWallX, depth: gableStairTopY - groundInnerTopY };
  }
  return row;
});
gable.floors.ground.push(
  { x: gableBathroomRight + innerWallThickness, y: groundInnerTopY, width: gableHwrWallX - gableBathroomRight - innerWallThickness, depth: 2.65, color: oakVinyl },
  { x: groundInnerLeftX, y: gableStairTopY, width: gableStairWallX + innerWallThickness - groundInnerLeftX, depth: gableStairBottomY - gableStairTopY, color: oakVinyl },
  { x: gableFlurWallX, y: groundHallTopY, width: groundStairDividerX - gableFlurWallX, depth: 2.46, color: oakVinyl },
  { x: gableHwrWallX, y: gableStairTopY, width: groundInnerRightX - gableHwrWallX, depth: 2.57 - (gableStairTopY - groundHallTopY), color: oakVinyl },
  { x: gableBathroomRight + innerWallThickness, y: groundHallTopY, width: gableFlurWallX - gableBathroomRight - innerWallThickness, depth: gableStairTopY - groundHallTopY, color: oakVinyl },
);

// Furniture: the wardrobe hall no longer exists, drop its cabinets and the
// concealed HWR door. The bathroom gets a new layout (shower at the door
// wall, fixtures replaced), the kitchen run moves east to the wall where
// the HWR door was.
gable.furniture.ground = basePlan.furniture.ground.filter(row =>
  row.name !== 'Vorhang Bad EG' &&
  !(row.name || '').startsWith('Garderobe') &&
  !(row.name || '').startsWith('Hochschrank über Sitznische') &&
  !(row.name || '').startsWith('Hochschrank über HWR-Tür') &&
  row.type !== 'hiddenDoor' &&
  !['shower', 'toilet', 'vanity', 'faucet'].includes(row.type) &&
  !(row.name || '').startsWith('Spiegelschrank')
);
// Kitchen run: flush with the right wall; a pantry closes the gap to the new wall.
const isKitchenRun = (row: FurnitureRow) => row.y >= 2.9 && row.y <= 3.75 && row.x >= groundStairRightX;
const kitchenRun = gable.furniture.ground.filter(isKitchenRun);
const kitchenShift = groundInnerRightX - Math.max(...kitchenRun.map(row => row.x + row.width));
const kitchenYShift = gableStairTopY - groundBadWallY;
gable.furniture.ground = gable.furniture.ground.map(row =>
  isKitchenRun(row) ? { ...row, x: row.x + kitchenShift, y: row.y + kitchenYShift } : row);
gable.furniture.ground.push(
  { name: "Dusche (Bad EG)", x: groundInnerLeftX, y: groundInnerTopY, width: gableBathroomWidth, depth: 0.9, height: 0.05, color: HAUS_THEME.bath.water, type: "shower" },
  { name: "WC (Bad EG)", x: 0.38, y: 1.3, width: 0.5, depth: 0.7, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet", rotation: 270 },
  { name: "Waschtisch (Bad EG)", x: 0.4, y: 2.1, width: 0.5, depth: 0.8, height: 0.85, color: HAUS_THEME.oak.surface, type: "vanity" },
  { name: "Wasserhahn (Bad EG)", x: 0.45, y: 2.5, width: 0.12, depth: 0.15, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet" },
  { name: "Spiegelschrank (Bad EG)", x: 0.4, y: 2.12, width: 0.5, depth: 0.8, baseHeight: 1.3, height: 1.95, color: HAUS_THEME.neutrals.white, type: "wallCabinet" },
  { name: "Garderobe (Bad EG)", x: gableBathroomRight + innerWallThickness - 0.3, y: groundInnerTopY + outerWallThickness + 0.05, width: 1.2, depth: 0.6, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", rotation: 270 },
);

// Doors: entrance moves to the top wall, bathroom door moves to the hall side.
gable.doors.ground = basePlan.doors.ground.filter(door =>
  !door.entrance &&
  !(door.axis === 'horizontal' && door.fixed === groundBadWallY) &&
  !(door.axis === 'vertical' && door.fixed === groundStairDividerX + innerWallThickness / 2)
);
gable.doors.ground.push(
  { axis: "horizontal", fixed: outerWallThickness / 2, start: gableEntranceStartX, width: entranceDoorWidth, leafWidth: entranceDoorLeafWidth, sideGlassPanel: true, hinge: "start", swing: 1, entrance: true },
  { axis: "vertical", fixed: gableBathroomRight + innerWallThickness / 2, start: 2.3, width: 0.88, hinge: "start", swing: 1 },
  { axis: "vertical", fixed: gableHwrWallX + innerWallThickness / 2, start: 1.9, width: 0.88, hinge: "start", swing: 1 },
  // Door under the stairs, opening toward the hallway/living area.
  { axis: "vertical", fixed: gableStairWallX + innerWallThickness / 2, start: 4.48, width: 0.9, hinge: "start", swing: 1 },
  // Door in the hallway-top wall, centered in the wide opening.
  { axis: "horizontal", fixed: gableStairTopY + innerWallThickness / 2, start: gableFlurWallX + (gableHwrWallX - gableFlurWallX - 0.9) / 2, width: 0.9, hinge: "start", swing: 1 },
);

// Labels: hallway label moves to the entry hall, stair label to the stairwell.
gable.labels.ground = basePlan.labels.ground.map(label => {
  if (label.text === 'Bad') {
    return { text: 'Bad', x: (groundInnerLeftX + gableBathroomRight) / 2, y: (groundInnerTopY + gableStairTopY) / 2, sub: '1,60 × 2,83 m · 4,5 m²', rect: [groundInnerLeftX, groundInnerTopY, gableBathroomRight, gableStairTopY] };
  }
  if (label.text === 'Flur') {
    return { text: 'Flur', x: (gableBathroomRight + innerWallThickness + gableHwrWallX) / 2, y: 1.7, sub: '2,28 × 2,65 m · 6,0 m²', rect: [gableBathroomRight + innerWallThickness, groundInnerTopY, gableHwrWallX, groundHallTopY] };
  }
  if (label.text === 'Küche') {
    return { text: 'Küche', x: (groundStairDividerX + groundInnerRightX) / 2, y: 4.06, sub: '', rect: [groundStairDividerX + innerWallThickness, groundHallTopY, groundInnerRightX, groundLivingTopY] };
  }
  if (label.text === 'HWR') {
    return { text: 'HWR', x: (gableHwrWallX + groundInnerRightX) / 2, y: (groundInnerTopY + gableStairTopY) / 2, sub: '10,0 m²' };
  }
  if (label.text === 'Treppe') {
    return { text: 'Treppe', x: (groundInnerLeftX + gableStairWallX) / 2, y: (gableStairTopY + gableStairBottomY) / 2, sub: '2,16 × 2,28 m · 4,9 m²', rect: [groundInnerLeftX, gableStairTopY, gableStairWallX, gableStairBottomY] };
  }
  return label;
});

gable.windows.ground = basePlan.windows.ground.slice();
gable.interiorLights = {
  ground: basePlan.interiorLights.ground.map(lamp => {
    if (lamp.name === 'Flur EG Deckenleuchte') return { ...lamp, x: 3.36, y: 1.7 };
    if (lamp.name === 'Bad EG Deckenleuchte') return { ...lamp, x: 1.15, y: 1.75 };
    if (lamp.name === 'HWR Deckenleuchte') return { ...lamp, x: 6.37, y: 1.67 };
    return lamp;
  }),
  upper: basePlan.interiorLights.upper.slice(),
};
gable.interiorViews = {
  ...basePlan.interiorViews,
  flurEg: { floor: 'ground', x: 3.7, y: 1.5, yaw: 180 },
  badEg: { floor: 'ground', x: 1.26, y: 1.76, yaw: 135 },
};

// Walls: outer walls stay, the top wall gains the entrance opening and the
// left wall becomes solid.
gable.walls.ground = [
  { name: "Außenwand oben (Eingang)", x: groundOuterLeftX, y: groundOuterTopY, width: groundOuterRightX - groundOuterLeftX, depth: outerWallThickness, openings: [opening(gableEntranceStartX, entranceDoorWidth, 0, 2.2)], outer: true },
  { name: "Außenwand unten (Wohnen/Essen)", x: groundOuterLeftX, y: groundInnerBottomY, width: groundOuterRightX - groundOuterLeftX, depth: outerWallThickness, openings: [], outer: true },
  { name: "Außenwand links (Bad/Treppe)", x: groundOuterLeftX, y: groundInnerTopY, width: outerWallThickness, depth: groundInnerBottomY - groundInnerTopY, openings: [], outer: true },
  {
    name: "Außenwand rechts (Terrasse)",
    x: groundInnerRightX,
    y: groundInnerTopY,
    width: outerWallThickness,
    depth: groundInnerBottomY - groundInnerTopY,
    openings: [
      opening(terraceKitchenDoorStart, terraceDoorWidth, 0, 2.2),
      opening(terraceDiningDoorStart, terraceDiningOpeningWidth, 0, 2.2),
    ],
    outer: true,
  },
  // Bathroom side wall with the door to the entry hall, extended to the stairwell wall.
  { name: "Wand Bad–Flur (mit Tür)", x: gableBathroomRight, y: groundInnerTopY, width: innerWallThickness, depth: gableStairTopY + innerWallThickness - groundInnerTopY, openings: [opening(2.3, 0.88, 0, 2.05)] },
  // One continuous wall at the hallway top separating the south rooms
  // (bathroom, HWR, entrance hall) from the stairwell, kitchen and living
  // room. Open along the hall strip and the kitchen side of the HWR wall.
  { name: "Querwand Flur/HWR–Treppe/Küche", x: groundInnerLeftX, y: gableStairTopY, width: groundInnerRightX - groundInnerLeftX, depth: innerWallThickness, openings: [opening(gableFlurWallX, gableHwrWallX - gableFlurWallX, 0, 2.05)] },
  // Divider between the two stair runs, only inside the stairwell.
  { name: "Wand zwischen Treppenläufen (EG)", x: gableStairEntryX - 0.98, y: gableRunDividerY, width: gableFlurWallX - (gableStairEntryX - 0.98), depth: innerWallThickness, openings: [] },
  // Stairwell south wall, ending at the stairwell edge.
  { name: "Wand Treppe–Wohnen/Essen", x: groundInnerLeftX, y: gableStairBottomY, width: gableStairWallX - groundInnerLeftX, depth: innerWallThickness, openings: [] },
  // Stairwell east wall connecting the run divider to the south wall, with
  // a door to the space under the stairs.
  { name: "Wand Treppe–Flur (EG) (mit Tür)", x: gableStairWallX, y: gableRunDividerY + innerWallThickness, width: innerWallThickness, depth: gableStairBottomY - gableRunDividerY, openings: [opening(4.48, 0.9, 0, 2.05)] },
  // HWR partition wall separating it from the entry hall and the kitchen
  // strip, running to the hallway-top wall, with the door.
  { name: "Wand Flur–HWR (mit Tür)", x: gableHwrWallX, y: groundInnerTopY, width: innerWallThickness, depth: gableStairTopY - groundInnerTopY, openings: [opening(1.9, 0.88, 0, 2.05)] },
];

// --- Upper floor ------------------------------------------------------------
// The stairwell void lands in the upper bathroom: the bathroom shrinks to the
// north band, a corridor connects the stair exit to the hallway.

// Floors: replace the bathroom rects with the north band, shrink Kind 1 below
// the corridor, add corridor and upper landing strip.
gable.floors.upper = basePlan.floors.upper.map((row): FloorRow | null => {
  if (row.x === upperInnerLeftX &&
      (row.y === upperInnerTopY || row.y === upperBadWallTopY || row.y === upperBadWallBottomY)) {
    return row.y === upperInnerTopY
      ? { x: row.x, y: row.y, width: upperStairRightX - upperInnerLeftX, depth: gableUpperBadWallY - upperInnerTopY, color: tile }
      : null;
  }
  if (row.x === upperInnerLeftX && row.y === upperKind1TopY) {
    return { ...row, y: 5.62, depth: upperInnerBottomY - 5.62 };
  }
  if (row.x === upperPartitionInnerX && row.y === upperBadWallTopY) {
    return { ...row, y: gableUpperBadWallY, depth: upperKind2WallY - gableUpperBadWallY };
  }
  return row;
}).filter((row): row is FloorRow => row !== null);
gable.floors.upper.push(
  { x: gableCorridorX, y: gableStairTopY, width: upperPartitionInnerX - gableCorridorX, depth: gableStairBottomY - gableStairTopY, color: oakVinyl },
  { x: gableStairEntryX, y: gableRunDividerY + innerWallThickness, width: gableFlurWallX - gableStairEntryX, depth: gableRunWidth, color: oakVinyl },
);

// Furniture: rearrange the bathroom into the north band, move Kind 1 items
// out of the stairwell zone.
gable.furniture.upper = basePlan.furniture.upper.map((row): FurnitureRow | null => {
  if (row.name === 'Vorhang Bad OG') return null;
  if (row.type === 'shower' || row.name === 'Shower') return { ...row, x: 0.37, y: 1.35 };
  if (row.name === 'Toilet') return { ...row, x: 1.35, y: 1.6 };
  if (row.name === 'Vanity' || row.type === 'vanity') return { ...row, x: 1.9, y: gableUpperBadWallY - row.depth };
  if (row.type === 'faucet') return { ...row, x: 2.3, y: 2.56 };
  if (row.type === 'tallCabinet' && row.x > 2) return { ...row, x: 2.72, y: 0.42 };
  if (row.type === 'wardrobe' && row.x === upperInnerLeftX) {
    // Shortened so that the Kind 1 door can swing open.
    return { ...row, y: 5.7, width: upperPartitionWallX - upperInnerLeftX - 0.9 };
  }
  if (row.type === 'floorLamp' && row.x < upperPartitionWallX && row.y < 5.46) return { ...row, x: 2.5, y: 6.6 };
  return row;
}).filter((row): row is FurnitureRow => row !== null);

// Labels: bathroom and Kind 1 get their new rects.
gable.labels.upper = basePlan.labels.upper.map(label => {
  if (label.text === 'Bad') {
    const area = (upperStairRightX - upperInnerLeftX) * (gableUpperBadWallY - upperInnerTopY);
    return { text: 'Bad', x: 1.85, y: 1.6, sub: `${area.toFixed(1).replace('.', ',')} m²`, rect: [upperInnerLeftX, upperInnerTopY, upperStairRightX, gableUpperBadWallY] };
  }
  if (label.text === 'Flur') {
    return { text: 'Flur', x: 4.2, y: 5.0, sub: '', rect: [upperPartitionInnerX, gableStairTopY, upperStairRightX, upperKind2WallY] };
  }
  if (label.text === 'Kind 1') {
    return { text: 'Kind 1', x: 1.85, y: 7.66, sub: '2,96 × 4,08 m · 12,1 m²', rect: [upperInnerLeftX, 5.62, upperPartitionWallX, upperInnerBottomY] };
  }
  return label;
});

// Doors: bathroom door moves north, Kind 1 door shifts down.
gable.doors.upper = basePlan.doors.upper.filter(door =>
  !(door.fixed === upperPartitionWallX + innerWallThickness / 2 && door.start === upperBathroomDoorStart)
).map(door => {
  if (door.fixed === upperPartitionWallX + innerWallThickness / 2 && door.start === 5.44) {
    return { ...door, start: gableKind1DoorStart, width: 0.85 };
  }
  return door;
});
gable.doors.upper.push(
  { axis: "horizontal", fixed: gableUpperBadWallY + innerWallThickness / 2, start: gableBadDoorStart, width: 0.91, hinge: "start", swing: -1 },
);

gable.windows.upper = basePlan.windows.upper.map(win =>
  win.y === 1.51 ? { ...win, depth: 1.35 } : win
);
gable.interiorViews = {
  ...gable.interiorViews,
  badOg: { floor: 'upper', x: 1.6, y: 1.6, yaw: 180 },
  kind1: { floor: 'upper', x: 1.85, y: 7.66, yaw: 225 },
};

// Walls: outer walls unchanged. Inner walls lose the bathroom side wall,
// gain the stairwell enclosure and the run divider, Kind 1 wall moves down.
gable.walls.upperOuter = basePlan.walls.upperOuter.slice();
gable.walls.upperInner = basePlan.walls.upperInner
  .filter(wall => !(wall.x === upperBathroomRight && wall.y === upperInnerTopY))
  .flatMap(wall => {
    if (wall.x === upperInnerLeftX && wall.y === upperKind1WallY) {
      return { ...wall, name: "Wand Treppe/Flur–Kind 1", y: gableStairBottomY };
    }
    if (wall.x === upperPartitionWallX) {
      // Open along the stairwell, so that landing and hallway form one space.
      return [
        { ...wall, name: "Wand Kind 1–Flur/Kind 2", y: gableStairBottomY, depth: upperInnerBottomY - gableStairBottomY, openings: [opening(gableKind1DoorStart, 0.85)] },
      ];
    }
    if (wall.x === upperStairRightX && wall.y === upperInnerTopY) {
      return { ...wall, name: "Wand Bad/Flur–Schlafzimmer/Ankleide" };
    }
    return wall;
  })
  // Drop the leftover L-shaped wall next to the bathroom door.
  .filter(wall => !(wall.x > 2.4 && wall.x < 4 && wall.y > 1.2 && wall.y < 2.6))
  .concat([
    { name: "Wand Bad–Flur (mit Tür)", x: upperInnerLeftX, y: gableUpperBadWallY, width: upperStairRightX - upperInnerLeftX, depth: innerWallThickness, openings: [opening(gableBadDoorStart, 0.91, 0, 2.05)] },
    { name: "Wand Treppe–Flur", x: gableStairWallX, y: gableStairTopY, width: innerWallThickness, depth: gableRunDividerY + innerWallThickness - gableStairTopY, openings: [] },
    { name: "Wand zwischen Treppenläufen (OG)", x: gableStairEntryX - 0.98, y: gableRunDividerY, width: 0.98, depth: innerWallThickness, openings: [] },
  ]);

// Stairs: rotated 90°, runs along x with the landing at the left wall.
gable.stairs = {
  steps: 6,
  height: 1.35,
  treadThickness: 0.12,
  axis: 'x',
  entry: gableStairEntryX,
  landing: 1.36,
  outer: groundInnerLeftX,
  runA: { start: gableStairTopY, width: gableRunWidth },
  runB: { start: gableRunDividerY + innerWallThickness, width: gableRunWidth },
};

// Derive window openings in the new walls, same as for the standard plan.
addWindowOpenings(gable.walls.ground, gable.windows.ground);
addWindowOpenings([...gable.walls.upperOuter, ...gable.walls.upperInner], gable.windows.upper);
return gable;
}