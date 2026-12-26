import * as THREE from 'three';
import { HAUS_THEME } from '../theme';
import { edgeMaterial, material, surfaceMaterial, type SurfaceMaterialOptions } from '../materials';
import type { SurfaceTextureKind } from '../textures';
import { box } from '../render/primitives';
import type { FurnitureRow } from '../types';
export type { FurnitureRow };
// Shared per-row helpers for the furniture builders and the type display names.
// Builders work in local plan-unit coordinates starting at the row origin.
// createFurnitureTools owns the single placement/rotation transform on the row group.
export const typeNames: Record<string, string> = { sofa: 'Sofa', cornerSofa: 'L-Couch', pillow: 'Dekokissen', coffeeTable: 'Couchtisch', roundCoffeeTable: 'Runder Couchtisch', diningTable: 'Esstisch', desk: 'Schreibtisch', chair: 'Stuhl', stool: 'Barhocker', armchair: 'Sessel', pouf: 'Sitzpouf', rug: 'Teppich', bookshelf: 'Bücherregal', floorLamp: 'Stehlampe', plant: 'Zimmerpflanze', curtain: 'Vorhang', seatWindowFrame: 'Sitzfenster', mediaConsole: 'TV-Sideboard', tv: 'Fernseher', fireplace: 'Kamin', island: 'Kücheninsel', tallCabinet: 'Hochschrank', wallCabinet: 'Hängeschrank', baseCabinet: 'Unterschrank', cabinet: 'Schrank', wardrobe: 'Kleiderschrank', hiddenDoor: 'Versteckte Tür (HWR)', countertop: 'Arbeitsplatte', coffeeMachine: 'Kaffeemaschine', appliance: 'Gerät', oven: 'Backofen', microwave: 'Mikrowelle', cuttingBoard: 'Schneidebrett', washer: 'Waschmaschine', bed: 'Bett', shower: 'Dusche', bathtub: 'Badewanne', toilet: 'WC', vanity: 'Waschtisch', hob: 'Kochfeld' };
typeNames.tvFeatureWall = 'TV-Akzentwand';

export const wardrobeLedMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(HAUS_THEME.scene.led).convertSRGBToLinear()
});

export const furnitureMaterialCache = new Map<string, THREE.MeshStandardMaterial>();
export function furnitureMaterial(color: string, roughness = .72, metalness = 0): THREE.MeshStandardMaterial {
  const key = `${color}|${roughness}|${metalness}`;
  let meshMaterial = furnitureMaterialCache.get(key);
  if (!meshMaterial) {
    meshMaterial = material(color, roughness, metalness);
    furnitureMaterialCache.set(key, meshMaterial);
  }
  return meshMaterial;
}

const furnitureSurfaceCache = new Map<string, THREE.MeshStandardMaterial>();
export function furnitureSurfaceMaterial(
  kind: SurfaceTextureKind,
  color: string,
  roughness = .78,
  metalness = 0,
  options: SurfaceMaterialOptions = {},
): THREE.MeshStandardMaterial {
  const repeat = options.repeat ?? [1, 1];
  const key = `${kind}|${color}|${roughness}|${metalness}|${repeat.join(',')}|${options.rotation ?? 0}|${options.bumpScale ?? 0}|${options.envMapIntensity ?? ''}|${options.side ?? THREE.FrontSide}`;
  let meshMaterial = furnitureSurfaceCache.get(key);
  if (!meshMaterial) {
    meshMaterial = surfaceMaterial(kind, color, roughness, metalness, options);
    furnitureSurfaceCache.set(key, meshMaterial);
  }
  return meshMaterial;
}

export const fabricMaterial = (color: string, roughness = .9): THREE.MeshStandardMaterial =>
  furnitureSurfaceMaterial('fabric', color, roughness, 0, { repeat: [4, 4], bumpScale: .004 });

export const carpetMaterial = (color: string, roughness = .96): THREE.MeshStandardMaterial =>
  furnitureSurfaceMaterial('carpet', color, roughness, 0, { repeat: [6, 6], bumpScale: .004 });

export const woodSurfaceMaterial = (color: string = HAUS_THEME.oak.surface, roughness = .74): THREE.MeshStandardMaterial =>
  furnitureSurfaceMaterial('wood', color, roughness, 0, { repeat: [1.2, 2], bumpScale: .005 });

export const brushedMetalMaterial = (
  color: string = HAUS_THEME.neutrals.metal,
  roughness = .32,
  metalness = .82,
): THREE.MeshStandardMaterial =>
  furnitureSurfaceMaterial('metal', color, roughness, metalness, {
    repeat: [2, 2],
    bumpScale: .0012,
    envMapIntensity: 1.3,
  });

