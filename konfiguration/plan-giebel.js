// Floor-plan variant "Eingang auf Giebelseite".
// The entrance moves to the top gable wall (where the stairwell was) and the
// stairwell rotates 90° into the former entrance zone on the left wall.
// Built as a patched copy of the standard configuration so unchanged rooms
// (living, kitchen, bedrooms) stay in sync automatically.

// Gable-variant coordinates (floor-local metres)
const gableEntranceStartX = 3.07;
const gableStairTopY = 3.18;
const gableStairBottomY = 5.46;
const gableStairWallX = 2.52;
const gableFlurWallX = 2.68;
const gableStairEntryX = 2.36;
const gableRunWidth = 1.06;
const gableRunDividerY = gableStairTopY + gableRunWidth;
const gableCorridorX = gableFlurWallX;
const gableCorridorRightX = upperPartitionWallX;
const gableBadDoorStart = 1.4;
const gableCorridorDoorStart = 4.8;
const gableKind1DoorStart = 5.62;
const gableBathroomWidth = 1.8;
const gableBathroomRight = groundInnerLeftX + gableBathroomWidth;

const basePlan = window.HAUS_KONFIGURATION;
const perFloor = () => ({ ground: [], upper: [] });
const gable = window.HAUS_KONFIGURATION_GIEBEL = {
  ...basePlan,
  floors: perFloor(),
  furniture: perFloor(),
  labels: perFloor(),
  windows: perFloor(),
  doors: perFloor(),
  walls: { ground: [], upperOuter: [], upperInner: [] },
  stairs: null,
  interiorViews: {},
};

// --- Ground floor -----------------------------------------------------------

// Floors: drop the old stair strips and the hallway floor, add entry hall,
// stairwell and remaining hallway strip.
gable.floors.ground = basePlan.floors.ground.filter(row =>
  !(row.x >= groundStairLeftX && row.x < groundStairEndX && row.y < groundHallTopY) &&
  !(row.x < gableFlurWallX && row.y >= groundHallTopY && row.y < groundLivingTopY)
).map(row => {
  if (row.x === groundInnerLeftX && row.y === groundInnerTopY && row.width === groundBathroomWidth) {
    return { ...row, width: gableBathroomWidth, depth: gableStairTopY - groundInnerTopY };
  }
  if (row.x === groundStairRightX && row.y === groundHallTopY) {
    return { ...row, x: groundStairDividerX, width: groundInnerRightX - groundStairDividerX };
  }
  return row;
});
gable.floors.ground.push(
  { x: gableBathroomRight + innerWallThickness, y: groundInnerTopY, width: groundStairEndX - gableBathroomRight - innerWallThickness, depth: 2.65, color: oakVinyl },
  { x: groundInnerLeftX, y: gableStairTopY, width: gableStairWallX + innerWallThickness - groundInnerLeftX, depth: gableStairBottomY - gableStairTopY, color: oakVinyl },
  { x: gableFlurWallX, y: groundHallTopY, width: groundStairDividerX - gableFlurWallX, depth: 2.46, color: oakVinyl },
);

