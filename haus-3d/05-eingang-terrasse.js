
const entranceGroup = new THREE.Group();
entranceGroup.name = 'entrance';
siteGroup.add(entranceGroup);
const stepCount = 1;
const stepDepth = 0.5;
const stepWidth = 1.9;
const stepMaterial = material(HAUS_THEME.neutrals.stone, .88);
const stepTreadMaterial = material(HAUS_THEME.neutrals.linen, .78);
const stepTreadThickness = .045;
const entranceStepMeshes = [];
let stepRise = 0;

function buildEntrance() {
  entranceGroup.children.slice().forEach(child => entranceGroup.remove(child));
  entranceStepMeshes.length = 0;
  const entranceDoor = config.doors.ground.find(door => door.entrance);
  if (!entranceDoor) throw new Error('Die Haustür ist nicht konfiguriert.');
  const doorCenter = entranceDoor.start + entranceDoor.width / 2;
  const onTopWall = entranceDoor.axis === 'horizontal';
  const entrancePoint = onTopWall
    ? housePlanPoint(doorCenter, 0)
    : housePlanPoint(0, doorCenter);
  entranceGroup.position.set(entrancePoint.x, houseBaseY, entrancePoint.z);
  entranceGroup.rotation.y = onTopWall ? houseYaw - Math.PI / 2 : houseYaw;
  const entranceGroundY = plot.slope * entrancePoint.z + .02;
  stepRise = Math.max(0, (houseBaseY - entranceGroundY) / stepCount);
  for (let step = 0; step < stepCount; step++) {
  const stepX = -(step + .5) * stepDepth;
  const stepMesh = addSiteBox(
    entranceGroup,
    stepDepth,
    stepRise,
    stepWidth,
    stepMaterial,
    stepX,
    -(step + .5) * stepRise,
    0
  );
  const treadMesh = addSiteBox(
    entranceGroup,
    stepDepth + .03,
    stepTreadThickness,
    stepWidth + .1,
    stepTreadMaterial,
    stepX - .015,
    -step * stepRise - stepTreadThickness / 2 + .005,
    0
  );
    entranceStepMeshes.push({ stepMesh, treadMesh, index: step });
  }
  const canopyMaterial = outerWallMaterial;
  addSiteBox(entranceGroup, 1.05, .08, 1.55, canopyMaterial, -.48, 2.38, 0);
  addSiteBox(entranceGroup, .9, .025, 1.4, canopyMaterial, -.48, 2.325, 0);
  [-.62, .62].forEach(z => {
    const brace = addSiteBox(entranceGroup, .9, .035, .035, canopyMaterial, -.43, 2.18, z);
    brace.rotation.z = Math.atan2(.32, -.8);
  });
}
buildEntrance();

