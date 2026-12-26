import * as THREE from 'three';
import { plot } from '../config/runtime';
import { terrainAt } from '@house3d/core/scene';
import { plotGroup, plotWidthAt, walkwayMaterial } from './01-grundstueck';
import { bungalowEndZ, bungalowStartZ } from './09-bungalow';
export const bungalowDrivewayY = (x: number, z: number): number => terrainAt(x, z) + .03;
export const bungalowDrivewayHalfWidth = plot.walkwayWidth / 2;
export const bungalowDrivewayStartX = plotWidthAt(plot.length) / 2 - bungalowDrivewayHalfWidth;
export const bungalowDrivewayEndX = bungalowDrivewayHalfWidth;
export const bungalowDrivewayCurveStartZ = plot.length;
export const bungalowDrivewayCurveEndZ = bungalowStartZ;
export const bungalowDrivewayHandleLength = 6;
export const bungalowDrivewayControlPoints = [
  [bungalowDrivewayStartX, bungalowDrivewayCurveStartZ],
  [bungalowDrivewayStartX, bungalowDrivewayCurveStartZ + bungalowDrivewayHandleLength],
  [bungalowDrivewayEndX, bungalowDrivewayCurveEndZ - bungalowDrivewayHandleLength],
  [bungalowDrivewayEndX, bungalowDrivewayCurveEndZ],
];
export const bungalowDrivewayPositions: number[] = [];
export const bungalowDrivewayUvs: number[] = [];
export const bungalowDrivewayIndices: number[] = [];
export const bungalowDrivewaySegments = 32;
export const bungalowDrivewayWidthSegments = 8;
export const bungalowDrivewayStride = bungalowDrivewayWidthSegments + 1;
for (let i = 0; i <= bungalowDrivewaySegments; i++) {
  const t = i / bungalowDrivewaySegments;
  const u = 1 - t;
  const [p0, p1, p2, p3] = bungalowDrivewayControlPoints;
  const x = u ** 3 * p0[0] + 3 * u ** 2 * t * p1[0] + 3 * u * t ** 2 * p2[0] + t ** 3 * p3[0];
  const z = u ** 3 * p0[1] + 3 * u ** 2 * t * p1[1] + 3 * u * t ** 2 * p2[1] + t ** 3 * p3[1];
  const dx = 3 * u ** 2 * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t ** 2 * (p3[0] - p2[0]);
  const dz = 3 * u ** 2 * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t ** 2 * (p3[1] - p2[1]);
  const tangentLength = Math.hypot(dx, dz);
  const nx = dz / tangentLength;
  const nz = -dx / tangentLength;
  const outerX = x + nx * bungalowDrivewayHalfWidth;
  const outerZ = z + nz * bungalowDrivewayHalfWidth;
  const innerX = x - nx * bungalowDrivewayHalfWidth;
  const innerZ = z - nz * bungalowDrivewayHalfWidth;
  for (let j = 0; j <= bungalowDrivewayWidthSegments; j++) {
    const across = j / bungalowDrivewayWidthSegments;
    const px = outerX + (innerX - outerX) * across;
    const pz = outerZ + (innerZ - outerZ) * across;
    bungalowDrivewayPositions.push(px, bungalowDrivewayY(px, pz), pz);
    bungalowDrivewayUvs.push(px / 2.2, pz / 2.2);
  }
  if (i < bungalowDrivewaySegments) {
    for (let j = 0; j < bungalowDrivewayWidthSegments; j++) {
      const a = i * bungalowDrivewayStride + j;
      const b = a + 1;
      const c = b + bungalowDrivewayStride;
      const d = a + bungalowDrivewayStride;
      bungalowDrivewayIndices.push(a, b, c, a, c, d);
    }
  }
}
export const bungalowDrivewayGeometry = new THREE.BufferGeometry();
bungalowDrivewayGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(bungalowDrivewayPositions, 3)
);
bungalowDrivewayGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(bungalowDrivewayUvs, 2));
bungalowDrivewayGeometry.setIndex(bungalowDrivewayIndices);
bungalowDrivewayGeometry.computeVertexNormals();
export const bungalowDrivewayConnection = new THREE.Mesh(bungalowDrivewayGeometry, walkwayMaterial);
bungalowDrivewayConnection.name = 'bungalowDrivewayConnection';
bungalowDrivewayConnection.receiveShadow = true;
plotGroup.add(bungalowDrivewayConnection);

export const bungalowDrivewayStraightStartZ = bungalowStartZ;
export const bungalowDrivewayStraightEndZ = bungalowEndZ;
export const bungalowDrivewayStraightRows = 16;
export const bungalowDrivewayStraightPositions: number[] = [];
export const bungalowDrivewayStraightUvs: number[] = [];
export const bungalowDrivewayStraightIndices: number[] = [];
for (let i = 0; i <= bungalowDrivewayStraightRows; i++) {
  const z = bungalowDrivewayStraightStartZ +
    (bungalowDrivewayStraightEndZ - bungalowDrivewayStraightStartZ) * i / bungalowDrivewayStraightRows;
  for (let j = 0; j <= bungalowDrivewayWidthSegments; j++) {
    const x = plot.walkwayWidth * j / bungalowDrivewayWidthSegments;
    bungalowDrivewayStraightPositions.push(x, bungalowDrivewayY(x, z), z);
    bungalowDrivewayStraightUvs.push(x / 2.2, z / 2.2);
  }
  if (i < bungalowDrivewayStraightRows) {
    for (let j = 0; j < bungalowDrivewayWidthSegments; j++) {
      const a = i * bungalowDrivewayStride + j;
      const b = a + 1;
      const c = b + bungalowDrivewayStride;
      const d = a + bungalowDrivewayStride;
      bungalowDrivewayStraightIndices.push(a, b, c, a, c, d);
    }
  }
}
export const bungalowDrivewayStraightGeometry = new THREE.BufferGeometry();
bungalowDrivewayStraightGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(bungalowDrivewayStraightPositions, 3)
);
bungalowDrivewayStraightGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(bungalowDrivewayStraightUvs, 2));
bungalowDrivewayStraightGeometry.setIndex(bungalowDrivewayStraightIndices);
bungalowDrivewayStraightGeometry.computeVertexNormals();
export const bungalowDriveway = new THREE.Mesh(bungalowDrivewayStraightGeometry, walkwayMaterial);
bungalowDriveway.name = 'bungalowDriveway';
bungalowDriveway.receiveShadow = true;
plotGroup.add(bungalowDriveway);
