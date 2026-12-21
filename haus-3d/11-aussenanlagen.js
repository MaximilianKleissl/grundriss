// Everything outside the house. Requires theme.js and masse.js.
const siteFeatures = (() => {
  const exteriorColors = () => ({
    wallColor: HAUS_THEME.walls.exterior,
    roofColor: HAUS_THEME.walls.roof,
  });

  const cellarWindow = (x, y, width, depth) => ({
    x, y, width, depth, sill: 1.6, height: 0.6, fixed: false,
  });
  // Front/rear windows run along x, side windows along y.
  const frontWindow = (x, y) => cellarWindow(x, y, 150, 47);
  const sideWindow = (x, y) => cellarWindow(x, y, 47, 150);

  return {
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
    bungalow: {
      width: 8,
      length: 17,
      eavesHeight: 3,
      roofRise: 1.8,
      gapBehind: 20,
      boundaryGap: 2,
      terraceWidth: 5,
      terraceDepth: 3,
      ...exteriorColors(),
    },
    cellar: {
      depth: 2.5,
      floorThickness: 0.18,
      windows: [
        frontWindow(200, 112),
        frontWindow(800, 112),
        frontWindow(350, 1375),
        frontWindow(800, 1375),
        sideWindow(28, 600),
        sideWindow(1088, 900),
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
        terraceSide: exteriorColors(),
        drivewaySide: exteriorColors(),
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
})();