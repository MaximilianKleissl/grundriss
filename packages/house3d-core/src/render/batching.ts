import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type MeshBatch = {
  material: THREE.Material;
  castShadow: boolean;
  receiveShadow: boolean;
  meshes: THREE.Mesh[];
  geometries: THREE.BufferGeometry[];
};

type FaceBatch = {
  material: THREE.Material;
  castShadow: boolean;
  receiveShadow: boolean;
  geometries: THREE.BufferGeometry[];
};

type LineBatch = {
  material: THREE.Material;
  geometries: THREE.BufferGeometry[];
};

const _matrix = new THREE.Matrix4();

function splitGeometryByMaterial(
  geometry: THREE.BufferGeometry,
  materials: THREE.Material[],
  matrix: THREE.Matrix4
) {
  const index = geometry.index;
  if (!index) return [];
  const groups = geometry.groups.length
    ? geometry.groups
    : [{ start: 0, count: index.count, materialIndex: 0 }];
  const faces: Array<{ material: THREE.Material; geometry: THREE.BufferGeometry }> = [];
  groups.forEach(group => {
    const material = materials[group.materialIndex ?? 0] ?? materials[0];
    if (!material) return;
    const face = geometry.clone();
    face.setIndex(Array.from(index.array).slice(group.start, group.start + group.count));
    face.clearGroups();
    face.applyMatrix4(matrix);
    faces.push({ material, geometry: face });
  });
  return faces;
}

export function batchFurnitureGroup(group: THREE.Group) {
  group.updateMatrixWorld(true);
  const meshBatches = new Map<string, MeshBatch>();
  const faceBatches = new Map<string, FaceBatch>();
  const lineBatches = new Map<string, LineBatch>();
  const removedMeshes = new Set<THREE.Mesh>();

  const collectLines = (mesh: THREE.Mesh) => {
    mesh.children.forEach(child => {
      if (!(child as THREE.LineSegments).isLineSegments) return;
      const line = child as THREE.LineSegments;
      if (Array.isArray(line.material) || !line.material) return;
      line.updateMatrix();
      _matrix.multiplyMatrices(mesh.matrix, line.matrix);
      const lineGeometry = line.geometry.clone();
      lineGeometry.applyMatrix4(_matrix);
      const lineKey = line.material.uuid;
      let lineBatch = lineBatches.get(lineKey);
      if (!lineBatch) {
        lineBatch = { material: line.material, geometries: [] };
        lineBatches.set(lineKey, lineBatch);
      }
      lineBatch.geometries.push(lineGeometry);
    });
  };

  group.children.slice().forEach(child => {
    if (!(child as THREE.Mesh).isMesh || child.userData.noBatch) return;
    const mesh = child as THREE.Mesh;
    if (!mesh.material) return;
    mesh.updateMatrix();
    if (Array.isArray(mesh.material)) {
      const faces = splitGeometryByMaterial(mesh.geometry, mesh.material, mesh.matrix);
      if (!faces.length) return;
      removedMeshes.add(mesh);
      collectLines(mesh);
      faces.forEach(face => {
        const key = `${face.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
        let batch = faceBatches.get(key);
        if (!batch) {
          batch = {
            material: face.material,
            castShadow: mesh.castShadow,
            receiveShadow: mesh.receiveShadow,
            geometries: [],
          };
          faceBatches.set(key, batch);
        }
        batch.geometries.push(face.geometry);
      });
      return;
    }
    const key = `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
    let batch = meshBatches.get(key);
    if (!batch) {
      batch = {
        material: mesh.material,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        meshes: [],
        geometries: [],
      };
      meshBatches.set(key, batch);
    }
    batch.meshes.push(mesh);
  });

  meshBatches.forEach(batch => {
    if (batch.meshes.length < 2) return;
    batch.meshes.forEach(mesh => {
      removedMeshes.add(mesh);
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrix);
      batch.geometries.push(geometry);
      collectLines(mesh);
    });
  });

  removedMeshes.forEach(mesh => group.remove(mesh));

  const addMergedMesh = (geometries: THREE.BufferGeometry[], material: THREE.Material, castShadow: boolean, receiveShadow: boolean) => {
    const merged = BufferGeometryUtils.mergeBufferGeometries(geometries, false);
    geometries.forEach(geometry => geometry.dispose());
    if (!merged) return;
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.name = `batch:${group.name || group.children.length}`;
    group.add(mesh);
  };

  meshBatches.forEach(batch => {
    if (batch.meshes.length < 2) return;
    addMergedMesh(batch.geometries, batch.material, batch.castShadow, batch.receiveShadow);
  });
  faceBatches.forEach(batch => {
    addMergedMesh(batch.geometries, batch.material, batch.castShadow, batch.receiveShadow);
  });

  lineBatches.forEach(batch => {
    const merged = BufferGeometryUtils.mergeBufferGeometries(batch.geometries, false);
    batch.geometries.forEach(geometry => geometry.dispose());
    if (!merged) return;
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    group.add(new THREE.LineSegments(merged, batch.material));
  });
}
