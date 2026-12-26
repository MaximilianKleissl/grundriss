import { HAUS_THEME } from './theme';
// Everything outside the house. Requires theme.ts and masse.ts.
export const siteFeatures = (() => {
  const neighborYellow = "#e2bf58";
  const neighborOrange = "#ca6b30";
  const exteriorColors = (wallColor: string = HAUS_THEME.walls.exterior) => ({
    wallColor,
    roofColor: HAUS_THEME.walls.roof,
  });

  const cellarWindow = (x: number, y: number, width: number, depth: number) => ({
    x, y, width, depth, sill: 1.6, height: 0.6, fixed: false,
  });
  // Front/rear windows run along x, side windows along y.
  const frontWindow = (x: number, y: number) => cellarWindow(x, y, 1.15, 0.36);
  const sideWindow = (x: number, y: number) => cellarWindow(x, y, 0.36, 1.15);

  return {
    terrace: {
      width: 5,
      length: 8,
      frontOverhang: 2,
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
      ...exteriorColors(neighborYellow),
    },
    cellar: {
      depth: 2.5,
      floorThickness: 0.18,
      windows: [
        frontWindow(1.32, 0),
        frontWindow(5.93, 0),
        frontWindow(2.47, 9.7),
        frontWindow(5.93, 9.7),
        sideWindow(0, 3.75),
        sideWindow(8.14, 6.05),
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
      rearBoundaryWallHeight: 1,
      rearBoundaryWallThickness: 0.2,
      drivewaySideBoundaryWallHeight: 1,
      houses: {
        // From the site plan. houseWidth: along the boundary, houseLength:
        // away from it. annexes: flat-roofed, from z0 to z1 on the boundary.
        terraceSide: {
          ...exteriorColors(neighborYellow),
          streetSetback: 3.6, houseWidth: 8.6, houseLength: 8.5,
          eavesHeight: 4.9, roofRise: 4.1,
          annexes: [
            { z0: 12.2, z1: 16.9, depth: 7.5, height: 3.8 },
            { z0: 16.9, z1: 23.8, depth: 7, height: 4.45 },
          ],
        },
        drivewaySide: {
          ...exteriorColors(neighborOrange),
          streetSetback: 2.9, houseWidth: 9, houseLength: 11,
          eavesHeight: 4.8, roofRise: 4.4,
          annexes: [{ z0: 11.9, z1: 15.2, depth: 3.3, height: 3.9 }],
        },
      },
    },
    garden: {
      // Distances from the street edge and the terrace-side (southern) boundary.
      conifers: [
        { crownDiameter: 5, trunkCircumference: .6, streetDistance: 2.7, southBoundaryDistance: 7, height: 8.5 },
        { crownDiameter: 6, trunkCircumference: 1.1, streetDistance: 8.3, southBoundaryDistance: 5.7, height: 10.5 },
      ],
      hedge: { x: -9.25, startZ: 2.5, spacing: 2.25, count: 6 },
      streetHedge: {
        z: 0.55,
        inset: 1,
        spacing: 0.9,
        scale: 2,
        baseHeight: 0.18,
        openingWidth: 3.5,
      },
      frontBorder: { x: -8.8, z: 7, width: 1.6, length: 11.6, flowerCount: 9 },
      terraceBed: { width: 1.1, length: 6.1, offset: 0.35, grassCount: 9, flowerCount: 5 },
      pathLights: [3, 7, 11, 15, 24.5],
      rearHedge: { startX: -10.1, width: 10.1, depth: 2.9, height: 2, zOffset: 1.7 },
    },
    fence: { height: 1.8, postSpacing: 2.05, color: HAUS_THEME.oak.surface },
  };
})();
export type SiteFeatures = typeof siteFeatures;