// Furniture: the wardrobe hall no longer exists, drop its cabinets and the
// concealed HWR door. The bathroom gets a new layout (shower at the door
// wall, fixtures replaced), the kitchen run moves east to the wall where
// the HWR door was.
gable.furniture.ground = basePlan.furniture.ground.filter(row =>
  !(row.name || '').startsWith('Garderobe') &&
  !(row.name || '').startsWith('Hochschrank über Sitznische') &&
  !(row.name || '').startsWith('Hochschrank über HWR-Tür') &&
  row.type !== 'hiddenDoor' &&
  !['shower', 'toilet', 'vanity', 'faucet'].includes(row.type) &&
  !(row.name || '').startsWith('Spiegelschrank')
).map(row => {
  if (row.y >= 2.9 && row.y <= 3.75 && row.x >= groundStairRightX) {
    return { ...row, x: row.x + 0.95 };
  }
  return row;
});
gable.furniture.ground.push(
  { name: "Dusche (Bad EG)", x: groundInnerLeftX, y: groundInnerTopY, width: gableBathroomWidth, depth: 0.9, height: 0.05, color: HAUS_THEME.bath.water, type: "shower" },
  { name: "WC (Bad EG)", x: 0.38, y: 1.3, width: 0.5, depth: 0.7, height: 0.4, color: HAUS_THEME.neutrals.white, type: "toilet", rotation: 270 },
  { name: "Waschtisch (Bad EG)", x: 0.4, y: 2.1, width: 0.5, depth: 0.8, height: 0.85, color: HAUS_THEME.oak.surface, type: "vanity" },
  { name: "Wasserhahn (Bad EG)", x: 0.45, y: 2.5, width: 0.12, depth: 0.15, baseHeight: 0.85, height: 1.15, color: HAUS_THEME.neutrals.metal, type: "faucet" },
  { name: "Spiegelschrank (Bad EG)", x: 0.4, y: 2.12, width: 0.5, depth: 0.8, baseHeight: 1.3, height: 1.95, color: HAUS_THEME.neutrals.white, type: "wallCabinet" },
  { name: "Garderobe (Flur) oben", x: groundStairEndX - 0.6, y: 0.4, width: 0.9, depth: 0.6, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet" },
  { name: "Garderobe (Flur) unten", x: groundStairEndX - 0.6, y: 1.3, width: 0.55, depth: 0.6, height: 2.5, color: HAUS_THEME.oak.surface, type: "tallCabinet", rotation: 180 },
);

// Doors: entrance moves to the top wall, bathroom door moves to the hall side.
gable.doors.ground = basePlan.doors.ground.filter(door =>
  !door.entrance &&
  !(door.axis === 'horizontal' && door.fixed === groundBadWallY) &&
  !(door.axis === 'vertical' && door.fixed === groundStairDividerX + innerWallThickness / 2)
);
gable.doors.ground.push(
  { axis: "horizontal", fixed: outerWallThickness / 2, start: gableEntranceStartX, width: entranceDoorWidth, leafWidth: entranceDoorLeafWidth, sideGlassPanel: true, hinge: "start", swing: 1, entrance: true },
  { axis: "vertical", fixed: gableBathroomRight + innerWallThickness / 2, start: 2.3, width: 0.88, hinge: "start", swing: -1 },
  { axis: "vertical", fixed: groundStairEndX + innerWallThickness / 2, start: 1.9, width: 0.88, hinge: "start", swing: 1 },
);

// Labels: hallway label moves to the entry hall, stair label to the stairwell.
gable.labels.ground = basePlan.labels.ground.map(label => {
  if (label.text === 'Bad') {
    return { text: 'Bad', x: (groundInnerLeftX + gableBathroomRight) / 2, y: (groundInnerTopY + gableStairTopY) / 2, sub: '1,80 × 2,83 m · 5,1 m²', rect: [groundInnerLeftX, groundInnerTopY, gableBathroomRight, gableStairTopY] };
  }
  if (label.text === 'Flur') {
    return { text: 'Flur', x: (gableBathroomRight + innerWallThickness + groundStairEndX) / 2, y: 1.7, sub: '2,59 × 2,65 m · 6,9 m²', rect: [gableBathroomRight + innerWallThickness, groundInnerTopY, groundStairEndX, groundHallTopY] };
  }
  if (label.text === 'Küche') {
    return { text: 'Küche', x: (groundStairDividerX + groundInnerRightX) / 2, y: 4.06, sub: '4,45 × 2,57 m · 11,4 m²', rect: [groundStairDividerX, groundHallTopY, groundInnerRightX, groundLivingTopY] };
  }
  if (label.text === 'Treppe') {
    return { text: 'Treppe', x: (groundInnerLeftX + gableStairWallX) / 2, y: (gableStairTopY + gableStairBottomY) / 2, sub: '2,16 × 2,28 m · 4,9 m²', rect: [groundInnerLeftX, gableStairTopY, gableStairWallX, gableStairBottomY] };
  }
  return label;
});

gable.windows.ground = basePlan.windows.ground.slice();
gable.interiorViews = {
  ...basePlan.interiorViews,
  flurEg: { floor: 'ground', x: 3.7, y: 1.5, yaw: 180 },
  badEg: { floor: 'ground', x: 1.26, y: 1.76, yaw: 135 },
};

// Walls: outer walls stay, the top wall gains the entrance opening and the
// left wall becomes solid.
gable.walls.ground = [
  { x: groundOuterLeftX, y: groundOuterTopY, width: groundOuterRightX - groundOuterLeftX, depth: outerWallThickness, openings: [opening(gableEntranceStartX, entranceDoorWidth, 0, 2.2)], outer: true },
  { x: groundOuterLeftX, y: groundInnerBottomY, width: groundOuterRightX - groundOuterLeftX, depth: outerWallThickness, openings: [], outer: true },
  { x: groundOuterLeftX, y: groundInnerTopY, width: outerWallThickness, depth: groundInnerBottomY - groundInnerTopY, openings: [], outer: true },
  {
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
  { x: gableBathroomRight, y: groundInnerTopY, width: innerWallThickness, depth: gableStairTopY + innerWallThickness - groundInnerTopY, openings: [opening(2.3, 0.88, 0, 2.05)] },
  // Bathroom/stairwell wall, flush with the top of the stairwell.
  { x: groundInnerLeftX, y: gableStairTopY, width: gableStairWallX + innerWallThickness - groundInnerLeftX, depth: innerWallThickness, openings: [] },
  // Divider between the two stair runs (entry side).
  { x: gableStairEntryX - 0.98, y: gableRunDividerY, width: gableFlurWallX - (gableStairEntryX - 0.98), depth: innerWallThickness, openings: [] },
  // Stairwell south wall.
  { x: groundInnerLeftX, y: gableStairBottomY, width: gableStairWallX + innerWallThickness - groundInnerLeftX, depth: innerWallThickness, openings: [] },
  // Remaining hallway strip south wall, merged with the stairwell wall.
  { x: gableFlurWallX, y: gableStairBottomY, width: groundStairDividerX - gableFlurWallX, depth: innerWallThickness, openings: [] },
  // Utility room wall, starting at the stairwell end.
  { x: groundStairEndX, y: groundBadWallY, width: groundInnerRightX - groundStairEndX, depth: innerWallThickness, openings: [] },
  // HWR partition wall separating it from the entry hall, with the new door.
  { x: groundStairEndX, y: groundInnerTopY, width: innerWallThickness, depth: groundBadWallY + innerWallThickness - groundInnerTopY, openings: [opening(1.9, 0.88, 0, 2.05)] },
];

// --- Upper floor ------------------------------------------------------------
// The stairwell void lands in the upper bathroom: the bathroom shrinks to the
// north band, a corridor connects the stair exit to the hallway.

// Floors: replace the bathroom rects with the north band, shrink Kind 1 below
// the corridor, add corridor and upper landing strip.
gable.floors.upper = basePlan.floors.upper.map(row => {
  if (row.x === upperInnerLeftX &&
      (row.y === upperInnerTopY || row.y === upperBadWallTopY || row.y === upperBadWallBottomY)) {
    return row.y === upperInnerTopY
      ? { x: row.x, y: row.y, width: 2.96, depth: 2.5, color: tile }
      : null;
  }
  if (row.x === upperInnerLeftX && row.y === upperKind1TopY) {
    return { ...row, y: 5.62, depth: upperInnerBottomY - 5.62 };
  }
  if (row.x === upperPartitionInnerX && row.y === upperBadWallTopY) {
    return { ...row, y: upperInnerTopY, depth: upperKind2WallY - upperInnerTopY };
  }
  return row;
}).filter(Boolean);
gable.floors.upper.push(
  { x: gableCorridorX, y: 2.86, width: gableCorridorRightX - gableCorridorX, depth: 2.6, color: oakVinyl },
  { x: gableStairEntryX, y: gableRunDividerY + innerWallThickness, width: gableFlurWallX - gableStairEntryX, depth: gableRunWidth, color: oakVinyl },
);

// Furniture: rearrange the bathroom into the north band, move Kind 1 items
// out of the stairwell zone.
gable.furniture.upper = basePlan.furniture.upper.map(row => {
  if (row.name === 'Shower') return { ...row, x: 0.37, y: 1.35 };
  if (row.name === 'Toilet') return { ...row, x: 1.35, y: 1.6 };
  if (row.name === 'Vanity' || row.type === 'vanity') return { ...row, x: 1.9, y: 2.41 };
  if (row.type === 'faucet') return { ...row, x: 2.3, y: 2.4 };
  if (row.type === 'tallCabinet' && row.x > 2) return { ...row, x: 2.72, y: 0.42 };
  if (row.type === 'wardrobe' && row.x === upperInnerLeftX) return { ...row, y: 5.7 };
  if (row.type === 'floorLamp' && row.x < upperPartitionWallX && row.y < 5.46) return { ...row, x: 2.5, y: 6.6 };
  return row;
});

// Labels: bathroom and Kind 1 get their new rects.
gable.labels.upper = basePlan.labels.upper.map(label => {
  if (label.text === 'Bad') {
    return { text: 'Bad', x: 1.85, y: 1.6, sub: '6,5 m²', rect: [upperInnerLeftX, upperInnerTopY, upperPartitionWallX, 2.86] };
  }
  if (label.text === 'Flur') {
    return { text: 'Flur', x: 4.2, y: 3.4, sub: '1,43 × 6,12 m · 8,7 m²', rect: [upperPartitionInnerX, upperInnerTopY, upperStairRightX, upperKind2WallY] };
  }
  if (label.text === 'Kind 1') {
    return { text: 'Kind 1', x: 1.85, y: 7.66, sub: '2,96 × 4,08 m · 12,1 m²', rect: [upperInnerLeftX, 5.62, upperPartitionWallX, upperInnerBottomY] };
  }
  return label;
});

// Doors: bathroom door moves north, Kind 1 door shifts down, new corridor door.
gable.doors.upper = basePlan.doors.upper.map(door => {
  if (door.fixed === upperPartitionWallX + innerWallThickness / 2 && door.start === upperBathroomDoorStart) {
    return { ...door, start: gableBadDoorStart };
  }
  if (door.fixed === upperPartitionWallX + innerWallThickness / 2 && door.start === 5.44) {
    return { ...door, start: gableKind1DoorStart, width: 0.85 };
  }
  return door;
});
gable.doors.upper.push(
  { axis: "vertical", fixed: upperPartitionWallX + innerWallThickness / 2, start: gableCorridorDoorStart, width: 0.9, hinge: "start", swing: 1 },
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
  .map(wall => {
    if (wall.x === upperInnerLeftX && wall.y === upperKind1WallY) return { ...wall, y: 5.46 };
    if (wall.x === upperPartitionWallX) {
      return {
        ...wall,
        y: upperInnerTopY,
        depth: upperInnerBottomY - upperInnerTopY,
        openings: [opening(gableBadDoorStart, 0.91), opening(gableCorridorDoorStart, 0.9), opening(gableKind1DoorStart, 0.85)],
      };
    }
    return wall;
  }).concat([
    { x: upperInnerLeftX, y: 2.86, width: 2.96, depth: innerWallThickness, openings: [] },
    { x: gableStairWallX, y: gableStairTopY, width: innerWallThickness, depth: gableStairBottomY - gableStairTopY, openings: [opening(4.35, 0.9, 0, 2.1)] },
    { x: gableStairEntryX - 0.98, y: gableRunDividerY, width: 0.98, depth: innerWallThickness, openings: [] },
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