const terraceConfig = config.siteFeatures.terrace;
const terraceAccessDoors = config.doors.ground.filter(door => door.terraceAccess);
if (terraceAccessDoors.length !== 2) {
  throw new Error('Für die Terrasse müssen genau zwei Zugänge konfiguriert sein.');
}
const terraceAccessPoints = terraceAccessDoors.map(door => housePlanPoint(
  door.fixed + 0.18,
  door.start + door.width / 2
));
const terraceAnchor = new THREE.Vector3(
  terraceAccessPoints[0].x,
  0,
  terraceAccessPoints.reduce((total, point) => total + point.z, 0) / terraceAccessPoints.length
);
const terraceGroup = new THREE.Group();
terraceGroup.name = 'terrace';
terraceGroup.position.set(terraceAnchor.x, houseBaseY, terraceAnchor.z);
terraceGroup.rotation.y = houseYaw;
const terraceBaseMaterial = material(HAUS_THEME.oak.dark, .82);
const terraceBoardMaterials = [
  material(HAUS_THEME.oak.surface, .72),
  material(HAUS_THEME.oak.surface, .72),
  material(HAUS_THEME.oak.surface, .72),
];
const terracePostMaterial = material(HAUS_THEME.neutrals.stone, .92);
addSiteBox(
  terraceGroup,
  terraceConfig.width,
  .14,
  terraceConfig.length,
  terraceBaseMaterial,
  terraceConfig.width / 2,
  -.07,
  0
);
const terraceBoardDepth = .12;
for (let z = -terraceConfig.length / 2 + terraceBoardDepth / 2;
  z < terraceConfig.length / 2;
  z += .14) {
  const boardIndex = Math.round((z + terraceConfig.length / 2) / .14);
  addSiteBox(
    terraceGroup,
    terraceConfig.width - .04,
    .025,
    terraceBoardDepth,
    terraceBoardMaterials[boardIndex % terraceBoardMaterials.length],
    terraceConfig.width / 2,
    .0125,
    z
  );
}
const terraceDeckBottom = houseBaseY - .14;
const terracePosts = [];
[.14, terraceConfig.width - .14].forEach(x => {
  [-terraceConfig.length / 2 + .14, terraceConfig.length / 2 - .14].forEach(z => {
    const siteZ = terraceAnchor.z - Math.sin(houseYaw) * x + Math.cos(houseYaw) * z;
    const groundY = plot.slope * siteZ + .02;
    const postHeight = terraceDeckBottom - groundY;
    if (postHeight > .05) {
      const post = addSiteBox(
        terraceGroup,
        .14,
        postHeight,
        .14,
        terracePostMaterial,
        x,
        (groundY + terraceDeckBottom) / 2 - houseBaseY,
        z
      );
      terracePosts.push({ mesh: post, x, z, initialHeight: postHeight });
    }
  });
});
const terraceStepConfig = terraceConfig.steps;
const terraceStepCount = terraceStepConfig.count;
const terraceStepDepth = terraceStepConfig.depth;
const terraceStepWidth = terraceStepConfig.width;
const terraceStepTreadThickness = .035;
const terraceStepMidLocalZ =
  terraceConfig.length / 2 + terraceStepCount * terraceStepDepth / 2;
const terraceStepMidSiteZ =
  terraceGroup.position.z -
  Math.sin(houseYaw) * terraceConfig.width / 2 +
  Math.cos(houseYaw) * terraceStepMidLocalZ;
const terraceStepGroundY = plot.slope * terraceStepMidSiteZ + .02;
const terraceDeckTopY = houseBaseY + .025;
const terraceStepRise = Math.max(
  0,
  (terraceDeckTopY - terraceStepGroundY) / terraceStepCount
);
const terraceStepMeshes = [];
for (let step = 0; step < terraceStepCount; step++) {
  const stepTop = .025 - step * terraceStepRise;
  const stepZ = terraceConfig.length / 2 + (step + .5) * terraceStepDepth;
  const stepMesh = addSiteBox(
    terraceGroup,
    terraceStepWidth,
    terraceStepRise,
    terraceStepDepth,
    terraceBaseMaterial,
    terraceConfig.width / 2,
    stepTop - terraceStepRise / 2,
    stepZ
  );
  const treadMesh = addSiteBox(
    terraceGroup,
    terraceStepWidth + .1,
    terraceStepTreadThickness,
    terraceStepDepth + .03,
    terraceBoardMaterials[step % terraceBoardMaterials.length],
    terraceConfig.width / 2,
    stepTop - terraceStepTreadThickness / 2 + .005,
    stepZ + .015
  );
  terraceStepMeshes.push({ stepMesh, treadMesh, index: step });
}

// Terrace life: dining set near the house wall, lounge set mid-deck,
// planters, pergola hint at the outer edge, LED strips and a low railing.
const deckFabricMaterial = material(HAUS_THEME.neutrals.linen, .85);
const deckFrameMaterial = material(HAUS_THEME.neutrals.dark, .55, .25);
const deckPotMaterial = material(HAUS_THEME.neutrals.stone, .9);
const deckSoilMaterial = material(HAUS_THEME.garden.soil, .98);
const deckLeafMaterial = material(HAUS_THEME.garden.greenDark, .9);
const deckGlowMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.garden.pathLight).convertSRGBToLinear(),
  emissive: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
  emissiveIntensity: .55,
  roughness: .4,
});
const deckBox = (width, height, depth, meshMaterial, x, bottom, z) =>
  addSiteBox(terraceGroup, width, height, depth, meshMaterial, x, bottom + height / 2, z);
const deckSphereGeometry = new THREE.SphereGeometry(1, 10, 8);
const addDeckSphere = (x, y, z, scale) => {
  const mesh = new THREE.Mesh(deckSphereGeometry, deckLeafMaterial);
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  terraceGroup.add(mesh);
};

