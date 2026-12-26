import * as THREE from 'three';
import { activeVariant, config, plot } from '../config/runtime';
import { kampaConfig } from '../config/runtime';
import { houseBaseY, siteGroup, terrainAt, terrainY } from '@house3d/core/scene';
import { doorWoodMaterial, houseRoot, houseYaw, surfaceMaterial } from './01-grundstueck';
import { HAUS_THEME } from '../config/theme';
import { addSiteBox, housePlanPoint } from './02-fundament-nachbarfenster';

export const entranceGroup = new THREE.Group();
entranceGroup.name = 'entrance';
siteGroup.add(entranceGroup);
export const stepCount = 1;
export const stepDepth = .5;
export const stepWidth = 3.4;
export const stepCenterZ = .2;
export const stepMaterial = surfaceMaterial('concrete', HAUS_THEME.neutrals.stone, .88, 0, { repeat: [1.5, 1], bumpScale: .007 });
export const stepTreadMaterial = surfaceMaterial('concrete', HAUS_THEME.neutrals.linen, .78, 0, { repeat: [1.5, 1], bumpScale: .005 });
export const stepTreadThickness = .045;
export const entranceStepMeshes: Array<{ stepMesh: THREE.Mesh; treadMesh: THREE.Mesh; index: number }> = [];
export let stepRise = 0;
export const entranceSlatMaterial = surfaceMaterial('wood', HAUS_THEME.oak.surface, .78, .02, { repeat: [1, 2.4], bumpScale: .006 });
export const entranceCoreMaterial = surfaceMaterial('wood', HAUS_THEME.oak.dark, .86, .02, { repeat: [1, 2.4], bumpScale: .006 });
export const entryGlowMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
  emissive: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
  emissiveIntensity: .8,
  roughness: .4,
  envMapIntensity: .15,
});

