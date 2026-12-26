import * as THREE from 'three';
import { config, plot } from '../config/runtime';
import { kampaConfig } from '../config/runtime';
import { siteGroup } from '@house3d/core/scene';
import { addPlotQuad, houseRoot, houseYaw, material, plotGrassMaterial, plotSection, plotSideMaterial, plotWidthAt, surfaceMaterial, windowFrameMaterial, windowGlassMaterial } from './01-grundstueck';
import { HAUS_THEME } from '../config/theme';
import { addSiteBox } from './02-fundament-nachbarfenster';
import { addFacadeAO, addGroundContactAO } from '@house3d/core/render/ao';
export const bungalowConfig = kampaConfig().siteFeatures.bungalow;
export const bungalowCorners = [
  [0, 0],
  [plot.houseWidth, 0],
  [plot.houseWidth, plot.houseLength],
  [0, plot.houseLength],
];
export let bungalowMainRearZ = -Infinity;
bungalowCorners.forEach(([x, z]) => {
  const point = new THREE.Vector3(x, 0, z)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw)
    .add(new THREE.Vector3(houseRoot.position.x, 0, houseRoot.position.z));
  bungalowMainRearZ = Math.max(bungalowMainRearZ, point.z);
});
export const bungalowStartZ = bungalowMainRearZ + bungalowConfig.gapBehind;
export const bungalowEndZ = bungalowStartZ + bungalowConfig.length;
export const bungalowCenterZ = (bungalowStartZ + bungalowEndZ) / 2;
export const bungalowCenterX = -plotWidthAt(bungalowCenterZ) / 2 +
  bungalowConfig.boundaryGap + bungalowConfig.width / 2;
export const bungalowLawnEndZ = bungalowEndZ + 8;
export const bungalowLawnStart = plotSection(plot.length);
export const bungalowLawnEnd = plotSection(bungalowLawnEndZ);
addPlotQuad([
  bungalowLawnStart[1],
  bungalowLawnStart[0],
  bungalowLawnEnd[0],
  bungalowLawnEnd[1],
], plotGrassMaterial);
addPlotQuad([
  bungalowLawnStart[0],
  bungalowLawnEnd[0],
  [bungalowLawnEnd[0][0], -1.5, bungalowLawnEndZ],
  [bungalowLawnStart[0][0], -1.5, plot.length],
], plotSideMaterial);
addPlotQuad([
  bungalowLawnStart[1],
  bungalowLawnEnd[1],
  [bungalowLawnEnd[1][0], -1.5, bungalowLawnEndZ],
  [bungalowLawnStart[1][0], -1.5, plot.length],
], plotSideMaterial);
addPlotQuad([
  bungalowLawnEnd[0],
  bungalowLawnEnd[1],
  [bungalowLawnEnd[1][0], -1.5, bungalowLawnEndZ],
  [bungalowLawnEnd[0][0], -1.5, bungalowLawnEndZ],
], plotSideMaterial);

export const bungalowGroup = new THREE.Group();
bungalowGroup.name = 'bungalow';
bungalowGroup.position.set(
  bungalowCenterX,
  plot.slope * bungalowStartZ + .02,
  bungalowStartZ
);
bungalowGroup.rotation.x = -Math.atan(plot.slope);
siteGroup.add(bungalowGroup);

export const bungalowWallMaterial = surfaceMaterial('plaster', bungalowConfig.wallColor, .9, 0, { bumpScale: .006 });
export const bungalowGableMaterial = surfaceMaterial('plaster', bungalowConfig.wallColor, .9, 0, { side: THREE.DoubleSide, bumpScale: .006 });
export const bungalowRoofMaterial = surfaceMaterial('roofTiles', bungalowConfig.roofColor, .86, 0, { repeat: [2.2, 3.2], bumpScale: .014 });
export const bungalowBaseMaterial = surfaceMaterial('concrete', HAUS_THEME.neutrals.stone, .92, 0, { repeat: [2, 1], bumpScale: .008 });
export const bungalowDoorFrameMaterial = material(HAUS_THEME.neutrals.white, .5);
export const bungalowDoorMaterial = surfaceMaterial('wood', HAUS_THEME.oak.dark, .76, 0, { repeat: [1, 2], bumpScale: .006 });
export const bungalowHandleMaterial = surfaceMaterial('metal', HAUS_THEME.neutrals.metal, .35, .55, { repeat: [2, 2], bumpScale: .0008 });
export const bungalowWidth = bungalowConfig.width;
export const bungalowLength = bungalowConfig.length;
export const bungalowEavesHeight = bungalowConfig.eavesHeight;
export const bungalowRoofRise = bungalowConfig.roofRise;
export const bungalowHalfWidth = bungalowWidth / 2;

addSiteBox(bungalowGroup, bungalowWidth, bungalowEavesHeight, bungalowLength, bungalowWallMaterial, 0, bungalowEavesHeight / 2, bungalowLength / 2);
addSiteBox(bungalowGroup, bungalowWidth + .12, .2, bungalowLength + .12, bungalowBaseMaterial, 0, .1, bungalowLength / 2);
addFacadeAO(bungalowGroup, {
  x0: -bungalowHalfWidth,
  x1: bungalowHalfWidth,
  z0: 0,
  z1: bungalowLength,
  height: bungalowEavesHeight,
  baseBottom: .2,
});
addGroundContactAO(bungalowGroup, {
  x0: -bungalowHalfWidth - .06,
  x1: bungalowHalfWidth + .06,
  z0: -.06,
  z1: bungalowLength + .06,
  margin: .8,
  y: .015,
});

