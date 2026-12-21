// Model assembly: builds the ground floor contents, then defines buildUpper()
// (called by haus-3d-bedienung.js). Requires the render/* modules above.

renderFloors(groundGroup, F.ground, config.floors.ground, .1);
renderWallFloors(groundGroup, F.ground, config.walls.ground, config.floors.ground, .1);
renderFurniture(groundGroup, F.ground, config.furniture.ground);
config.labels.ground.forEach(item => groundGroup.add(makeLabel(item.text, F.ground, item.x, item.y, item.sub)));
config.walls.ground.forEach(spec => renderWall(groundGroup, F.ground, spec));
renderWindows(groundGroup, F.ground, config.windows.ground);
renderWindowPlanMarks(groundGroup, F.ground, config.windows.ground, outlines.ground, .12);
renderDimensions(groundGroup, F.ground, config.labels.ground, outlines.ground);
renderDoorSymbols(groundGroup, F.ground, config.doors.ground, .12);
groundDoorActuators = renderDoors(groundGroup, F.ground, config.doors.ground);
renderStairs();

function buildUpper() {
  upperGroup.children.slice().forEach(child => upperGroup.remove(child));
  renderFloors(upperGroup, F.upper, config.floors.upper, .2);
  renderWallFloors(upperGroup, F.upper, [...config.walls.upperOuter, ...config.walls.upperInner], config.floors.upper, .2);
  renderFurniture(upperGroup, F.upper, config.furniture.upper);
  config.labels.upper.forEach(item => upperGroup.add(makeLabel(item.text, F.upper, item.x, item.y, item.sub)));
  config.walls.upperOuter.forEach(spec => renderWall(upperGroup, F.upper, spec));
  config.walls.upperInner.forEach(spec => renderWall(upperGroup, F.upper, spec));
  renderWindows(upperGroup, F.upper, config.windows.upper);
  renderWindowPlanMarks(upperGroup, F.upper, config.windows.upper, outlines.upper, .22);
  renderDimensions(upperGroup, F.upper, config.labels.upper, outlines.upper);
  renderDoorSymbols(upperGroup, F.upper, config.doors.upper, .22);
  upperDoorActuators = renderDoors(upperGroup, F.upper, config.doors.upper);
  applyDoorOpening();
  buildUpperRoof(upperGroup);
  applyLabels();
}