export function buildEntrance() {
  entranceGroup.children.slice().forEach(child => entranceGroup.remove(child));
  entranceStepMeshes.length = 0;
  const entranceDoor = config.doors.ground.find(door => door.entrance);
  if (!entranceDoor) throw new Error('Die Haustür ist nicht konfiguriert.');
  const doorCenter = entranceDoor.start + entranceDoor.width / 2;
  const onTopWall = entranceDoor.axis === 'horizontal';
  const entrancePoint = onTopWall
    ? housePlanPoint(doorCenter, 0)
    : housePlanPoint(0, doorCenter);
  const entranceFloorY = houseRoot.position.y;
  entranceGroup.position.set(entrancePoint.x, entranceFloorY, entrancePoint.z);
  entranceGroup.rotation.y = onTopWall ? houseYaw - Math.PI / 2 : houseYaw;
  const entranceGroundY = terrainY(entrancePoint.z) + .02;
  stepRise = Math.max(0, (entranceFloorY - entranceGroundY) / stepCount);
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
      stepCenterZ
    );
    const treadMesh = addSiteBox(
      entranceGroup,
      stepDepth,
      stepTreadThickness,
      stepWidth,
      stepTreadMaterial,
      stepX,
      -step * stepRise - stepTreadThickness / 2 + .005,
      stepCenterZ
    );
    entranceStepMeshes.push({ stepMesh, treadMesh, index: step });
  }

  const entranceBox = (xSize: number, ySize: number, zSize: number, meshMaterial: THREE.Material, x: number, bottomY: number, z: number): THREE.Mesh =>
    addSiteBox(entranceGroup, xSize, ySize, zSize, meshMaterial, x, bottomY + ySize / 2, z);
  const openingWidth = entranceDoor.width;
  const openingHalfWidth = openingWidth / 2;
  const doorHeight = entranceDoor.height || 2.05;
  const entranceWall = config.walls.ground.find(wall =>
    (wall.openings || []).some(openingSpec =>
      Math.abs(openingSpec.start - entranceDoor.start) < .02 &&
      Math.abs(openingSpec.width - openingWidth) < .02));
  const entranceOpening = entranceWall?.openings.find(openingSpec =>
    Math.abs(openingSpec.start - entranceDoor.start) < .02 &&
    Math.abs(openingSpec.width - openingWidth) < .02);
  const openingHeight = entranceOpening ? entranceOpening.top : Math.max(2.1, doorHeight + .05);
  const doorPlaneX = entranceDoor.fixed;
  const recessDepth = Math.max(.08, doorPlaneX - .035);
  const portalBaseY = .005;

  [-1, 1].forEach(side => {
    entranceBox(
      recessDepth,
      openingHeight,
      .055,
      doorWoodMaterial,
      recessDepth / 2,
      0,
      side * (openingHalfWidth - .0275)
    );
  });
  entranceBox(
    recessDepth,
    openingHeight + .02 - (doorHeight + .005),
    openingWidth,
    doorWoodMaterial,
    recessDepth / 2,
    doorHeight + .005,
    0
  );

  const facadeInnerZ = openingHalfWidth + .015;
  const facadeOuterZ = 1.265;
  const facadePanelWidth = facadeOuterZ - facadeInnerZ;
  const facadePanelHeight = openingHeight - portalBaseY;
  [-1, 1].forEach(side => {
    const panelCenterZ = side * (facadeInnerZ + facadeOuterZ) / 2;
    entranceBox(
      .025,
      facadePanelHeight,
      facadePanelWidth,
      entranceCoreMaterial,
      -.0125,
      portalBaseY,
      panelCenterZ
    );
    for (let z = facadeInnerZ + .022; z <= facadeOuterZ - .015; z += .062) {
      entranceBox(
        .03,
        facadePanelHeight,
        .038,
        entranceSlatMaterial,
        -.04,
        portalBaseY,
        side * z
      );
    }
  });

  if (activeVariant.houseOffset?.entryDecor) {
    const lowerStepDepth = .55;
    const lowerStepWidth = stepWidth + .5;
    const lowerStepX = -stepDepth - lowerStepDepth / 2;
    const lowerTop = -stepRise / 2;
    entranceBox(
      lowerStepDepth,
      stepRise / 2,
      lowerStepWidth,
      stepMaterial,
      lowerStepX,
      -stepRise,
      stepCenterZ
    );
    entranceBox(
      lowerStepDepth + .02,
      stepTreadThickness,
      lowerStepWidth + .02,
      stepTreadMaterial,
      lowerStepX,
      lowerTop - stepTreadThickness + .005,
      stepCenterZ
    );

    const canopyDepth = 1.55;
    const canopyWidth = 3.3;
    const canopyBottom = 2.22;
    [-1, 1].forEach(side => {
      entranceBox(
        canopyDepth,
        .13,
        .1,
        entranceCoreMaterial,
        -canopyDepth / 2,
        canopyBottom,
        stepCenterZ + side * (canopyWidth / 2 - .07)
      );
    });
    entranceBox(
      .08,
      .12,
      canopyWidth,
      entranceCoreMaterial,
      -.04,
      canopyBottom,
      stepCenterZ
    );
    entranceBox(
      .1,
      .13,
      canopyWidth,
      entranceCoreMaterial,
      -canopyDepth + .07,
      canopyBottom,
      stepCenterZ
    );
    for (let z = -canopyWidth / 2 + .1; z <= canopyWidth / 2 - .1; z += .31) {
      entranceBox(
        canopyDepth,
        .09,
        .07,
        entranceSlatMaterial,
        -canopyDepth / 2,
        canopyBottom + .13,
        stepCenterZ + z
      );
    }
    const postX = -stepDepth - lowerStepDepth + .11;
    const postHeight = canopyBottom - lowerTop;
    [-1, 1].forEach(side => {
      entranceBox(
        .1,
        postHeight,
        .1,
        entranceCoreMaterial,
        postX,
        lowerTop,
        stepCenterZ + side * (canopyWidth / 2 - .07)
      );
    });
    entranceBox(
      .42,
      .025,
      .09,
      entryGlowMaterial,
      -canopyDepth / 2,
      canopyBottom - .03,
      stepCenterZ
    );
    const entryLight = new THREE.PointLight(HAUS_THEME.scene.warmLight, .22, 3.4, 2);
    entryLight.position.set(-canopyDepth / 2, canopyBottom - .12, stepCenterZ);
    entranceGroup.add(entryLight);
  }
}

