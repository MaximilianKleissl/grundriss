function addNeighborHouse(side, appearance) {
  const frontZ = neighborConfig.streetSetback;
  const houseSpanX = neighborConfig.houseLength;
  const houseSpanZ = neighborConfig.houseWidth;
  const eavesHeight = neighborConfig.eavesHeight + neighborConfig.heightIncrease;
  const roofRise = neighborConfig.roofRise;
  const secondStoryWindowY =
    neighborConfig.eavesHeight + neighborConfig.heightIncrease / 2 + .05;
  const wallMaterial = material(appearance.wallColor, .9);
  wallMaterial.side = THREE.DoubleSide;
  const roofMaterial = material(appearance.roofColor, .86);
  const boundaryX = side * plotWidthAt(frontZ + houseSpanZ / 2) / 2;
  const house = new THREE.Group();
  house.name = side < 0 ? 'neighborHouseLeft' : 'neighborHouseRight';
  house.position.set(
    boundaryX + side * houseSpanX / 2,
    plot.slope * frontZ + .02,
    frontZ
  );
  house.rotation.x = -Math.atan(plot.slope);
  neighborPropertiesGroup.add(house);

  addSiteBox(
    house,
    houseSpanX,
    eavesHeight,
    houseSpanZ,
    wallMaterial,
    0,
    eavesHeight / 2,
    houseSpanZ / 2
  );

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-houseSpanZ / 2, eavesHeight);
  gableShape.lineTo(houseSpanZ / 2, eavesHeight);
  gableShape.lineTo(0, eavesHeight + roofRise);
  gableShape.closePath();
  const gableGeometry = new THREE.ShapeGeometry(gableShape);
  gableGeometry.rotateY(Math.PI / 2);
  [-1, 1].forEach(sideX => {
    const gable = new THREE.Mesh(gableGeometry, wallMaterial);
    gable.position.set(sideX * houseSpanX / 2, 0, houseSpanZ / 2);
    gable.castShadow = true;
    gable.receiveShadow = true;
    house.add(gable);
  });

  const roofHalfDepth = houseSpanZ / 2;
  const roofSlopeLength = Math.hypot(roofHalfDepth, roofRise);
  [-1, 1].forEach(roofSide => {
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(houseSpanX, .18, roofSlopeLength),
      roofMaterial
    );
    roof.position.set(
      0,
      eavesHeight + roofRise / 2,
      houseSpanZ / 2 + roofSide * roofHalfDepth / 2
    );
    roof.rotation.x = roofSide * Math.atan(roofRise / roofHalfDepth);
    roof.castShadow = true;
    roof.receiveShadow = true;
    house.add(roof);
  });

  addSiteBox(house, 1.05, 2.15, .08, neighborDoorMaterial, 0, 1.075, -.045);
  [1.55, secondStoryWindowY].forEach(y => {
    [-2.25, 2.25].forEach(x => {
      addNeighborWindow(house, x, y, -.045, 1.15, 1.25);
    });
  });
  [-1.15, 1.15].forEach(x => {
    addNeighborWindow(
      house,
      x,
      eavesHeight + .62,
      -.045,
      .72,
      .72
    );
  });
  addNeighborWindow(
    house,
    0,
    secondStoryWindowY,
    houseSpanZ / 2,
    .8,
    .9,
    side,
    houseSpanX
  );
}

addNeighborHouse(-1, neighborConfig.houses.terraceSide);
addNeighborHouse(1, neighborConfig.houses.drivewaySide);
const terraceSideWallStartZ = neighborConfig.streetSetback + neighborConfig.houseWidth;
const terraceSideWallEndZ = plot.length;
const terraceSideWallStartX = -plotWidthAt(terraceSideWallStartZ) / 2;
const terraceSideWallEndX = -plotWidthAt(terraceSideWallEndZ) / 2;
const terraceSideWallMaterial = material(HAUS_THEME.neutrals.stone, .92);
terraceSideWallMaterial.side = THREE.DoubleSide;
function addBoundaryWall(parent, startX, startZ, endX, endZ, height, thickness, meshMaterial, name) {
  const dx = endX - startX;
  const dz = endZ - startZ;
  const length = Math.hypot(dx, dz);
  const halfNormalX = dz / length * thickness / 2;
  const halfNormalZ = -dx / length * thickness / 2;
  const startY = plot.slope * startZ + .02;
  const endY = plot.slope * endZ + .02;
  const vertices = [
    [startX + halfNormalX, startY, startZ + halfNormalZ],
    [endX + halfNormalX, endY, endZ + halfNormalZ],
    [endX + halfNormalX, endY + height, endZ + halfNormalZ],
    [startX + halfNormalX, startY + height, startZ + halfNormalZ],
    [startX - halfNormalX, startY, startZ - halfNormalZ],
    [endX - halfNormalX, endY, endZ - halfNormalZ],
    [endX - halfNormalX, endY + height, endZ - halfNormalZ],
    [startX - halfNormalX, startY + height, startZ - halfNormalZ],
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices.flat(), 3)
  );
  geometry.setIndex([
    0, 1, 2, 0, 2, 3,
    4, 6, 5, 4, 7, 6,
    0, 3, 7, 0, 7, 4,
    1, 5, 6, 1, 6, 2,
    3, 2, 6, 3, 6, 7,
    0, 4, 5, 0, 5, 1,
  ]);
  geometry.computeVertexNormals();
  const wall = new THREE.Mesh(geometry, meshMaterial);
  wall.name = name;
  wall.castShadow = true;
  wall.receiveShadow = true;
  parent.add(wall);
}
addBoundaryWall(
  neighborPropertiesGroup,
  terraceSideWallStartX,
  terraceSideWallStartZ,
  terraceSideWallEndX,
  terraceSideWallEndZ,
  neighborConfig.rearBoundaryWallHeight,
  neighborConfig.rearBoundaryWallThickness,
  terraceSideWallMaterial,
  'terraceSideRearBoundaryWall'
);
const drivewaySideWallStartX = plotWidthAt(terraceSideWallStartZ) / 2;
const drivewaySideWallEndX = plotWidthAt(terraceSideWallEndZ) / 2;
addBoundaryWall(
  neighborPropertiesGroup,
  drivewaySideWallStartX,
  terraceSideWallStartZ,
  drivewaySideWallEndX,
  terraceSideWallEndZ,
  neighborConfig.drivewaySideBoundaryWallHeight,
  neighborConfig.rearBoundaryWallThickness,
  terraceSideWallMaterial,
  'drivewaySideRearBoundaryWall'
);
