
const gardenConfig = config.siteFeatures.garden;
const gardenGroup = new THREE.Group();
gardenGroup.name = 'garden';
siteGroup.add(gardenGroup);
const gardenSphereGeometry = new THREE.SphereGeometry(1, 10, 8);
const shrubMaterials = [
  material('#668052', .94),
  material('#789260', .94),
  material('#58734a', .94),
];
const treeLeafMaterials = [
  material('#607c4c', .92),
  material('#718b58', .92),
  material('#526e43', .92),
];
const barkMaterial = material('#76583e', .96);
const mulchMaterial = material('#594a3b', .98);
const gardenEdgeMaterial = material('#aaa69b', .9);
const gardenSoilMaterial = material('#5b4b3b', .98);
const grassMaterials = [
  material('#728b54', .92),
  material('#8c9a5b', .92),
  material('#657d4b', .92),
];
const grassBladeGeometry = new THREE.ConeGeometry(.075, .58, 5);
const flowerStemMaterial = material('#667d4a', .9);
const flowerMaterials = [
  material('#d8c8d8', .78),
  material('#e4d7b8', .78),
  material('#c7d4d7', .78),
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
  shrub.position.set(x, plot.slope * z + baseHeight, z);
  parent.add(shrub);
  addGardenSphere(shrub, 0, .28 * scale, 0, [.42 * scale, .34 * scale, .4 * scale], shrubMaterials[0]);
  addGardenSphere(shrub, -.22 * scale, .23 * scale, .04 * scale, [.29 * scale, .25 * scale, .3 * scale], shrubMaterials[1]);
  addGardenSphere(shrub, .2 * scale, .24 * scale, -.06 * scale, [.31 * scale, .27 * scale, .29 * scale], shrubMaterials[2]);
}

const flowerStemGeometry = new THREE.CylinderGeometry(.012, .018, .34, 5);
function addFlowerCluster(x, z, baseHeight = .02, scale = 1) {
  const flowers = new THREE.Group();
  flowers.position.set(x, plot.slope * z + baseHeight, z);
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
  grass.position.set(x, plot.slope * z + baseHeight, z);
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