buildEntrance();

export const terraceConfig = kampaConfig().siteFeatures.terrace;
export const terraceAccessDoors = config.doors.ground.filter(door => door.terraceAccess);
if (terraceAccessDoors.length !== 2) {
  throw new Error('Für die Terrasse müssen genau zwei Zugänge konfiguriert sein.');
}
export const terraceAccessPoints = terraceAccessDoors.map(door => housePlanPoint(
  door.fixed + 0.18,
  door.start + door.width / 2
));
export const terraceAnchor = new THREE.Vector3(
  terraceAccessPoints[0].x,
  0,
  terraceAccessPoints.reduce((total, point) => total + point.z, 0) / terraceAccessPoints.length
);
export const terraceGroup = new THREE.Group();
terraceGroup.name = 'terrace';
terraceGroup.position.set(terraceAnchor.x, houseBaseY, terraceAnchor.z);
terraceGroup.rotation.y = houseYaw;
export const terraceLocalToSite = (x: number, z: number): { x: number; z: number } => ({
  x: terraceAnchor.x + Math.cos(houseYaw) * x + Math.sin(houseYaw) * z,
  z: terraceAnchor.z - Math.sin(houseYaw) * x + Math.cos(houseYaw) * z,
});
export const terraceAnchorLocalY = terraceAccessDoors.reduce(
  (total, door) => total + door.start + door.width / 2,
  0
) / terraceAccessDoors.length;
export const terraceHouseFrontZ = plot.houseLength - terraceAnchorLocalY;
export const terraceRearZ = -terraceConfig.length / 2;
export const terraceFrontZ = Math.max(
  terraceConfig.length / 2,
  terraceHouseFrontZ + (terraceConfig.frontOverhang || 0)
);
export const terraceDeckLength = terraceFrontZ - terraceRearZ;
export const terraceDeckCenterZ = (terraceFrontZ + terraceRearZ) / 2;
export const terraceBaseMaterial = surfaceMaterial('wood', HAUS_THEME.oak.dark, .86, 0, { repeat: [1, .5], rotation: Math.PI / 2, bumpScale: .005 });
export const terraceBoardMaterials = [
  surfaceMaterial('wood', HAUS_THEME.oak.surface, .78, 0, { repeat: [1, .5], rotation: Math.PI / 2, bumpScale: .004 }),
  surfaceMaterial('wood', HAUS_THEME.oak.surface, .78, 0, { repeat: [1, .5], rotation: Math.PI / 2, bumpScale: .004 }),
  surfaceMaterial('wood', HAUS_THEME.oak.surface, .78, 0, { repeat: [1, .5], rotation: Math.PI / 2, bumpScale: .004 }),
];
export const terracePostMaterial = surfaceMaterial('concrete', HAUS_THEME.neutrals.stone, .92, 0, { repeat: [1, 2], bumpScale: .007 });
addSiteBox(
  terraceGroup,
  terraceConfig.width,
  .14,
  terraceDeckLength,
  terraceBaseMaterial,
  terraceConfig.width / 2,
  -.07,
  terraceDeckCenterZ
);
export const terraceBoardDepth = .12;
for (let z = terraceRearZ + terraceBoardDepth / 2;
  z < terraceFrontZ - .04;
  z += .14) {
  const boardIndex = Math.round((z - terraceRearZ) / .14);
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
export const terraceDeckBottom = houseBaseY - .14;
export const terracePosts: Array<{ mesh: THREE.Mesh; x: number; z: number; initialHeight: number }> = [];
export const terracePostZPositions = [
  terraceRearZ + .14,
  terraceDeckCenterZ,
  terraceFrontZ - .14,
];
[.14, terraceConfig.width - .14].forEach(x => {
  terracePostZPositions.forEach(z => {
    const sitePoint = terraceLocalToSite(x, z);
    const groundY = terrainAt(sitePoint.x, sitePoint.z) + .02;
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
export const terraceStepConfig = terraceConfig.steps;
export const terraceStepCount = terraceStepConfig.count;
export const terraceStepDepth = terraceStepConfig.depth;
export const terraceStepTreadThickness = .035;
export const terraceCornerX = terraceConfig.width;
export const terraceCornerZ = terraceFrontZ;
export const terraceStepFrontStartX = 1.75;
export const terraceStepSideStartZ = terraceCornerZ - .85;
export const terraceStepGroundPoint = terraceLocalToSite(
  terraceCornerX + terraceStepDepth * terraceStepCount * .5,
  terraceCornerZ + terraceStepDepth * terraceStepCount * .5
);
export const terraceStepGroundY = terrainAt(terraceStepGroundPoint.x, terraceStepGroundPoint.z) + .02;
export const terraceDeckTopY = houseBaseY + .025;
export const terraceStepRise = Math.max(
  0,
  (terraceDeckTopY - terraceStepGroundY) / terraceStepCount
);
export const terraceStepMeshes: Array<{
  stepMesh: THREE.Mesh; treadMesh: THREE.Mesh;
  sideMesh: THREE.Mesh | null; sideTread: THREE.Mesh | null;
  index: number; frontWidth: number; frontCenterX: number; frontCenterZ: number;
  sideLength: number; sideCenterX: number; sideCenterZ: number;
  leds?: THREE.Mesh[];
}> = [];
for (let step = 0; step < terraceStepCount; step++) {
  const stepTop = .025 - step * terraceStepRise;
  const innerOffset = step * terraceStepDepth;
  const outerOffset = (step + 1) * terraceStepDepth;
  const frontWidth = terraceCornerX + outerOffset - terraceStepFrontStartX;
  const frontCenterX = (terraceStepFrontStartX + terraceCornerX + outerOffset) / 2;
  const frontCenterZ = terraceCornerZ + innerOffset + terraceStepDepth / 2;
  const stepMesh = addSiteBox(
    terraceGroup,
    frontWidth,
    terraceStepRise,
    terraceStepDepth,
    terraceBaseMaterial,
    frontCenterX,
    stepTop - terraceStepRise / 2,
    frontCenterZ
  );
  const treadMesh = addSiteBox(
    terraceGroup,
    frontWidth + .03,
    terraceStepTreadThickness,
    terraceStepDepth + .03,
    terraceBoardMaterials[step % terraceBoardMaterials.length],
    frontCenterX,
    stepTop - terraceStepTreadThickness / 2 + .005,
    frontCenterZ + .015
  );
  const sideLength = terraceCornerZ + innerOffset - terraceStepSideStartZ;
  const sideCenterX = terraceCornerX + innerOffset + terraceStepDepth / 2;
  const sideCenterZ = (terraceStepSideStartZ + terraceCornerZ + innerOffset) / 2;
  let sideMesh: THREE.Mesh | null = null;
  let sideTread: THREE.Mesh | null = null;
  if (sideLength > .04) {
    sideMesh = addSiteBox(
      terraceGroup,
      terraceStepDepth,
      terraceStepRise,
      sideLength,
      terraceBaseMaterial,
      sideCenterX,
      stepTop - terraceStepRise / 2,
      sideCenterZ
    );
    sideTread = addSiteBox(
      terraceGroup,
      terraceStepDepth + .03,
      terraceStepTreadThickness,
      sideLength + .03,
      terraceBoardMaterials[step % terraceBoardMaterials.length],
      sideCenterX + .015,
      stepTop - terraceStepTreadThickness / 2 + .005,
      sideCenterZ
    );
  }
  terraceStepMeshes.push({
    stepMesh, treadMesh, sideMesh, sideTread, index: step,
    frontWidth, frontCenterX, frontCenterZ, sideLength, sideCenterX, sideCenterZ,
  });
}

export const deckFabricMaterial = surfaceMaterial('fabric', HAUS_THEME.neutrals.linen, .88, 0, { repeat: [4, 4], bumpScale: .004 });
export const deckCushionSageMaterial = surfaceMaterial('fabric', HAUS_THEME.textiles.sage, .92, 0, { repeat: [4, 4], bumpScale: .004 });
export const deckFrameMaterial = surfaceMaterial('metal', HAUS_THEME.neutrals.dark, .55, .25, { repeat: [2, 2], bumpScale: .0015 });
export const deckBlackMetalMaterial = surfaceMaterial('metal', HAUS_THEME.neutrals.black, .58, .18, { repeat: [2, 2], bumpScale: .0012 });
export const deckWoodCladdingMaterial = surfaceMaterial('wood', HAUS_THEME.oak.surface, .82, 0, { repeat: [1.2, 2], bumpScale: .006 });
export const deckWoodTrimMaterial = surfaceMaterial('wood', HAUS_THEME.oak.dark, .86, 0, { repeat: [1.2, 2], bumpScale: .006 });
export const deckConcreteMaterial = surfaceMaterial('concrete', '#9c9a93', .92, 0, { repeat: [1.5, 1.5], bumpScale: .007 });
export const deckStainlessMaterial = surfaceMaterial('metal', HAUS_THEME.neutrals.metal, .32, .78, { repeat: [2, 2], bumpScale: .0015 });
export const deckWickerMaterial = surfaceMaterial('wicker', '#b3946d', .94, 0, { repeat: [2, 2], bumpScale: .006 });
export const deckWickerDarkMaterial = surfaceMaterial('wicker', '#957a58', .95, 0, { repeat: [2, 2], bumpScale: .006 });
export const deckWickerDoubleMaterial = surfaceMaterial('wicker', '#b3946d', .96, 0, {
  repeat: [2, 2],
  bumpScale: .006,
  side: THREE.DoubleSide,
});
export const deckPotMaterial = surfaceMaterial('concrete', HAUS_THEME.neutrals.stone, .92, 0, { bumpScale: .006 });
export const deckSoilMaterial = surfaceMaterial('soil', HAUS_THEME.garden.soil, .98, 0, { repeat: [2, 2], bumpScale: .008 });
export const deckLeafMaterial = surfaceMaterial('foliage', HAUS_THEME.garden.greenDark, .9, 0, { repeat: [2, 2], bumpScale: .004 });
export const deckHerbMaterial = surfaceMaterial('foliage', HAUS_THEME.garden.green, .92, 0, { repeat: [2, 2], bumpScale: .004 });
export const deckHerbLightMaterial = surfaceMaterial('foliage', HAUS_THEME.garden.greenLight, .92, 0, { repeat: [2, 2], bumpScale: .004 });
export const deckGlowMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.garden.pathLight).convertSRGBToLinear(),
  emissive: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
  emissiveIntensity: .55,
  roughness: .4,
  envMapIntensity: .15,
});
export const deckFlameMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#ffc27a').convertSRGBToLinear(),
  emissive: new THREE.Color('#ff9a3d').convertSRGBToLinear(),
  emissiveIntensity: .9,
  roughness: .35,
  envMapIntensity: .1,
});
export const deckBase = .025;
export const deckBox = (width: number, height: number, depth: number, meshMaterial: THREE.Material, x: number, bottom: number, z: number): THREE.Mesh =>
  addSiteBox(terraceGroup, width, height, depth, meshMaterial, x, bottom + height / 2, z);
