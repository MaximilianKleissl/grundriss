import { buildArmchair, buildBookshelf, buildChair, buildCornerSofa, buildCurtain, buildFloorLamp, buildHallNiche, buildHiddenDoor, buildPillow, buildPlant, buildPouf, buildRoundCoffeeTable, buildRug, buildSeatWindowFrame, buildSofa, buildStool, buildTable, buildTv, buildTvFeatureWall } from './living';
import { buildAppliance, buildApplianceDetail, buildCountertop, buildCuttingBoard, buildFaucet, buildHob, buildIsland, buildMicrowave, buildOven, buildSink } from './kitchen';
import { buildBathtub, buildShower, buildToilet, buildVanity, buildWasher } from './bathroom';
import { buildBed } from './bedroom';
import { buildCabinet } from './cabinet';
import { buildFireplace } from './fireplace';
import type { FurnitureRow, FurnitureTools } from './tools';
export function buildBox(row: FurnitureRow, t: FurnitureTools): void {
  const { x, y, width, depth, height, color, base, put } = t;
  put(x, y, width, depth, base, height, color);
}

export const furnitureBuilders: Record<string, (row: FurnitureRow, t: FurnitureTools) => void> = {
  tvFeatureWall: buildTvFeatureWall,
  seatWindowFrame: buildSeatWindowFrame,
  sofa: buildSofa,
  cornerSofa: buildCornerSofa,
  rug: buildRug,
  armchair: buildArmchair,
  pouf: buildPouf,
  roundCoffeeTable: buildRoundCoffeeTable,
  bookshelf: buildBookshelf,
  floorLamp: buildFloorLamp,
  plant: buildPlant,
  curtain: buildCurtain,
  tv: buildTv,
  pillow: buildPillow,
  coffeeTable: buildTable,
  diningTable: buildTable,
  desk: buildTable,
  chair: buildChair,
  stool: buildStool,
  hallNiche: buildHallNiche,
  hiddenDoor: buildHiddenDoor,
  island: buildIsland,
  countertop: buildCountertop,
  sink: buildSink,
  faucet: buildFaucet,
  coffeeMachine: buildAppliance,
  appliance: buildAppliance,
  applianceDetail: buildApplianceDetail,
  oven: buildOven,
  microwave: buildMicrowave,
  cuttingBoard: buildCuttingBoard,
  hob: buildHob,
  washer: buildWasher,
  shower: buildShower,
  bathtub: buildBathtub,
  toilet: buildToilet,
  vanity: buildVanity,
  bed: buildBed,
  tallCabinet: buildCabinet,
  wallCabinet: buildCabinet,
  baseCabinet: buildCabinet,
  cabinet: buildCabinet,
  wardrobe: buildCabinet,
  mediaConsole: buildCabinet,
  fireplace: buildFireplace,
};
