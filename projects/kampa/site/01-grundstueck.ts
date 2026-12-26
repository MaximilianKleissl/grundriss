import * as THREE from 'three';
import { neighborConfig, plot } from '../config/runtime';
import { dark, scene, siteGroup, terrainAt } from '@house3d/core/scene';
import { material, surfaceMaterial } from '@house3d/core/materials';
import { plotWidthAt } from '@house3d/core/plot';
import { HAUS_THEME } from '../config/theme';
export { material, surfaceMaterial, edgeMaterial, floorMaterial, tint, windowGlassMaterial, windowFrameMaterial, doorWoodMaterial } from '@house3d/core/materials';
export { plotWidthAt } from '@house3d/core/plot';
export { houseRoot, houseYaw } from '@house3d/core/scene';
export const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 140),
  surfaceMaterial('grass', dark ? HAUS_THEME.garden.greenDark : HAUS_THEME.scene.grass, 1, 0, { repeat: [48, 64], envMapIntensity: .25, bumpScale: .006 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -1.5, 20);
ground.receiveShadow = true;
scene.add(ground);

export const plotGroup = new THREE.Group();
plotGroup.name = 'plot';
export const plotGrassMaterial = surfaceMaterial('grass', HAUS_THEME.scene.grass, .95, 0, { bumpScale: .006 });
export const neighborGrassMaterial = surfaceMaterial('grass', HAUS_THEME.scene.grass, .97, 0, { bumpScale: .006 });
export const walkwayMaterial = surfaceMaterial('asphalt', HAUS_THEME.scene.walkway, .92, 0, { bumpScale: .007 });
export const roadMaterial = surfaceMaterial('asphalt', HAUS_THEME.scene.road, .95, 0, { bumpScale: .007 });
export const plotSideMaterial = surfaceMaterial('soil', HAUS_THEME.scene.sideEarth, .95, 0, {
  side: THREE.DoubleSide,
  envMapIntensity: .25,
  bumpScale: .008,
});
export function addPlotQuad(points: Array<[number, number, number]>, meshMaterial: THREE.Material): void {
  const geometry = new THREE.BufferGeometry();
  const ys = points.map(point => point[1]);
  const horizontal = Math.max(...ys) - Math.min(...ys) < .08;
  const tile = 2.2;
  const uvs = points.flatMap(([x, y, z]) => horizontal ? [x / tile, z / tile] : [(x + z) / tile, y / tile]);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.receiveShadow = true;
  plotGroup.add(mesh);
}
export function plotSection(z: number): [[number, number, number], [number, number, number]] {
  const halfWidth = plotWidthAt(z) / 2;
  const y = plot.slope * z;
  return [[-halfWidth, y, z], [halfWidth, y, z]];
}
export const plotBottomY = -1.5;
// Own land follows the terrain function (@house3d/core/scene); neighbouring
// land, the road and the boundary walls keep the natural plot.slope.
export function addTerrainPatch(xRangeAt: (z: number) => [number, number], zStart: number, zEnd: number, meshMaterial: THREE.Material, zSegments: number, xSegments: number, lift = 0): void {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const stride = xSegments + 1;
  for (let j = 0; j <= zSegments; j++) {
    const z = zStart + (zEnd - zStart) * j / zSegments;
    const [x0, x1] = xRangeAt(z);
    for (let i = 0; i <= xSegments; i++) {
      const x = x0 + (x1 - x0) * i / xSegments;
      positions.push(x, terrainAt(x, z) + lift, z);
      uvs.push(x / 2.2, z / 2.2);
    }
  }
  for (let j = 0; j < zSegments; j++) {
    for (let i = 0; i < xSegments; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.receiveShadow = true;
  plotGroup.add(mesh);
}
export function addTerrainSkirt(pointAt: (t: number) => [number, number, number], segments: number, meshMaterial: THREE.Material): void {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const [x, y, z] = pointAt(i / segments);
    positions.push(x, y, z, x, plotBottomY, z);
    uvs.push((x + z) / 2.2, y / 2.2, (x + z) / 2.2, plotBottomY / 2.2);
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 3, a, a + 3, a + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.receiveShadow = true;
  plotGroup.add(mesh);
}
addTerrainPatch(
  (z: number) => { const half = plotWidthAt(z) / 2; return [-half, half] as [number, number]; },
  0, plot.length, plotGrassMaterial, 72, 96
);
addTerrainSkirt((t: number) => {
  const half = plotWidthAt(0) / 2;
  const x = -half + 2 * half * t;
  return [x, terrainAt(x, 0), 0];
}, 24, plotSideMaterial);
addTerrainSkirt((t: number) => {
  const z = plot.length * t;
  const x = -plotWidthAt(z) / 2;
  return [x, terrainAt(x, z), z];
}, 48, plotSideMaterial);
addTerrainSkirt((t: number) => {
  const z = plot.length * t;
  const x = plotWidthAt(z) / 2;
  return [x, terrainAt(x, z), z];
}, 48, plotSideMaterial);
addTerrainSkirt((t: number) => {
  const half = plotWidthAt(plot.length) / 2;
  const x = -half + 2 * half * t;
  return [x, terrainAt(x, plot.length), plot.length];
}, 24, plotSideMaterial);
[-1, 1].forEach(side => {
  const frontInnerX = side * plot.widthAtStreet / 2;
  const rearInnerX = side * plot.widthAtRear / 2;
  const frontOuterX = frontInnerX + side * neighborConfig.propertyWidth;
  const rearOuterX = rearInnerX + side * neighborConfig.propertyWidth;
  const neighborPoints: Array<[number, number, number]> = side > 0
    ? [
      [frontOuterX, .02, 0],
      [frontInnerX, .02, 0],
      [rearInnerX, plot.slope * plot.length + .02, plot.length],
      [rearOuterX, plot.slope * plot.length + .02, plot.length],
    ]
    : [
      [frontInnerX, .02, 0],
      [frontOuterX, .02, 0],
      [rearOuterX, plot.slope * plot.length + .02, plot.length],
      [rearInnerX, plot.slope * plot.length + .02, plot.length],
    ];
  addPlotQuad(neighborPoints, neighborGrassMaterial);
});
export const frontRoadEndZ = -plot.frontRoadLength;
export const frontRoadHalfWidth = plot.widthAtStreet / 2 + neighborConfig.propertyWidth;
addPlotQuad([
  [-frontRoadHalfWidth, .02, 0],
  [frontRoadHalfWidth, .02, 0],
  [frontRoadHalfWidth, plot.slope * frontRoadEndZ + .02, frontRoadEndZ],
  [-frontRoadHalfWidth, plot.slope * frontRoadEndZ + .02, frontRoadEndZ]
], roadMaterial);
siteGroup.add(plotGroup);
addTerrainPatch(
  (z: number) => [plotWidthAt(z) / 2 - plot.walkwayWidth, plotWidthAt(z) / 2],
  0, plot.length, walkwayMaterial, 72, 16, .04
);