export const deckCylinder = (topRadius: number, bottomRadius: number, height: number, meshMaterial: THREE.Material, x: number, bottom: number, z: number, segments = 16): THREE.Mesh => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(topRadius, bottomRadius, height, segments),
    meshMaterial
  );
  mesh.position.set(x, bottom + height / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  terraceGroup.add(mesh);
  return mesh;
};
export const deckSphereGeometry = new THREE.SphereGeometry(1, 10, 8);
export const addDeckSphere = (x: number, y: number, z: number, scale: number, meshMaterial: THREE.Material = deckLeafMaterial): THREE.Mesh => {
  const mesh = new THREE.Mesh(deckSphereGeometry, meshMaterial);
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  terraceGroup.add(mesh);
  return mesh;
};

export const addWallSconce = (z: number): void => {
  deckBox(.04, .28, .14, deckBlackMetalMaterial, .025, 1.82, z);
  deckBox(.16, .045, .045, deckBlackMetalMaterial, .12, 2.08, z);
  deckCylinder(.06, .075, .22, deckBlackMetalMaterial, .2, 1.98, z, 12);
  deckCylinder(.068, .068, .03, deckBlackMetalMaterial, .2, 2.2, z, 12);
  deckCylinder(.052, .058, .028, deckGlowMaterial, .2, 1.965, z, 12);
};
[.82, 3.38].forEach(addWallSconce);