// Dining table with four chairs (left half, clear of the door swings).
const diningX = 1.7, diningZ = -2.5;
deckBox(1.6, .05, .9, terraceBaseMaterial, diningX, .72, diningZ);
[[-.7, -.38], [.7, -.38], [-.7, .38], [.7, .38]].forEach(([lx, lz]) =>
  deckBox(.06, .72, .06, deckFrameMaterial, diningX + lx, 0, diningZ + lz));
[[-.45, -.68, -.2], [.45, -.68, -.2], [-.45, .68, .2], [.45, .68, .2]]
  .forEach(([lx, lz, back]) => {
    const cx = diningX + lx, cz = diningZ + lz;
    deckBox(.45, .05, .45, deckFabricMaterial, cx, .45, cz);
    deckBox(.45, .5, .05, deckFabricMaterial, cx, .45, cz + back);
  });

// Lounge corner: sofa, armchair and low table (right half).
const sofaX = 3.9, sofaZ = -1.5;
deckBox(1.9, .35, .85, deckFabricMaterial, sofaX, .3, sofaZ);
deckBox(1.9, .55, .18, deckFabricMaterial, sofaX, .3, sofaZ - .34);
deckBox(.18, .55, .85, deckFabricMaterial, sofaX - .86, .3, sofaZ);
deckBox(.18, .55, .85, deckFabricMaterial, sofaX + .86, .3, sofaZ);
deckBox(.6, .08, .6, deckFabricMaterial, 2.8, .25, .4);
deckBox(.6, .55, .12, deckFabricMaterial, 2.8, .25, .12);
deckBox(.95, .05, .55, terraceBaseMaterial, 3.6, .35, .3);
[[-.4, -.2], [.4, -.2], [-.4, .2], [.4, .2]].forEach(([lx, lz]) =>
  deckBox(.05, .35, .05, deckFrameMaterial, 3.6 + lx, 0, .3 + lz));

// Planters: two at the outer corners, two against the house wall between
// the terrace doors.
[[.45, 3.35], [4.55, 3.35], [2.2, -3.5], [2.8, -3.5]].forEach(([px, pz]) => {
  deckBox(.55, .5, .55, deckPotMaterial, px, 0, pz);
  deckBox(.48, .04, .48, deckSoilMaterial, px, .5, pz);
  addDeckSphere(px - .12, .72, pz - .1, .26);
  addDeckSphere(px + .14, .7, pz + .12, .3);
});

// Pergola hint over the outer deck area.
[.7, 4.3].forEach(px => [2.3, 3.6].forEach(pz =>
  deckBox(.09, 2.3, .09, deckFrameMaterial, px, 0, pz)));
deckBox(3.8, .07, .1, deckFrameMaterial, 2.5, 2.3, 2.3);
deckBox(3.8, .07, .1, deckFrameMaterial, 2.5, 2.3, 3.6);
for (let slat = 0; slat < 6; slat++) {
  deckBox(.06, .04, 1.5, deckFrameMaterial, 1 + slat * .6, 2.38, 2.95);
}

// Low railing along the outer deck edge.
[.4, 1.6, 2.8, 4.0].forEach(rx =>
  deckBox(.05, .55, .05, deckFrameMaterial, rx, 0, 3.95));
deckBox(4.7, .05, .04, deckFrameMaterial, 2.5, .55, 3.95);
deckBox(4.7, .04, .04, deckFrameMaterial, 2.5, .3, 3.95);

// Subtle LED strips: house-side edge, outer edge and step nosings.
deckBox(4.6, .015, .025, deckGlowMaterial, 2.5, .004, -3.82);
deckBox(4.6, .015, .025, deckGlowMaterial, 2.5, .004, 3.88);
for (let step = 0; step < terraceStepCount; step++) {
  const stepTop = terraceDeckTopY - step * terraceStepRise;
  const stepZ = terraceConfig.length / 2 + (step + .5) * terraceStepDepth;
  addSiteBox(
    terraceGroup,
    terraceStepWidth + .1,
    .012,
    .02,
    deckGlowMaterial,
    terraceConfig.width / 2,
    stepTop - houseBaseY + .006,
    stepZ + terraceStepDepth / 2 - .02
  );
}
siteGroup.add(terraceGroup);
