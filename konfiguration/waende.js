window.HAUS_KONFIGURATION.walls = {
  ground: [
    {
      x: 28,
      y: 112,
      width: 1107,
      depth: groundOuterWallThickness,
      openings: [
        opening(
          garageAccessDoorStart,
          garageAccessDoorWidth,
          0,
          siteFeatures.garage.accessDoorHeight,
        ),
      ],
      outer: true,
    },
    {
      x: 28,
      y: 1375,
      width: 1107,
      depth: groundOuterWallThickness,
      openings: [],
      outer: true,
    },
    {
      x: 28,
      y: 158,
      width: groundOuterWallThickness,
      depth: 1217,
      openings: [
        opening(entranceDoorStart, entranceDoorWidth, 0, 2.1),
      ],
      outer: true,
    },
    {
      x: 1088,
      y: 158,
      width: groundOuterWallThickness,
      depth: 1217,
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
      y: 158,
      width: groundInnerWallThickness,
      depth: 345,
      openings: [],
    },
    {
      x: 75,
      y: 485,
      width: groundStairLeftX - 75,
      depth: groundInnerWallThickness,
      openings: [opening(95, 115)],
    },
    {
      x: groundStairDividerX,
      y: 290,
      width: groundInnerWallThickness,
      depth: 548,
      openings: [opening(597, 115, 0, 2.05)],
    },
    {
      x: groundStairRightX,
      y: 485,
      width: 1088 - groundStairRightX,
      depth: groundInnerWallThickness,
      openings: [opening(hwrPassageStart, hwrPassageWidth)],
    },
    {
      x: 75,
      y: 820,
      width: groundStairRightX - 75,
      depth: groundInnerWallThickness,
      openings: [],
    },
  ],
  upperOuter: [
    {
      x: 143,
      y: 154,
      width: 1076,
      depth: upperOuterWallThickness,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      x: 143,
      y: 1382,
      width: 1076,
      depth: upperOuterWallThickness,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      x: 143,
      y: 200,
      width: upperOuterWallThickness,
      depth: 1182,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      x: 1173,
      y: 200,
      width: upperOuterWallThickness,
      depth: 1182,
      openings: [],
      outer: true,
      upper: true,
    },
  ],
  upperInner: [
    {
      x: upperBathroomRight,
      y: 200,
      width: upperInnerWallThickness,
      depth: 255,
      openings: [],
    },
    { x: upperBathroomRight, y: 453, width: upperStairDividerX + upperInnerWallThickness - upperBathroomRight, depth: upperInnerWallThickness, openings: [] },
    { x: upperStairDividerX, y: 327.08, width: upperInnerWallThickness, depth: 125.92, openings: [] },
    {
      x: 565,
      y: 473,
      width: upperInnerWallThickness,
      depth: 909,
      openings: [opening(upperBathroomDoorStart, 115), opening(843, 114)],
    },
    {
      x: 190,
      y: 735,
      width: 375,
      depth: upperInnerWallThickness,
      openings: [],
    },
    {
      x: upperStairRightX,
      y: 200,
      width: upperInnerWallThickness,
      depth: 775,
      openings: [
        opening(555, 113),
        opening(upperDressingDoorStart, upperDressingDoorWidth),
      ],
    },
    {
      x: upperRoomStartX,
      y: 682,
      width: 1173 - upperRoomStartX,
      depth: upperInnerWallThickness,
      openings: [],
    },
    {
      x: 585,
      y: 975,
      width: 588,
      depth: upperInnerWallThickness,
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