export const kitchenBodyCenterX = .32;
export const kitchenTop = .94;
deckBox(.56, .82, 2.08, terraceBaseMaterial, kitchenBodyCenterX, .06, 0);
deckBox(.72, .06, 2.16, deckConcreteMaterial, .39, .88, 0);
for (let z = -.98; z <= .98; z += .09) {
  if (z > .38 && z < .9) continue;
  deckBox(.04, .78, .055, deckWoodCladdingMaterial, .62, .08, z);
}
deckBox(.56, .18, .68, deckStainlessMaterial, .39, kitchenTop, -.35);
deckBox(.54, .12, .62, deckStainlessMaterial, .39, kitchenTop + .18, -.35);
deckBox(.035, .035, .46, deckBlackMetalMaterial, .705, kitchenTop + .23, -.35);
[-.56, -.44, -.32, -.2].forEach(z => {
  const knob = deckCylinder(.028, .028, .025, deckBlackMetalMaterial, .69, kitchenTop + .06, z, 12);
  knob.rotation.z = Math.PI / 2;
});
deckBox(.03, .66, .46, deckBlackMetalMaterial, .635, .13, .64);
deckBox(.045, .03, .48, deckStainlessMaterial, .64, .79, .64);
deckBox(.045, .03, .48, deckStainlessMaterial, .64, .10, .64);
deckBox(.045, .67, .025, deckStainlessMaterial, .64, .12, .41);
deckBox(.045, .67, .025, deckStainlessMaterial, .64, .12, .87);
deckBox(.025, .38, .025, deckStainlessMaterial, .68, .26, .84);
deckCylinder(.07, .055, .12, deckPotMaterial, .5, kitchenTop, .93, 12);
deckCylinder(.06, .06, .02, deckSoilMaterial, .5, kitchenTop + .11, .93, 12);
addDeckSphere(.5, kitchenTop + .2, .93, .09, deckHerbMaterial);

