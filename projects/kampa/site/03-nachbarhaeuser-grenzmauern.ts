import * as THREE from 'three';
import { material, plotWidthAt, surfaceMaterial } from './01-grundstueck';
import { neighborConfig, plot } from '../config/runtime';
import { addNeighborWindow, addSiteBox, neighborDoorMaterial, neighborPropertiesGroup } from './02-fundament-nachbarfenster';
import { addFacadeAO, addGroundContactAO } from '@house3d/core/render/ao';
import { HAUS_THEME } from '../config/theme';
import type { SiteFeatures } from '../config/types';
type NeighborHouse = SiteFeatures['neighbors']['houses']['drivewaySide'];
export function addNeighborHouse(side: number, appearance: NeighborHouse): void {
  const frontZ = appearance.streetSetback;
  const houseSpanX = appearance.houseLength;
  const houseSpanZ = appearance.houseWidth;
  const eavesHeight = appearance.eavesHeight;
  const roofRise = appearance.roofRise;
  const secondStoryWindowY = eavesHeight - 1.15;
  const wallMaterial = surfaceMaterial('plaster', appearance.wallColor, .9, 0, {
    side: THREE.DoubleSide,
    bumpScale: .006,
  });
  const roofMaterial = surfaceMaterial('roofTiles', appearance.roofColor, .86, 0, {
    repeat: [3, 2],
    rotation: Math.PI / 2,
    bumpScale: .014,
  });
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
  addFacadeAO(house, {
    x0: -houseSpanX / 2,
    x1: houseSpanX / 2,
    z0: 0,
    z1: houseSpanZ,
    height: eavesHeight,
  });
  addGroundContactAO(house, {
    x0: -houseSpanX / 2,
    x1: houseSpanX / 2,
    z0: 0,
    z1: houseSpanZ,
    margin: .8,
    y: .015,
  });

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
  addNeighborWindow(
    house,
    0,
    eavesHeight + .9,
    houseSpanZ / 2,
    .8,
    .9,
    side,
    houseSpanX
  );

  appearance.annexes.forEach(({ z0, z1, depth, height }) => {
    const midZ = (z0 + z1) / 2;
    const bottom = plot.slope * z0;
    const top = plot.slope * midZ + height;
    addSiteBox(
      neighborPropertiesGroup,
      depth,
      top - bottom,
      z1 - z0,
      wallMaterial,
      side * (plotWidthAt(midZ) / 2 + depth / 2),
      (top + bottom) / 2,
      midZ
    );
  });
}

addNeighborHouse(-1, neighborConfig.houses.terraceSide);
addNeighborHouse(1, neighborConfig.houses.drivewaySide);
// The driveway-side boundary wall starts where that neighbour's last building ends.
export const builtUntil = (house: NeighborHouse): number => Math.max(...house.annexes.map(annex => annex.z1));
export const drivewaySideWallStartZ = builtUntil(neighborConfig.houses.drivewaySide);
export const boundaryWallMaterial = surfaceMaterial('concrete', HAUS_THEME.neutrals.stone, .92, 0, { bumpScale: .008 });
boundaryWallMaterial.side = THREE.DoubleSide;
export function addBoundaryWall(parent: THREE.Object3D, startX: number, startZ: number, endX: number, endZ: number, height: number, thickness: number, meshMaterial: THREE.Material, name: string): void {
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
export const drivewaySideWallStartX = plotWidthAt(drivewaySideWallStartZ) / 2;
export const drivewaySideWallEndX = plotWidthAt(plot.length) / 2;
addBoundaryWall(
  neighborPropertiesGroup,
  drivewaySideWallStartX,
  drivewaySideWallStartZ,
  drivewaySideWallEndX,
  plot.length,
  neighborConfig.drivewaySideBoundaryWallHeight,
  neighborConfig.rearBoundaryWallThickness,
  boundaryWallMaterial,
  'drivewaySideRearBoundaryWall'
);