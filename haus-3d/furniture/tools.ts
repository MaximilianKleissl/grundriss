import * as THREE from 'three';
import { HAUS_THEME } from '../../theme';
import { edgeMaterial, material } from '../01-grundstueck';
import { box } from '../render/primitives';
// Shared per-row helpers for the furniture builders and the type display names.
// Builders work in local plan-unit coordinates starting at the row origin.
// createFurnitureTools owns the single placement/rotation transform on the row group.
export const typeNames: Record<string, string> = { sofa: 'Sofa', cornerSofa: 'L-Couch', pillow: 'Dekokissen', coffeeTable: 'Couchtisch', roundCoffeeTable: 'Runder Couchtisch', diningTable: 'Esstisch', desk: 'Schreibtisch', chair: 'Stuhl', stool: 'Barhocker', armchair: 'Sessel', pouf: 'Sitzpouf', rug: 'Teppich', bookshelf: 'Bücherregal', floorLamp: 'Stehlampe', plant: 'Zimmerpflanze', curtain: 'Vorhang', seatWindowFrame: 'Sitzfenster', mediaConsole: 'TV-Sideboard', tv: 'Fernseher', island: 'Kücheninsel', tallCabinet: 'Hochschrank', wallCabinet: 'Hängeschrank', baseCabinet: 'Unterschrank', cabinet: 'Schrank', wardrobe: 'Kleiderschrank', hiddenDoor: 'Versteckte Tür (HWR)', countertop: 'Arbeitsplatte', coffeeMachine: 'Kaffeemaschine', appliance: 'Gerät', oven: 'Backofen', microwave: 'Mikrowelle', cuttingBoard: 'Schneidebrett', washer: 'Waschmaschine', bed: 'Bett', shower: 'Dusche', bathtub: 'Badewanne', toilet: 'WC', vanity: 'Waschtisch', hob: 'Kochfeld' };
typeNames.tvFeatureWall = 'TV-Akzentwand';

export const wardrobeLedMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(HAUS_THEME.scene.led).convertSRGBToLinear()
});

export const furnitureMaterialCache = new Map();
export function furnitureMaterial(color, roughness = .72, metalness = 0) {
  const key = `${color}|${roughness}|${metalness}`;
  let meshMaterial = furnitureMaterialCache.get(key);
  if (!meshMaterial) {
    meshMaterial = material(color, roughness, metalness);
    furnitureMaterialCache.set(key, meshMaterial);
  }
  return meshMaterial;
}

export const cylinderGeometryCache = new Map();
export function cylinderGeometry(radiusTop, radiusBottom, height, segments = 24) {
  const key = `${radiusTop}|${radiusBottom}|${height}|${segments}`;
  let geometry = cylinderGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
    cylinderGeometryCache.set(key, geometry);
  }
  return geometry;
}

export const edgeGeometryCache = new WeakMap();
export function edgeGeometry(geometry) {
  let edges = edgeGeometryCache.get(geometry);
  if (!edges) {
    edges = new THREE.EdgesGeometry(geometry);
    edgeGeometryCache.set(geometry, edges);
  }
  return edges;
}

export function furnitureRotation(row) {
  return [90, 180, 270].includes(row.rotation) ? row.rotation : 0;
}

export function furnitureFootprint(row) {
  const rotation = furnitureRotation(row);
  const swap = rotation === 90 || rotation === 270;
  return {
    width: swap ? row.depth : row.width,
    depth: swap ? row.width : row.depth,
  };
}

export function placeFurnitureGroup(group, row) {
  const rotation = furnitureRotation(row);
  group.position.set(row.x + row.width / 2, 0, row.y + row.depth / 2);
  group.rotation.y = -THREE.MathUtils.degToRad(rotation);
  return rotation;
}

export function createFurnitureTools(row, group, factor) {
  const { height, color, accentColor } = row;
  const s = factor.s;
  const x = 0;
  const y = 0;
  const width = row.width * s;
  const depth = row.depth * s;
  const base = row.baseHeight || 0;
  const rotation = placeFurnitureGroup(group, row);
  const toM = v => v / s;
  const toLocalX = px => toM(px - width / 2);
  const toLocalY = py => toM(py - depth / 2);
  const localPoint = (px, py) => [toLocalX(px), toLocalY(py)];
  const cylinder = (px, py, w, d, bottom, top, radiusTop, radiusBottom, c) => {
    const h = top - bottom;
    const mesh = new THREE.Mesh(
      cylinderGeometry(radiusTop, radiusBottom, h),
      furnitureMaterial(c)
    );
    mesh.position.set(toLocalX(px + w / 2), bottom + h / 2, toLocalY(py + d / 2));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const frontCylinder = (bottom, top, radius, c) => {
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
  const rawPut = (px, py, w, d, bottom, top, shade = color, meshMaterial) => box(
    group,
    toLocalX(px), toLocalY(py),
    toLocalX(px + w), toLocalY(py + d),
    bottom, top,
    meshMaterial || furnitureMaterial(shade)
  );
  const put = (...args: any[]) => {
    const mesh = rawPut(...(args as [any, any, any, any, any, any, any?, any?]));
    if (mesh) mesh.add(new THREE.LineSegments(edgeGeometry(mesh.geometry), edgeMaterial));
    return mesh;
  };
  const planBox = (px0, py0, px1, py1, bottom, top, meshMaterial) => box(
    group,
    toLocalX(px0), toLocalY(py0),
    toLocalX(px1), toLocalY(py1),
    bottom, top, meshMaterial
  );

  return { row, group, factor, x, y, width, depth, height, color, accentColor, base, rotation, toM, toLocal: localPoint, put, rawPut, cylinder, frontCylinder, planBox, furnitureMaterial };
}