export const pergolaX = 2.58;
export const pergolaZ = -2.45;
export const pergolaPostHeight = 2.36;
export const pergolaBeamBottom = deckBase + pergolaPostHeight;
export const pergolaRafterBottom = pergolaBeamBottom + .14;
[[-1.72, -1.28], [1.72, -1.28], [-1.72, 1.28], [1.72, 1.28]].forEach(([dx, dz]) => {
  deckBox(.1, pergolaPostHeight, .1, deckWoodTrimMaterial, pergolaX + dx, deckBase, pergolaZ + dz);
});
[-1.28, 1.28].forEach(dz => {
  deckBox(3.62, .14, .12, deckWoodTrimMaterial, pergolaX, pergolaBeamBottom, pergolaZ + dz);
});
[-1.72, 1.72].forEach(dx => {
  deckBox(.12, .14, 2.72, deckWoodTrimMaterial, pergolaX + dx, pergolaBeamBottom, pergolaZ);
});
for (let x = pergolaX - 1.62; x <= pergolaX + 1.63; x += .36) {
  deckBox(.075, .075, 2.84, deckWoodCladdingMaterial, x, pergolaRafterBottom, pergolaZ);
}
export const tableTop = deckBase + .68;
deckBox(2.0, .06, 1.0, deckWoodCladdingMaterial, pergolaX, tableTop, pergolaZ);
[[-.85, -.38], [.85, -.38], [-.85, .38], [.85, .38]].forEach(([dx, dz]) => {
  deckBox(.075, .68, .075, deckWoodTrimMaterial, pergolaX + dx, deckBase, pergolaZ + dz);
});
export const addDiningChair = (cx: number, cz: number, backOffset: number): void => {
  deckBox(.46, .06, .46, deckWickerMaterial, cx, deckBase + .40, cz);
  deckBox(.46, .48, .055, deckWickerMaterial, cx, deckBase + .45, cz + backOffset * .2);
  [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([dx, dz]) => {
    deckBox(.045, .40, .045, deckFrameMaterial, cx + dx, deckBase, cz + dz);
  });
  [-.17, .17].forEach(dx => {
    deckBox(.04, .05, .42, deckWickerDarkMaterial, cx + dx, deckBase + .48, cz);
  });
  for (let row = 0; row < 5; row++) {
    deckBox(.4, .018, .012, deckWickerDarkMaterial, cx, deckBase + .49 + row * .08, cz + backOffset * .23);
  }
};
[-.65, 0, .65].forEach(dx => {
  addDiningChair(pergolaX + dx, pergolaZ - .78, -1);
  addDiningChair(pergolaX + dx, pergolaZ + .78, 1);
});
deckCylinder(.012, .012, .55, deckBlackMetalMaterial, pergolaX, pergolaRafterBottom - .55, pergolaZ, 8);
export const pendantShade = new THREE.Mesh(
  new THREE.CylinderGeometry(.16, .3, .28, 16, 1, true),
  deckWickerDoubleMaterial
);
pendantShade.position.set(pergolaX, 1.86, pergolaZ);
pendantShade.castShadow = true;
terraceGroup.add(pendantShade);
deckCylinder(.165, .165, .025, deckWickerDarkMaterial, pergolaX, 1.99, pergolaZ, 16);
addDeckSphere(pergolaX, 1.78, pergolaZ, .055, deckGlowMaterial);
export const pendantLight = new THREE.PointLight(HAUS_THEME.scene.warmLight, .3, 3.2, 2);
pendantLight.position.set(pergolaX, 1.78, pergolaZ);
terraceGroup.add(pendantLight);

