import { F, groundGroup, stairGroup, upperGroup } from './haus-3d/01-grundstueck';
import { renderFloors, renderWallFloors } from './haus-3d/render/floors';
import { config } from './haus-3d';
import { renderFurniture } from './haus-3d/render/furniture';
import { makeLabel, outlines } from './haus-3d/render/primitives';
import { renderWall } from './haus-3d/render/walls';
import { renderWindowPlanMarks, renderWindows } from './haus-3d/render/windows';
import { renderDimensions } from './haus-3d/render/dimensions';
import { renderDoorSymbols, renderDoors } from './haus-3d/render/doors';
import { applyDoorOpening, applyLabels, doorState } from './haus-3d/controls/state';
import { renderInteriorLights } from './haus-3d/render/interior-lights';
import { renderStairs } from './haus-3d/render/stairs';
import { buildCellar } from './haus-3d/render/cellar';
import { buildGroundCeiling, buildUpperRoof } from './haus-3d/render/roof';
import { buildEntrance } from './haus-3d/05-eingang-terrasse';
import { view } from './haus-3d/controls/view';
// Model assembly: builds the ground floor contents, then defines buildUpper()
// (called by haus-3d-bedienung.js). Requires the render/* modules above.

export function buildGround() {
  groundGroup.children.slice().forEach(child => groundGroup.remove(child));
  renderFloors(groundGroup, config.floors.ground, .1);
  renderWallFloors(groundGroup, config.walls.ground, config.floors.ground, .1);
  renderFurniture(groundGroup, F.ground, config.furniture.ground);
  config.labels.ground.forEach(item => groundGroup.add(makeLabel(item.text, item.x, item.y, item.sub)));
  config.walls.ground.forEach((spec, i) => renderWall(groundGroup, spec, 'EG', i));
  renderWindows(groundGroup, config.windows.ground, 'EG');
  renderWindowPlanMarks(groundGroup, config.windows.ground, outlines.ground, .12);
  renderDimensions(groundGroup, config.labels.ground, outlines.ground);
  renderDoorSymbols(groundGroup, config.doors.ground, .12);
  doorState.groundActuators = renderDoors(groundGroup, config.doors.ground, 'EG');
  renderInteriorLights(groundGroup, 'ground');
}

export function buildStairs() {
  stairGroup.children.slice().forEach(child => stairGroup.remove(child));
  renderStairs();
}

export function rebuildModel() {
  buildGround();
  buildStairs();
  buildUpper();
  buildCellar();
  buildGroundCeiling();
  buildEntrance();
  view();
}

buildGround();
buildStairs();

export function buildUpper() {
  upperGroup.children.slice().forEach(child => upperGroup.remove(child));
  renderFloors(upperGroup, config.floors.upper, .2);
  renderWallFloors(upperGroup, [...config.walls.upperOuter, ...config.walls.upperInner], config.floors.upper, .2);
  renderFurniture(upperGroup, F.upper, config.furniture.upper);
  config.labels.upper.forEach(item => upperGroup.add(makeLabel(item.text, item.x, item.y, item.sub)));
  [...config.walls.upperOuter, ...config.walls.upperInner]
    .forEach((spec, i) => renderWall(upperGroup, spec, 'OG', i));
  renderWindows(upperGroup, config.windows.upper, 'OG');
  renderWindowPlanMarks(upperGroup, config.windows.upper, outlines.upper, .22);
  renderDimensions(upperGroup, config.labels.upper, outlines.upper);
  renderDoorSymbols(upperGroup, config.doors.upper, .22);
  doorState.upperActuators = renderDoors(upperGroup, config.doors.upper, 'OG');
  applyDoorOpening();
  renderInteriorLights(upperGroup, 'upper');
  buildUpperRoof(upperGroup);
  applyLabels();
}
