const treeConfig = gardenConfig.tree;
const treeGroup = new THREE.Group();
treeGroup.position.set(treeConfig.x, terrainY(treeConfig.z) + .02, treeConfig.z);
gardenGroup.add(treeGroup);
const treeBase = new THREE.Group();
treeBase.rotation.x = -Math.atan(terrainSlope(treeConfig.z));
treeGroup.add(treeBase);
const treeMulch = new THREE.Mesh(
  new THREE.CylinderGeometry(1.45, 1.45, .06, 24),
  mulchMaterial
);
treeMulch.position.y = .03;
treeMulch.receiveShadow = true;
treeBase.add(treeMulch);
const gardenStoneGeometry = new THREE.DodecahedronGeometry(1, 0);
const gardenStoneMaterial = material(HAUS_THEME.neutrals.stone, .94);
[
  [-1.22, .13, -.15, [.28, .17, .24]],
  [.98, .13, -.78, [.32, .19, .23]],
  [.62, .13, 1.18, [.24, .16, .2]],
].forEach(([x, y, z, scale]) => {
  const stone = new THREE.Mesh(gardenStoneGeometry, gardenStoneMaterial);
  stone.position.set(x, y, z);
  stone.scale.set(scale[0], scale[1], scale[2]);
  stone.rotation.set(.18, x, -.12);
  stone.castShadow = true;
  treeBase.add(stone);
});
const treeTrunk = new THREE.Mesh(
  new THREE.CylinderGeometry(.1, .17, 1.55, 8),
  barkMaterial
);
treeTrunk.position.y = .78;
treeTrunk.castShadow = true;
treeGroup.add(treeTrunk);
[
  [0, 2.15, 0, [1.05, 1.05, 1.0], 0],
  [-.63, 1.95, .18, [.72, .76, .72], 1],
  [.58, 2.05, -.12, [.78, .82, .76], 2],
  [.05, 2.75, .08, [.7, .74, .7], 1],
].forEach(([x, y, z, scale, materialIndex]) => {
  addGardenSphere(treeGroup, x, y, z, scale, treeLeafMaterials[materialIndex]);
});
[
  [1.22, 0],
  [-1.22, 0],
  [0, 1.22],
  [0, -1.22],
  [.86, .86],
  [-.86, -.86],
].forEach(([x, z]) => {
  addFlowerCluster(treeConfig.x + x, treeConfig.z + z, .08, .72);
});

const frontBorderConfig = gardenConfig.frontBorder;
const frontBorder = new THREE.Group();
frontBorder.position.set(
  frontBorderConfig.x,
  terrainY(frontBorderConfig.z) + .02,
  frontBorderConfig.z
);
frontBorder.rotation.x = -Math.atan(terrainGrade(frontBorderConfig.z - frontBorderConfig.length / 2, frontBorderConfig.z + frontBorderConfig.length / 2));
gardenGroup.add(frontBorder);
addSiteBox(
  frontBorder,
  frontBorderConfig.width,
  .14,
  frontBorderConfig.length,
  gardenEdgeMaterial,
  0,
  .07,
  0
);
addSiteBox(
  frontBorder,
  frontBorderConfig.width - .12,
  .045,
  frontBorderConfig.length - .12,
  gardenSoilMaterial,
  0,
  .14,
  0
);

for (let index = 0; index < gardenConfig.hedge.count; index++) {
  addShrub(
    gardenConfig.hedge.x,
    gardenConfig.hedge.startZ + index * gardenConfig.hedge.spacing,
    .88,
    .18
  );
}
const streetHedge = gardenConfig.streetHedge;
const streetHedgeStartX = -plot.widthAtStreet / 2 + streetHedge.inset;
const streetHedgeEndX = plot.widthAtStreet / 2 - streetHedge.inset;
const streetHedgeGroup = new THREE.Group();
streetHedgeGroup.name = 'streetHedge';
gardenGroup.add(streetHedgeGroup);
const streetOpeningX =
  plotWidthAt(houseRoot.position.z + 1.75) / 2 - plot.walkwayWidth;
const streetOpeningHalfWidth =
  streetHedge.openingWidth / 2 + streetHedge.scale * .52;
for (let x = streetHedgeStartX; x <= streetHedgeEndX; x += streetHedge.spacing) {
  if (Math.abs(x - streetOpeningX) <= streetOpeningHalfWidth) continue;
  addShrub(x, streetHedge.z, streetHedge.scale, streetHedge.baseHeight, streetHedgeGroup);
}
for (let index = 0; index < frontBorderConfig.flowerCount; index++) {
  const z = frontBorderConfig.z - frontBorderConfig.length / 2 + .75 +
    index * (frontBorderConfig.length - 1.5) / (frontBorderConfig.flowerCount - 1);
  addFlowerCluster(frontBorderConfig.x + .42, z, .18, .9);
}

const terraceBedConfig = gardenConfig.terraceBed;
const terraceOutward = new THREE.Vector3(1, 0, 0)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
const terraceBedOffset = terraceConfig.width + terraceBedConfig.offset + terraceBedConfig.width / 2;
const terraceBedX = terraceAnchor.x + terraceOutward.x * terraceBedOffset;
const terraceBedZ = terraceAnchor.z + terraceOutward.z * terraceBedOffset;
const terraceBed = new THREE.Group();
terraceBed.position.set(terraceBedX, terrainY(terraceBedZ) + .02, terraceBedZ);
terraceBed.rotation.x = -Math.atan(terrainGrade(terraceBedZ - terraceBedConfig.length / 2, terraceBedZ + terraceBedConfig.length / 2));
gardenGroup.add(terraceBed);
addSiteBox(
  terraceBed,
  terraceBedConfig.width,
  .14,
  terraceBedConfig.length,
  gardenEdgeMaterial,
  0,
  .07,
  0
);
addSiteBox(
  terraceBed,
  terraceBedConfig.width - .12,
  .045,
  terraceBedConfig.length - .12,
  gardenSoilMaterial,
  0,
  .14,
  0
);
for (let index = 0; index < terraceBedConfig.grassCount; index++) {
  const z = -terraceBedConfig.length / 2 + .55 +
    index * (terraceBedConfig.length - 1.1) / (terraceBedConfig.grassCount - 1);
  const x = terraceBedX + (index % 2 ? .25 : -.25);
  addOrnamentalGrass(x, terraceBedZ + z, .2, index % 2 ? .85 : .95);
}
for (let index = 0; index < terraceBedConfig.flowerCount; index++) {
  const z = -terraceBedConfig.length / 2 + .75 +
    index * (terraceBedConfig.length - 1.5) / (terraceBedConfig.flowerCount - 1);
  addFlowerCluster(
    terraceBedX + (index % 2 ? -.23 : .23),
    terraceBedZ + z,
    .2,
    .85
  );
}