export const sofaBaseHeight = .36;
export const seatCushionBottom = deckBase + sofaBaseHeight;
export const cushionHeight = .12;
deckBox(.62, sofaBaseHeight, 1.96, deckWoodCladdingMaterial, .37, deckBase, 5.06);
deckBox(1.58, sofaBaseHeight, .60, deckWoodCladdingMaterial, 1.46, deckBase, 5.70);
deckBox(.08, .86, 1.96, deckWoodTrimMaterial, .08, deckBase, 5.06);
deckBox(2.14, .86, .08, deckWoodTrimMaterial, 1.14, deckBase, 6.02);
deckBox(.56, cushionHeight, .60, deckFabricMaterial, .38, seatCushionBottom, 4.42);
deckBox(.56, cushionHeight, .60, deckCushionSageMaterial, .38, seatCushionBottom, 5.06);
deckBox(.56, cushionHeight, .60, deckFabricMaterial, .38, seatCushionBottom, 5.68);
deckBox(.70, cushionHeight, .56, deckCushionSageMaterial, 1.88, seatCushionBottom, 5.70);
deckBox(.70, cushionHeight, .56, deckFabricMaterial, 1.10, seatCushionBottom, 5.70);
([[4.42, deckFabricMaterial], [5.06, deckCushionSageMaterial], [5.68, deckFabricMaterial]] as Array<[number, THREE.Material]>).forEach(([z, mat]) => {
  deckBox(.14, .38, .60, mat, .20, seatCushionBottom + .02, z);
});
([[1.88, deckFabricMaterial], [1.10, deckCushionSageMaterial]] as Array<[number, THREE.Material]>).forEach(([x, mat]) => {
  deckBox(.70, .38, .14, mat, x, seatCushionBottom + .02, 5.88);
});

