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

const flagstoneMaterials = [
  material('#a8a296', .94),
  material('#969287', .95),
  material('#b3ada0', .94),
];
const flagstoneGeometry = new THREE.CylinderGeometry(1, .9, .055, 7);
const flagstoneGroup = new THREE.Group();
flagstoneGroup.name = 'flagstonePaths';
gardenGroup.add(flagstoneGroup);
const flagstonePaths = [
  [
    [-6.05, 12.35], [-5.85, 11.65], [-5.5, 10.95], [-5.0, 10.35],
    [-4.35, 9.85], [-3.7, 9.25], [-3.2, 8.45], [-2.9, 7.55],
    [-2.7, 6.65], [-2.6, 5.75], [-2.55, 4.85],
  ],
  [
    [-5.5, 10.95], [-5.9, 10.2], [-5.75, 9.4], [-5.1, 8.75],
    [-4.9, 7.95], [-4.65, 7.1], [-4.5, 6.2], [-4.8, 5.35],
    [-5.45, 4.65], [-6.15, 4.15],
  ],
];
let flagstoneIndex = 0;
flagstonePaths.forEach(path => {
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, z0] = path[i];
    const [x1, z1] = path[i + 1];
    const length = Math.hypot(x1 - x0, z1 - z0);
    const count = Math.max(1, Math.round(length / .68));
    for (let k = 0; k < count; k++) {
      const t = (k + .5) / count;
      const x = x0 + (x1 - x0) * t + Math.sin(flagstoneIndex * 2.4) * .05;
      const z = z0 + (z1 - z0) * t + Math.cos(flagstoneIndex * 1.7) * .05;
      const size = .25 + (flagstoneIndex % 3) * .028;
      const stone = new THREE.Mesh(
        flagstoneGeometry,
        flagstoneMaterials[flagstoneIndex % flagstoneMaterials.length]
      );
      stone.position.set(x, terrainAt(x, z) + .02 + .025, z);
      stone.scale.set(size, 1, size * .82);
      stone.rotation.order = 'YXZ';
      stone.rotation.y = flagstoneIndex * .93;
      stone.rotation.x = -Math.atan(terrainSlope(x, z));
      stone.castShadow = true;
      stone.receiveShadow = true;
      flagstoneGroup.add(stone);
      flagstoneIndex++;
    }
  }
});