export const bungalowGableShape = new THREE.Shape();
bungalowGableShape.moveTo(-bungalowHalfWidth, bungalowEavesHeight);
bungalowGableShape.lineTo(bungalowHalfWidth, bungalowEavesHeight);
bungalowGableShape.lineTo(0, bungalowEavesHeight + bungalowRoofRise);
bungalowGableShape.closePath();
export const bungalowGableGeometry = new THREE.ShapeGeometry(bungalowGableShape);
[0, bungalowLength].forEach(z => {
  const gable = new THREE.Mesh(bungalowGableGeometry, bungalowGableMaterial);
  gable.position.set(0, 0, z);
  gable.castShadow = true;
  gable.receiveShadow = true;
  bungalowGroup.add(gable);
});

export const bungalowRoofAngle = Math.atan(bungalowRoofRise / bungalowHalfWidth);
export const bungalowRoofOverhang = .45;
export const bungalowRoofLength = (bungalowHalfWidth + bungalowRoofOverhang) / Math.cos(bungalowRoofAngle);
export const bungalowRoofCenterX = (bungalowHalfWidth + bungalowRoofOverhang) / 2;
export const bungalowRoofCenterY = bungalowEavesHeight + bungalowRoofRise / 2 -
  bungalowRoofOverhang * Math.tan(bungalowRoofAngle) / 2;
[
  [bungalowRoofCenterX, -bungalowRoofAngle],
  [-bungalowRoofCenterX, bungalowRoofAngle],
].forEach(([x, rotation]) => {
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(bungalowRoofLength, .16, bungalowLength + bungalowRoofOverhang * 2),
    bungalowRoofMaterial
  );
  roof.position.set(x, bungalowRoofCenterY, bungalowLength / 2);
  roof.rotation.z = rotation;
  roof.castShadow = true;
  roof.receiveShadow = true;
  bungalowGroup.add(roof);
});

export function addBungalowZWindow(x: number, y: number, windowWidth: number, windowHeight: number, z: number, direction: number): void {
  addSiteBox(bungalowGroup, windowWidth + .14, windowHeight + .14, .08, windowFrameMaterial, x, y, z + direction * .02);
  addSiteBox(bungalowGroup, windowWidth, windowHeight, .035, windowGlassMaterial, x, y, z + direction * .065);
  addSiteBox(bungalowGroup, .04, windowHeight, .05, windowFrameMaterial, x, y, z + direction * .09);
}

export function addBungalowSideWindow(side: number, z: number, y: number, windowWidth: number, windowHeight: number): void {
  const frameX = side * (bungalowHalfWidth + .02);
  addSiteBox(bungalowGroup, .08, windowHeight + .14, windowWidth + .14, windowFrameMaterial, frameX, y, z);
  addSiteBox(bungalowGroup, .035, windowHeight, windowWidth, windowGlassMaterial, side * (bungalowHalfWidth + .065), y, z);
  addSiteBox(bungalowGroup, .05, windowHeight, .04, windowFrameMaterial, side * (bungalowHalfWidth + .09), y, z);
}

addSiteBox(bungalowGroup, 1.16, 2.2, .08, bungalowDoorFrameMaterial, 0, 1.1, bungalowLength + .02);
addSiteBox(bungalowGroup, 1, 2.05, .06, bungalowDoorMaterial, 0, 1.025, bungalowLength + .065);
addSiteBox(bungalowGroup, .06, .06, .08, bungalowHandleMaterial, .34, 1.02, bungalowLength + .11);
[-2.5, 2.5].forEach(x => addBungalowZWindow(x, 1.65, 1.5, 1.2, 0, -1));
[-2.5, 2.5].forEach(x => addBungalowZWindow(x, 1.65, 1.5, 1.2, bungalowLength, 1));
[4, 8.5, 13].forEach(z => {
  addBungalowSideWindow(-1, z, 1.65, 1.4, 1.2);
  addBungalowSideWindow(1, z, 1.65, 1.4, 1.2);
});

export const bungalowTerraceWidth = bungalowConfig.terraceWidth;
export const bungalowTerraceDepth = bungalowConfig.terraceDepth;
export const bungalowTerraceBaseMaterial = surfaceMaterial('wood', HAUS_THEME.oak.dark, .82, 0, { repeat: [1, 2], bumpScale: .006 });
export const bungalowTerraceBoardMaterials = [
  surfaceMaterial('wood', HAUS_THEME.oak.surface, .72, 0, { repeat: [1.5, .4], bumpScale: .005 }),
  surfaceMaterial('wood', HAUS_THEME.oak.surface, .72, 0, { repeat: [1.5, .4], bumpScale: .005 }),
  surfaceMaterial('wood', HAUS_THEME.oak.surface, .72, 0, { repeat: [1.5, .4], bumpScale: .005 }),
];
addSiteBox(
  bungalowGroup,
  bungalowTerraceWidth,
  .16,
  bungalowTerraceDepth,
  bungalowTerraceBaseMaterial,
  0,
  -.08,
  -bungalowTerraceDepth / 2
);
for (let z = -bungalowTerraceDepth + .06; z < 0; z += .14) {
  const bungalowBoardIndex = Math.round((z + bungalowTerraceDepth) / .14);
  addSiteBox(
    bungalowGroup,
    bungalowTerraceWidth - .04,
    .025,
    .12,
    bungalowTerraceBoardMaterials[bungalowBoardIndex % bungalowTerraceBoardMaterials.length],
    0,
    .0125,
    z
  );
}