export const firePitX = 1.75;
export const firePitZ = 4.40;
export const firePitTop = deckBase + .28;
deckBox(.92, .28, .92, deckConcreteMaterial, firePitX, deckBase, firePitZ);
[-.39, .39].forEach(z => {
  deckBox(.92, .08, .14, deckConcreteMaterial, firePitX, firePitTop, firePitZ + z);
});
[-.39, .39].forEach(x => {
  deckBox(.14, .08, .64, deckConcreteMaterial, firePitX + x, firePitTop, firePitZ);
});
deckBox(.64, .03, .64, deckBlackMetalMaterial, firePitX, firePitTop + .005, firePitZ);
[[-.16, -.12, .34], [.14, -.06, .42], [.02, .15, .38], [-.2, .14, .28], [.18, .16, .3]].forEach(([x, z, scale], index) => {
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(.06 * scale, .24 * scale, 8),
    deckFlameMaterial
  );
  flame.position.set(firePitX + x, firePitTop + .03 + .12 * scale, firePitZ + z);
  flame.rotation.y = index * 1.1;
  terraceGroup.add(flame);
});

export const herbBedZ = .35;
export const herbBedTop = deckBase + .62;
deckBox(.56, .62, 1.8, deckWoodCladdingMaterial, 4.63, deckBase, herbBedZ);
deckBox(.48, .035, 1.68, deckSoilMaterial, 4.63, herbBedTop - .04, herbBedZ);
deckBox(.6, .045, .07, deckPotMaterial, 4.63, herbBedTop, herbBedZ - .9);
deckBox(.6, .045, .07, deckPotMaterial, 4.63, herbBedTop, herbBedZ + .9);
for (let index = 0; index < 5; index++) {
  const z = herbBedZ - .68 + index * .34;
  const x = 4.63 + (index % 2 ? .06 : -.06);
  addDeckSphere(x, herbBedTop + .11, z, .12, index % 2 ? deckHerbMaterial : deckLeafMaterial);
  addDeckSphere(x + .07, herbBedTop + .17, z - .03, .075, deckHerbLightMaterial);
}

for (const step of terraceStepMeshes) {
  const stepTop = .025 - step.index * terraceStepRise;
  step.leds = [
    addSiteBox(
      terraceGroup,
      step.frontWidth + .03,
      .012,
      .018,
      deckGlowMaterial,
      step.frontCenterX,
      stepTop - .024,
      step.frontCenterZ + terraceStepDepth / 2 + .012
    ),
  ];
  if (step.sideLength > .04) {
    step.leds.push(addSiteBox(
      terraceGroup,
      .018,
      .012,
      step.sideLength + .03,
      deckGlowMaterial,
      step.sideCenterX + terraceStepDepth / 2 + .012,
      stepTop - .024,
      step.sideCenterZ
    ));
  }
}
siteGroup.add(terraceGroup);