export const cylinderGeometryCache = new Map<string, THREE.CylinderGeometry>();
export function cylinderGeometry(radiusTop: number, radiusBottom: number, height: number, segments = 24): THREE.CylinderGeometry {
  const key = `${radiusTop}|${radiusBottom}|${height}|${segments}`;
  let geometry = cylinderGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
    cylinderGeometryCache.set(key, geometry);
  }
  return geometry;
}

export const edgeGeometryCache = new WeakMap<THREE.BufferGeometry, THREE.EdgesGeometry>();
export function edgeGeometry(geometry: THREE.BufferGeometry): THREE.EdgesGeometry {
  let edges = edgeGeometryCache.get(geometry);
  if (!edges) {
    edges = new THREE.EdgesGeometry(geometry);
    edgeGeometryCache.set(geometry, edges);
  }
  return edges;
}

export function furnitureRotation(row: FurnitureRow): number {
  const rotation = row.rotation ?? 0;
  return [90, 180, 270].includes(rotation) ? rotation : 0;
}

export function furnitureFootprint(row: FurnitureRow): { width: number; depth: number } {
  const rotation = furnitureRotation(row);
  const swap = rotation === 90 || rotation === 270;
  return {
    width: swap ? row.depth : row.width,
    depth: swap ? row.width : row.depth,
  };
}

export function placeFurnitureGroup(group: THREE.Group, row: FurnitureRow): number {
  const rotation = furnitureRotation(row);
  group.position.set(row.x + row.width / 2, 0, row.y + row.depth / 2);
  group.rotation.y = -THREE.MathUtils.degToRad(rotation);
  return rotation;
}

export function createFurnitureTools(row: FurnitureRow, group: THREE.Group, factor: { s: number; y: number }) {
  const { height, accentColor } = row;
  const color = row.color ?? HAUS_THEME.neutrals.white;
  const s = factor.s;
  const x = 0;
  const y = 0;
  const width = row.width * s;
  const depth = row.depth * s;
  const base = row.baseHeight || 0;
  const rotation = placeFurnitureGroup(group, row);
  const toM = (v: number): number => v / s;
  const toLocalX = (px: number): number => toM(px - width / 2);
  const toLocalY = (py: number): number => toM(py - depth / 2);
  const localPoint = (px: number, py: number): [number, number] => [toLocalX(px), toLocalY(py)];
  const cylinder = (px: number, py: number, w: number, d: number, bottom: number, top: number, radiusTop: number, radiusBottom: number, c: string, meshMaterial?: THREE.Material): THREE.Mesh => {
    const h = top - bottom;
    const mesh = new THREE.Mesh(
      cylinderGeometry(radiusTop, radiusBottom, h),
      meshMaterial || furnitureMaterial(c)
    );
    mesh.position.set(toLocalX(px + w / 2), bottom + h / 2, toLocalY(py + d / 2));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const frontCylinder = (bottom: number, top: number, radius: number, c: string): THREE.Mesh => {
    const h = top - bottom;
    const mesh = new THREE.Mesh(
      cylinderGeometry(radius, radius, h),
      furnitureMaterial(c, .34, .18)
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, bottom + h / 2, toM(depth / 2) + .012);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };
  const rawPut = (
    px: number, py: number, w: number, d: number, bottom: number, top: number,
    shade: string | null | undefined = color,
    meshMaterial?: THREE.Material
  ): THREE.Mesh | undefined => box(
    group,
    toLocalX(px), toLocalY(py),
    toLocalX(px + w), toLocalY(py + d),
    bottom, top,
    meshMaterial || furnitureMaterial(shade ?? color)
  );
  const put = (
    px: number, py: number, w: number, d: number, bottom: number, top: number,
    shade?: string | null, meshMaterial?: THREE.Material
  ): THREE.Mesh | undefined => {
    const mesh = rawPut(px, py, w, d, bottom, top, shade, meshMaterial);
    if (mesh) mesh.add(new THREE.LineSegments(edgeGeometry(mesh.geometry), edgeMaterial));
    return mesh;
  };
  const planBox = (px0: number, py0: number, px1: number, py1: number, bottom: number, top: number, meshMaterial: THREE.Material): THREE.Mesh | undefined => box(
    group,
    toLocalX(px0), toLocalY(py0),
    toLocalX(px1), toLocalY(py1),
    bottom, top, meshMaterial
  );

  return { row, group, factor, x, y, width, depth, height, color, accentColor, base, rotation, toM, toLocal: localPoint, put, rawPut, cylinder, frontCylinder, planBox, furnitureMaterial };
}

export type FurnitureTools = ReturnType<typeof createFurnitureTools>;
