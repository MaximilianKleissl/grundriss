const garageConfig = config.siteFeatures.garage;
const garageAccessDoor = config.doors.ground.find(door => door.garageAccess);
if (!garageAccessDoor) throw new Error('Die Garagentür zum HWR ist nicht konfiguriert.');
const garageAnchor = housePlanPoint(
  garageAccessDoor.start + garageAccessDoor.width / 2,
  F.ground.oy
);
const garageGroup = new THREE.Group();
garageGroup.name = 'garage';
garageGroup.position.set(garageAnchor.x, houseBaseY, houseRoot.position.z);
const garageWallMaterial = material(HAUS_THEME.walls.exterior, .88);
const garageRoofMaterial = material(HAUS_THEME.neutrals.metal, .82);
const garageFloorMaterial = material(HAUS_THEME.neutrals.stone, .92);
const garageDoorMaterial = material(HAUS_THEME.neutrals.linen, .75);
const garageTrackMaterial = material(HAUS_THEME.neutrals.metal, .72, .12);
const garageAccessWidth = garageConfig.accessDoorWidth / F.ground.s;
const garageAccessHeight = garageConfig.accessDoorHeight;
const garageDoorWidth = Math.min(garageConfig.doorWidth, garageConfig.depth - .4);
const garageDoorHeight = Math.min(2.15, garageConfig.height - .25);
addSiteBox(
  garageGroup,
  garageConfig.width,
  .28,
  garageConfig.depth,
  foundationMaterial,
  0,
  -.26,
  garageConfig.depth / 2
);
addSiteBox(
  garageGroup,
  garageConfig.width,
  .12,
  garageConfig.depth,
  garageFloorMaterial,
  0,
  -.06,
  garageConfig.depth / 2
);
addSiteBox(
  garageGroup,
  .16,
  garageConfig.height,
  garageConfig.depth,
  garageWallMaterial,
  -garageConfig.width / 2 + .08,
  garageConfig.height / 2,
  garageConfig.depth / 2
);
const garageAccessSideWidth = (garageConfig.width - garageAccessWidth) / 2;
[-1, 1].forEach(side => {
  addSiteBox(
    garageGroup,
    garageAccessSideWidth,
    garageConfig.height,
    .16,
    garageWallMaterial,
    side * (garageAccessWidth / 2 + garageAccessSideWidth / 2),
    garageConfig.height / 2,
    .08
  );
});
addSiteBox(
  garageGroup,
  garageAccessWidth,
  garageConfig.height - garageAccessHeight,
  .16,
  garageWallMaterial,
  0,
  garageAccessHeight + (garageConfig.height - garageAccessHeight) / 2,
  .08
);
const garageDoorSideDepth = (garageConfig.depth - garageDoorWidth) / 2;
[-1, 1].forEach(side => {
  addSiteBox(
    garageGroup,
    .16,
    garageConfig.height,
    garageDoorSideDepth,
    garageWallMaterial,
    garageConfig.width / 2 - .08,
    garageConfig.height / 2,
    garageConfig.depth / 2 +
      side * (garageDoorWidth / 2 + garageDoorSideDepth / 2)
  );
});
addSiteBox(
  garageGroup,
  .16,
  garageConfig.height - garageDoorHeight,
  garageDoorWidth,
  garageWallMaterial,
  garageConfig.width / 2 - .08,
  garageDoorHeight + (garageConfig.height - garageDoorHeight) / 2,
  garageConfig.depth / 2
);
addSiteBox(
  garageGroup,
  .035,
  garageDoorHeight - .03,
  garageDoorWidth - .05,
  garageDoorMaterial,
  garageConfig.width / 2 + .015,
  garageDoorHeight / 2,
  garageConfig.depth / 2
);
for (let panel = 1; panel < 4; panel++) {
  addSiteBox(
    garageGroup,
    .012,
    .018,
    garageDoorWidth - .08,
    garageTrackMaterial,
    garageConfig.width / 2 + .04,
    garageDoorHeight * panel / 4,
    garageConfig.depth / 2
  );
}
[-1, 1].forEach(side => {
  addSiteBox(
    garageGroup,
    .035,
    garageDoorHeight,
    .025,
    garageTrackMaterial,
    garageConfig.width / 2 + .03,
    garageDoorHeight / 2,
    garageConfig.depth / 2 + side * (garageDoorWidth / 2 - .0175)
  );
});
addSiteBox(
  garageGroup,
  garageConfig.width,
  garageConfig.height,
  .16,
  garageWallMaterial,
  0,
  garageConfig.height / 2,
  garageConfig.depth - .08
);
const garageRoof = addSiteBox(
  garageGroup,
  garageConfig.width + .12,
  .16,
  garageConfig.depth,
  garageRoofMaterial,
  0,
  garageConfig.height + .08,
  garageConfig.depth / 2
);
garageRoof.name = 'garageRoof';
siteGroup.add(garageGroup);

const garageOuterX = garageAnchor.x + garageConfig.width / 2;
const drivewayCenterZ = houseRoot.position.z + garageConfig.depth / 2;
const drivewayEndX = plotWidthAt(drivewayCenterZ) / 2 - plot.walkwayWidth;
const drivewayLength = Math.max(0, drivewayEndX - garageOuterX);
let garageDrivewayGroup = null;
let garageDrivewaySurface = null;
if (drivewayLength > .05) {
  garageDrivewayGroup = new THREE.Group();
  garageDrivewayGroup.name = 'garageDriveway';
  const drivewayStartY = houseBaseY;
  const drivewayEndY = plot.slope * drivewayCenterZ + .02;
  garageDrivewayGroup.position.set(
    garageOuterX,
    (drivewayStartY + drivewayEndY) / 2 - .06,
    drivewayCenterZ
  );
  garageDrivewayGroup.rotation.z = Math.atan((drivewayEndY - drivewayStartY) / drivewayLength);
  garageDrivewaySurface = addSiteBox(
    garageDrivewayGroup,
    drivewayLength,
    .12,
    garageDoorWidth,
    material(HAUS_THEME.neutrals.metal, .9),
    drivewayLength / 2,
    0,
    0
  );
  siteGroup.add(garageDrivewayGroup);
}
garageGroup.visible = activeVariant.garage.enabled;
if (garageDrivewayGroup) garageDrivewayGroup.visible = activeVariant.garage.enabled;
