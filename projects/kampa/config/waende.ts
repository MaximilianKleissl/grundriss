import { entranceDoorStart, entranceDoorWidth, groundBadWallY, groundBathroomRight, groundInnerBottomY, groundInnerLeftX, groundInnerRightX, groundInnerTopY, groundOuterLeftX, groundOuterTopY, groundStairDividerX, groundStairLeftX, groundStairRightX, hallwayWardrobeDepth, hallwayWardrobeY, hwrPassageStart, hwrPassageWidth, innerWallThickness, opening, outerWallThickness, terraceDiningDoorStart, terraceDiningOpeningWidth, terraceDoorWidth, terraceKitchenDoorStart, upperAnkleideWallY, upperBadWallBottomY, upperBadWallTopY, upperBathroomDoorStart, upperBathroomRight, upperDressingDoorStart, upperDressingDoorWidth, upperInnerBottomY, upperInnerLeftX, upperInnerRightX, upperInnerTopY, upperKind1WallY, upperKind2WallY, upperOuterLeftX, upperOuterTopY, upperPartitionInnerX, upperPartitionWallX, upperRoomStartX, upperStairDividerX, upperStairRightX } from './masse';
import type { FloorRows, StairsConfig, WallConfig, WallRow, WindowRow } from './types';
// Wall between the staircase and the HWR. The openings leave everything
// below the walking surface open, so the space under the stairs stays
// accessible from the HWR.
export function createStairToHwrWall(stairs: StairsConfig): WallRow {
  const s = stairs;
  const dy = (s.entry - s.landing) / s.steps;
  const openings = [opening(s.outer, s.landing - s.outer, 0, s.height)];
  for (let i = 0; i < s.steps; i++) {
    openings.push(opening(
      s.landing + dy * i,
      dy,
      0,
      s.height + s.height * (i + 1) / s.steps
    ));
  }
  return {
    name: "Wand Treppe–HWR (über der Treppe)",
    x: s.runB.start + s.runB.width,
    y: s.outer,
    width: innerWallThickness,
    depth: s.entry - s.outer,
    openings,
  };
}

export function createWaendeConfig(stairs: StairsConfig, windows: FloorRows<WindowRow>): WallConfig {
  const stairToHwrWall = createStairToHwrWall(stairs);
  const walls: WallConfig = {
  ground: [
    {
      name: "Außenwand oben (Bad/HWR)",
      x: groundOuterLeftX,
      y: groundOuterTopY,
      width: 8.5,
      depth: outerWallThickness,
      openings: [],
      outer: true,
    },
    {
      name: "Außenwand unten (Wohnen/Essen)",
      x: groundOuterLeftX,
      y: groundInnerBottomY,
      width: 8.5,
      depth: outerWallThickness,
      openings: [],
      outer: true,
    },
    {
      name: "Außenwand links (Eingang)",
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
    {
      name: "Wand Bad–Treppe",
      x: groundBathroomRight,
      y: groundInnerTopY,
      width: innerWallThickness,
      depth: 2.65,
      openings: [],
    },
    {
      name: "Wand Bad–Flur",
      x: groundInnerLeftX,
      y: groundBadWallY,
      width: groundStairLeftX - groundInnerLeftX,
      depth: innerWallThickness,
      openings: [opening(0.51, 0.88)],
    },
    {
      name: "Wand Treppenmitte/Flur–Küche",
      x: groundStairDividerX,
      y: 1.37,
      width: innerWallThickness,
      depth: 4.21,
      openings: [opening(3.73, 0.88, 0, 2.05)],
    },
    {
      name: "Wand HWR–Küche (versteckter Durchgang)",
      x: groundStairRightX,
      y: groundBadWallY,
      width: groundInnerRightX - groundStairRightX,
      depth: innerWallThickness,
      openings: [opening(hwrPassageStart, hwrPassageWidth)],
    },
    {
      name: "Wand Flur–Wohnen/Essen (hinter Garderobe)",
      x: groundInnerLeftX,
      y: hallwayWardrobeY + hallwayWardrobeDepth,
      width: groundStairRightX - groundInnerLeftX,
      depth: innerWallThickness,
      openings: [],
    },
    stairToHwrWall,
  ],
  upperOuter: [
    {
      name: "Außenwand oben (Bad/Schlafzimmer)",
      x: upperOuterLeftX,
      y: upperOuterTopY,
      width: 8.5,
      depth: outerWallThickness,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      name: "Außenwand unten (Kind 1/Kind 2)",
      x: upperOuterLeftX,
      y: upperInnerBottomY,
      width: 8.5,
      depth: outerWallThickness,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      name: "Außenwand links (Bad/Kind 1)",
      x: upperOuterLeftX,
      y: upperInnerTopY,
      width: outerWallThickness,
      depth: upperInnerBottomY - upperInnerTopY,
      openings: [],
      outer: true,
      upper: true,
    },
    {
      name: "Außenwand rechts (Schlafzimmer/Ankleide/Kind 2)",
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
      name: "Wand Bad–Treppe",
      x: upperBathroomRight,
      y: upperInnerTopY,
      width: innerWallThickness,
      depth: 2.01,
      openings: [],
    },
    { name: "Wand Bad/Flur–Treppe (waagerecht)", x: upperBathroomRight, y: upperBadWallTopY, width: upperStairDividerX + innerWallThickness - upperBathroomRight, depth: innerWallThickness, openings: [] },
    { name: "Wand Treppe (senkrecht)", x: upperStairDividerX, y: 1.37, width: innerWallThickness, depth: 0.99, openings: [] },
    {
      name: "Trennwand Bad/Kind 1–Flur/Ankleide/Kind 2",
      x: upperPartitionWallX,
      y: upperBadWallBottomY,
      width: innerWallThickness,
      depth: 7.18,
      openings: [opening(upperBathroomDoorStart, 0.91), opening(5.44, 0.9)],
    },
    {
      name: "Wand Bad–Kind 1",
      x: upperInnerLeftX,
      y: upperKind1WallY,
      width: 2.96,
      depth: innerWallThickness,
      openings: [],
    },
    {
      name: "Wand Flur–Schlafzimmer/Ankleide",
      x: upperStairRightX,
      y: upperInnerTopY,
      width: innerWallThickness,
      depth: 6.12,
      openings: [
        opening(3.17, 0.89),
        opening(upperDressingDoorStart, upperDressingDoorWidth),
      ],
    },
    {
      name: "Wand Schlafzimmer–Ankleide",
      x: upperRoomStartX,
      y: upperAnkleideWallY,
      width: upperInnerRightX - upperRoomStartX,
      depth: innerWallThickness,
      openings: [],
    },
    {
      name: "Wand Flur/Ankleide–Kind 2",
      x: upperPartitionInnerX,
      y: upperKind2WallY,
      width: 4.64,
      depth: innerWallThickness,
      openings: [opening(3.59, 0.9)],
    },
  ],
};

  addWindowOpenings(walls.ground, windows.ground);
  addWindowOpenings([...walls.upperOuter, ...walls.upperInner], windows.upper);
  return walls;
}

export function addWindowOpenings(walls: WallRow[], windows: WindowRow[]) {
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

