import { F, groundGroup, stairGroup, upperGroup } from './scene';
import { renderFloors, renderWallFloors } from './render/floors';
import { config } from './runtime';
import { renderFurniture } from './render/furniture';
import { getOutlines, makeLabel } from './render/primitives';
import { renderOuterFacades, renderWall } from './render/walls';
import { renderWindowPlanMarks, renderWindows } from './render/windows';
import { renderDimensions } from './render/dimensions';
import { renderDoorSymbols, renderDoors } from './render/doors';
import { renderInteriorLights } from './render/interior-lights';
import { renderStairs } from './render/stairs';
import { buildCellar } from './render/cellar';
import { buildGroundCeiling, buildUpperRoof } from './render/roof';

let groundActuators: Array<(amount: number) => void> = [];
let upperActuators: Array<(amount: number) => void> = [];
let doorOpeningAmount = 0;

export function applyDoorOpening(amount: number): void {
  doorOpeningAmount = amount;
  [...groundActuators, ...upperActuators].forEach(update => update(amount));
}

export function buildGround(): void {
  groundGroup.children.slice().forEach(child => groundGroup.remove(child));
  const outlines = { ground: getOutlines('ground') };
  renderFloors(groundGroup, config.floors.ground, .1);
  renderWallFloors(groundGroup, config.walls.ground, config.floors.ground, .1);
  renderFurniture(groundGroup, F.ground, config.furniture.ground);
  config.labels.ground.forEach(item => groundGroup.add(makeLabel(item.text, item.x, item.y, item.sub)));
  config.walls.ground.forEach((spec, i) => renderWall(groundGroup, spec, 'EG', i));
  renderOuterFacades(groundGroup, config.walls.ground, 'ground');
  renderWindows(groundGroup, config.windows.ground, 'EG');
  renderWindowPlanMarks(groundGroup, config.windows.ground, outlines.ground, .12);
  renderDimensions(groundGroup, config.labels.ground, outlines.ground);
  renderDoorSymbols(groundGroup, config.doors.ground, .12);
  groundActuators = renderDoors(groundGroup, config.doors.ground, 'EG');
  applyDoorOpening(doorOpeningAmount);
  renderInteriorLights(groundGroup, 'ground');
}

export function buildStairs(): void {
  stairGroup.children.slice().forEach(child => stairGroup.remove(child));
  renderStairs();
}

export function buildUpper(): void {
  upperGroup.children.slice().forEach(child => upperGroup.remove(child));
  const outlines = { upper: getOutlines('upper') };
  renderFloors(upperGroup, config.floors.upper, .2);
  renderWallFloors(upperGroup, [...config.walls.upperOuter, ...config.walls.upperInner], config.floors.upper, .2);
  renderFurniture(upperGroup, F.upper, config.furniture.upper);
  config.labels.upper.forEach(item => upperGroup.add(makeLabel(item.text, item.x, item.y, item.sub)));
  [...config.walls.upperOuter, ...config.walls.upperInner]
    .forEach((spec, i) => renderWall(upperGroup, spec, 'OG', i));
  renderOuterFacades(upperGroup, config.walls.upperOuter, 'upper', .2);
  renderWindows(upperGroup, config.windows.upper, 'OG');
  renderWindowPlanMarks(upperGroup, config.windows.upper, outlines.upper, .22);
  renderDimensions(upperGroup, config.labels.upper, outlines.upper);
  renderDoorSymbols(upperGroup, config.doors.upper, .22);
  upperActuators = renderDoors(upperGroup, config.doors.upper, 'OG');
  applyDoorOpening(doorOpeningAmount);
  renderInteriorLights(upperGroup, 'upper');
  buildUpperRoof(upperGroup);
}

export function assembleHouseModel(): void {
  buildGround();
  buildStairs();
  buildUpper();
  buildCellar();
  buildGroundCeiling();
}

buildGround();
buildStairs();
