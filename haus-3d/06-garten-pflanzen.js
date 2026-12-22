
const gardenConfig = config.siteFeatures.garden;
const gardenGroup = new THREE.Group();
gardenGroup.name = 'garden';
siteGroup.add(gardenGroup);
const gardenSphereGeometry = new THREE.SphereGeometry(1, 10, 8);
const shrubMaterials = [
  material(HAUS_THEME.garden.green, .94),
  material(HAUS_THEME.garden.greenLight, .94),
  material(HAUS_THEME.garden.greenDark, .94),
];
const treeLeafMaterials = [
  material(HAUS_THEME.garden.green, .92),
  material(HAUS_THEME.garden.greenLight, .92),
  material(HAUS_THEME.garden.greenDark, .92),
];
const barkMaterial = material(HAUS_THEME.oak.dark, .96);
const mulchMaterial = material(HAUS_THEME.garden.soil, .98);
const gardenEdgeMaterial = material(HAUS_THEME.neutrals.stone, .9);
const gardenSoilMaterial = material(HAUS_THEME.garden.soil, .98);
const grassMaterials = [
  material(HAUS_THEME.garden.green, .92),
  material(HAUS_THEME.garden.greenLight, .92),
  material(HAUS_THEME.garden.green, .92),
];
const grassBladeGeometry = new THREE.ConeGeometry(.075, .58, 5);
const flowerStemMaterial = material(HAUS_THEME.garden.greenDark, .9);
const flowerMaterials = [
  material(HAUS_THEME.neutrals.linen, .78),
  material(HAUS_THEME.garden.sand, .78),
  material(HAUS_THEME.scene.glass, .78),
];
function addGardenSphere(parent, x, y, z, scale, meshMaterial) {
  const mesh = new THREE.Mesh(gardenSphereGeometry, meshMaterial);
  mesh.position.set(x, y, z);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addShrub(x, z, scale = 1, baseHeight = .02, parent = gardenGroup) {
  const shrub = new THREE.Group();
  shrub.position.set(x, terrainAt(x, z) + baseHeight, z);
  parent.add(shrub);
  addGardenSphere(shrub, 0, .28 * scale, 0, [.42 * scale, .34 * scale, .4 * scale], shrubMaterials[0]);
  addGardenSphere(shrub, -.22 * scale, .23 * scale, .04 * scale, [.29 * scale, .25 * scale, .3 * scale], shrubMaterials[1]);
  addGardenSphere(shrub, .2 * scale, .24 * scale, -.06 * scale, [.31 * scale, .27 * scale, .29 * scale], shrubMaterials[2]);
}

const flowerStemGeometry = new THREE.CylinderGeometry(.012, .018, .34, 5);
function addFlowerCluster(x, z, baseHeight = .02, scale = 1) {
  const flowers = new THREE.Group();
  flowers.position.set(x, terrainAt(x, z) + baseHeight, z);
  gardenGroup.add(flowers);
  for (let bloom = 0; bloom < 3; bloom++) {
    const xOffset = (bloom - 1) * .11 * scale;
    const zOffset = (bloom % 2) * .08 * scale;
    const stem = new THREE.Mesh(flowerStemGeometry, flowerStemMaterial);
    stem.position.set(xOffset, .17 * scale, zOffset);
    stem.scale.setScalar(scale);
    flowers.add(stem);
    addGardenSphere(
      flowers,
      xOffset,
      .36 * scale,
      zOffset,
      [.075 * scale, .065 * scale, .075 * scale],
      flowerMaterials[bloom % flowerMaterials.length]
    );
  }
}

function addOrnamentalGrass(x, z, baseHeight = .2, scale = 1) {
  const grass = new THREE.Group();
  grass.position.set(x, terrainAt(x, z) + baseHeight, z);
  gardenGroup.add(grass);
  for (let blade = 0; blade < 7; blade++) {
    const angle = blade * Math.PI * 2 / 7;
    const leaf = new THREE.Mesh(
      grassBladeGeometry,
      grassMaterials[blade % grassMaterials.length]
    );
    leaf.position.set(
      Math.cos(angle) * .13 * scale,
      .27 * scale,
      Math.sin(angle) * .13 * scale
    );
    leaf.rotation.set(Math.sin(angle) * .25, 0, Math.cos(angle) * .25);
    leaf.scale.setScalar(scale);
    leaf.castShadow = true;
    grass.add(leaf);
  }
}

const fenceConfig = config.siteFeatures.fence;
const fenceGroup = new THREE.Group();
fenceGroup.name = 'rearFence';
gardenGroup.add(fenceGroup);
const fenceMinX = -plotWidthAt(plot.length) / 2;
const fenceMaxX = plotWidthAt(plot.length) / 2 - plot.walkwayWidth;
const fenceSpan = fenceMaxX - fenceMinX;
const fenceZ = plot.length - .08;
const fencePostSize = .12;
const fenceWoodMaterial = material(fenceConfig.color, .88);
const fencePostMaterial = material(HAUS_THEME.oak.dark, .9);
const fencePostCount = Math.ceil(fenceSpan / fenceConfig.postSpacing);
const fencePostStep = (fenceSpan - fencePostSize) / fencePostCount;
const fenceBaseAt = x => terrainAt(x, fenceZ) + .02;
for (let index = 0; index <= fencePostCount; index++) {
  const x = fenceMinX + fencePostSize / 2 + index * fencePostStep;
  const baseY = fenceBaseAt(x);
  addSiteBox(
    fenceGroup,
    fencePostSize,
    fenceConfig.height + .06,
    fencePostSize,
    fencePostMaterial,
    x,
    baseY + (fenceConfig.height + .06) / 2,
    fenceZ
  );
}
const fenceBoardCount = 9;
const fenceBoardGap = .03;
const fenceBoardHeight =
  (fenceConfig.height - fenceBoardGap * (fenceBoardCount - 1)) / fenceBoardCount;
const fenceBoardSegments = 8;
const fenceBoardSegmentLength = fenceSpan / fenceBoardSegments;
for (let index = 0; index < fenceBoardCount; index++) {
  const boardY = index * (fenceBoardHeight + fenceBoardGap) + fenceBoardHeight / 2;
  for (let segment = 0; segment < fenceBoardSegments; segment++) {
    const x = fenceMinX + (segment + .5) * fenceBoardSegmentLength;
    addSiteBox(
      fenceGroup,
      fenceBoardSegmentLength,
      fenceBoardHeight,
      .035,
      fenceWoodMaterial,
      x,
      fenceBaseAt(x) + boardY,
      fenceZ + .04
    );
  }
}

const rearHedgeConfig = gardenConfig.rearHedge;
const rearHedgeGroup = new THREE.Group();
rearHedgeGroup.name = 'rearHedge';
gardenGroup.add(rearHedgeGroup);
const rearHedgeZ = plot.length + rearHedgeConfig.zOffset;
const rearHedgeCenterX = rearHedgeConfig.startX + rearHedgeConfig.width / 2;
const rearHedgeBaseY = terrainAt(rearHedgeCenterX, rearHedgeZ) + .02;
const rearHedgeCoreMaterial = material(HAUS_THEME.garden.greenDark, .96);
const rearHedgeMaterials = [
  material(HAUS_THEME.garden.greenDark, .96),
  material(HAUS_THEME.garden.green, .96),
  material(HAUS_THEME.garden.greenDark, .96),
];
addSiteBox(
  rearHedgeGroup,
  rearHedgeConfig.width,
  rearHedgeConfig.height * .8,
  rearHedgeConfig.depth * .88,
  rearHedgeCoreMaterial,
  rearHedgeCenterX,
  rearHedgeBaseY + rearHedgeConfig.height * .4,
  rearHedgeZ
);
const rearHedgeModuleCount = Math.ceil(rearHedgeConfig.width / .65);
const rearHedgeModuleWidth = rearHedgeConfig.width / rearHedgeModuleCount;
for (let index = 0; index < rearHedgeModuleCount; index++) {
  const x = rearHedgeConfig.startX + (index + .5) * rearHedgeModuleWidth;
  addGardenSphere(
    rearHedgeGroup,
    x,
    rearHedgeBaseY + rearHedgeConfig.height / 2,
    rearHedgeZ,
    [
      rearHedgeModuleWidth * .72,
      rearHedgeConfig.height / 2,
      rearHedgeConfig.depth * .58,
    ],
    rearHedgeMaterials[index % rearHedgeMaterials.length]
  );
}
