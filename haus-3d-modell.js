// Model assembly: builds the ground floor contents, then defines buildUpper()
// (called by haus-3d-bedienung.js). Requires the render/* modules above.

function buildGround() {
  groundGroup.children.slice().forEach(child => groundGroup.remove(child));
  renderFloors(groundGroup, config.floors.ground, .1);
  renderWallFloors(groundGroup, config.walls.ground, config.floors.ground, .1);
  renderFurniture(groundGroup, F.ground, config.furniture.ground);
  config.labels.ground.forEach(item => groundGroup.add(makeLabel(item.text, item.x, item.y, item.sub)));
  config.walls.ground.forEach(spec => renderWall(groundGroup, spec));
  renderWindows(groundGroup, config.windows.ground);
  renderWindowPlanMarks(groundGroup, config.windows.ground, outlines.ground, .12);
  renderDimensions(groundGroup, config.labels.ground, outlines.ground);
  renderDoorSymbols(groundGroup, config.doors.ground, .12);
  groundDoorActuators = renderDoors(groundGroup, config.doors.ground);
}

function buildStairs() {
  stairGroup.children.slice().forEach(child => stairGroup.remove(child));
  renderStairs();
}

function rebuildModel() {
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

function buildUpper() {
  upperGroup.children.slice().forEach(child => upperGroup.remove(child));
  renderFloors(upperGroup, config.floors.upper, .2);
  renderWallFloors(upperGroup, [...config.walls.upperOuter, ...config.walls.upperInner], config.floors.upper, .2);
  renderFurniture(upperGroup, F.upper, config.furniture.upper);
  config.labels.upper.forEach(item => upperGroup.add(makeLabel(item.text, item.x, item.y, item.sub)));
  config.walls.upperOuter.forEach(spec => renderWall(upperGroup, spec));
  config.walls.upperInner.forEach(spec => renderWall(upperGroup, spec));
  renderWindows(upperGroup, config.windows.upper);
  renderWindowPlanMarks(upperGroup, config.windows.upper, outlines.upper, .22);
  renderDimensions(upperGroup, config.labels.upper, outlines.upper);
  renderDoorSymbols(upperGroup, config.doors.upper, .22);
  upperDoorActuators = renderDoors(upperGroup, config.doors.upper);
  applyDoorOpening();
  buildUpperRoof(upperGroup);
  applyLabels();
}
