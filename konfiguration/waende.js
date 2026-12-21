window.HAUS_KONFIGURATION.walls = {
  ground: [
    {
      x: groundOuterLeftX,
      y: groundOuterTopY,
      width: 1107,
      depth: outerWallThickness,
      openings: [],
      outer: true,
    },
    {
      x: groundOuterLeftX,
      y: groundInnerBottomY,
      width: 1107,
      depth: outerWallThickness,
      openings: [],
      outer: true,
    },
    {
      x: groundOuterLeftX,
      y: groundInnerTopY,
      width: outerWallThickness,
      depth: groundInnerBottomY - groundInnerTopY,
      openings: [
        opening(entranceDoorStart, entranceDoorWidth, 0, 2.1),
      ],
      outer: true,
    },
    {
      x: groundInnerRightX,
      y: groundInnerTopY,
      width: outerWallThickness,
      depth: groundInnerBottomY - groundInnerTopY,
      openings: [
        opening(terraceKitchenDoorStart, terraceDoorWidth, 0, 2.2),
        opening(
          terraceDiningDoorStart,
          terraceDiningOpeningWidth,
          0,
          2.2,
        ),
      ],
      outer: true,
    },
    {
      x: groundBathroomRight,
      y: groundInnerTopY,
      width: innerWallThickness,
      depth: 345,
      openings: [],
    },
    {
      x: groundInnerLeftX,
      y: groundBadWallY,
      width: groundStairLeftX - groundInnerLeftX,
      depth: innerWallThickness,
      openings: [opening(95, 115)],
    },
    {
      x: groundStairDividerX,
      y: 290,
      width: innerWallThickness,
      depth: 548,
      openings: [opening(597, 115, 0, 2.05)],
    },
    {
      x: groundStairRightX,
      y: groundBadWallY,
      width: groundInnerRightX - groundStairRightX,
      depth: innerWallThickness,
      openings: [opening(hwrPassageStart, hwrPassageWidth)],
    },
    {
      x: groundInnerLeftX,
      y: hallwayWardrobeY + hallwayWardrobeDepth,
      width: groundStairRightX - groundInnerLeftX,
      depth: innerWallThickness,
      openings: [],
    },
  ],
  upperOuter: [
    {
      x: upperOuterLeftX,
      y: upperOuterTopY,
      width: 1076,
      depth: outerWallThickness,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      x: upperOuterLeftX,
      y: upperInnerBottomY,
      width: 1076,
      depth: outerWallThickness,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      x: upperOuterLeftX,
      y: upperInnerTopY,
      width: outerWallThickness,
      depth: upperInnerBottomY - upperInnerTopY,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      x: upperInnerRightX,
      y: upperInnerTopY,
      width: outerWallThickness,
      depth: upperInnerBottomY - upperInnerTopY,
      openings: [],
      outer: true,
      upper: true,
    },
  ],
  upperInner: [
    {
      x: upperBathroomRight,
      y: upperInnerTopY,
      width: innerWallThickness,
      depth: 255,
      openings: [],
    },
    { x: upperBathroomRight, y: upperBadWallTopY, width: upperStairDividerX + innerWallThickness - upperBathroomRight, depth: innerWallThickness, openings: [] },
    { x: upperStairDividerX, y: 327.08, width: innerWallThickness, depth: 125.92, openings: [] },
    {
      x: upperPartitionWallX,
      y: upperBadWallBottomY,
      width: innerWallThickness,
      depth: 909,
      openings: [opening(upperBathroomDoorStart, 115), opening(843, 114)],
    },
    {
      x: upperInnerLeftX,
      y: upperKind1WallY,
      width: 375,
      depth: innerWallThickness,
      openings: [],
    },
    {
      x: upperStairRightX,
      y: upperInnerTopY,
      width: innerWallThickness,
      depth: 775,
      openings: [
        opening(555, 113),
        opening(upperDressingDoorStart, upperDressingDoorWidth),
      ],
    },
    {
      x: upperRoomStartX,
      y: upperAnkleideWallY,
      width: upperInnerRightX - upperRoomStartX,
      depth: innerWallThickness,
      openings: [],
    },
    {
      x: upperPartitionInnerX,
      y: upperKind2WallY,
      width: 588,
      depth: innerWallThickness,
      openings: [opening(598, 114)],
    },
  ],
};

const configuredWalls = window.HAUS_KONFIGURATION.walls;
const configuredWindows = window.HAUS_KONFIGURATION.windows;
function addWindowOpenings(walls, windows) {
  walls.forEach(wall => {
    const horizontal = wall.width > wall.depth;
    const openings = wall.openings || [];
    windows.filter(win =>
      win.x + win.width > wall.x && win.x < wall.x + wall.width &&
      win.y + win.depth > wall.y && win.y < wall.y + wall.depth
    ).forEach(win => {
      const start = horizontal ? win.x : win.y, width = horizontal ? win.width : win.depth;
      const covered = openings.some(opening => start >= opening.start - 1e-6 && start + width <= opening.start + opening.width + 1e-6);
      if (!covered) openings.push(opening(start, width, win.sill, win.sill + win.height));
    });
    wall.openings = openings;
  });
}
addWindowOpenings(configuredWalls.ground, configuredWindows.ground);
addWindowOpenings([...configuredWalls.upperOuter, ...configuredWalls.upperInner], configuredWindows.upper);
