import * as THREE from 'three';
import { HAUS_THEME } from '../theme';
import type { FurnitureRow, FurnitureTools } from './tools';
import { brushedMetalMaterial, furnitureMaterial, furnitureSurfaceMaterial, woodSurfaceMaterial } from './tools';

// Chimney footprint shared by the roof builder (continuous shaft) and the
// living-room fireplace variant.
// Offset to the left of the roof ridge (x = 4.25) so the chimney does not
// pass through the ridge ("First").
export const FIREPLACE_CHIMNEY = { x: 3.71, y: 9.24, width: 0.48, depth: 0.46 };

const fireboxMaterial = furnitureMaterial(HAUS_THEME.neutrals.black, .68, .1);
const prefabBodyMaterial = brushedMetalMaterial(HAUS_THEME.neutrals.dark, .4, .55);
const prefabPanelMaterial = brushedMetalMaterial(HAUS_THEME.neutrals.black, .44, .45);
const prefabTrimMaterial = brushedMetalMaterial(HAUS_THEME.neutrals.metal, .28, .82);
const prefabPipeMaterial = brushedMetalMaterial(HAUS_THEME.neutrals.dark, .34, .65);
const hearthMaterial = furnitureSurfaceMaterial('stone', HAUS_THEME.neutrals.stone, .86, 0, {
  repeat: [1.3, 1.3],
  bumpScale: .006,
});
const oakLogMaterial = woodSurfaceMaterial(HAUS_THEME.oak.dark);
const prefabGlassMaterial = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#465156').convertSRGBToLinear(),
  roughness: .06,
  metalness: .04,
  transparent: true,
  opacity: .2,
  depthWrite: false,
  side: THREE.DoubleSide,
  clearcoat: 1,
  clearcoatRoughness: .04,
  reflectivity: .7,
  envMapIntensity: 1.4,
});

const emberMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#ff5b22').convertSRGBToLinear(),
  emissive: new THREE.Color('#ff4a12').convertSRGBToLinear(),
  emissiveIntensity: 1.5,
  roughness: .7,
  metalness: 0,
  envMapIntensity: .1,
});
const flameOuterMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#ff8a2c').convertSRGBToLinear(),
  emissive: new THREE.Color('#ff5e16').convertSRGBToLinear(),
  emissiveIntensity: 1.9,
  roughness: .35,
  metalness: 0,
  transparent: true,
  opacity: .9,
  depthWrite: false,
  envMapIntensity: .1,
});
const flameInnerMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#ffe08a').convertSRGBToLinear(),
  emissive: new THREE.Color('#ffbe45').convertSRGBToLinear(),
  emissiveIntensity: 2.2,
  roughness: .3,
  metalness: 0,
  transparent: true,
  opacity: .95,
  depthWrite: false,
  envMapIntensity: .1,
});

const flameGeometries = new Map<string, THREE.ConeGeometry>();
function flameGeometry(radius: number, height: number): THREE.ConeGeometry {
  const key = `${radius.toFixed(4)}|${height.toFixed(4)}`;
  let geometry = flameGeometries.get(key);
  if (!geometry) {
    geometry = new THREE.ConeGeometry(radius, height, 8);
    flameGeometries.set(key, geometry);
  }
  return geometry;
}

function addFlame(
  t: FurnitureTools,
  planX: number,
  planY: number,
  bottom: number,
  height: number,
  radius: number,
  meshMaterial: THREE.Material,
): void {
  const [localX, localZ] = t.toLocal(planX, planY);
  const flame = new THREE.Mesh(flameGeometry(radius, height), meshMaterial);
  flame.position.set(localX, bottom + height / 2, localZ);
  flame.castShadow = false;
  flame.receiveShadow = false;
  t.group.add(flame);
}

export function buildFireplace(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, factor, rawPut, cylinder } = t;
  const s = factor.s;
  const m = (metres: number): number => metres * s;
  const cx = x + width / 2;
  const frontY = y;
  const bodyFront = frontY + m(.18);
  const bodyTop = 1.30;
  const glassWidth = m(.72);

  // Stone hearth pad of the prefabricated unit.
  rawPut(x, y, width, depth, 0, .05, HAUS_THEME.neutrals.stone, hearthMaterial);

  // Factory-built steel casing and front fascia.
  rawPut(cx - m(.5), bodyFront, m(1), m(.38), .05, bodyTop, HAUS_THEME.neutrals.dark, prefabBodyMaterial);
  rawPut(cx - m(.48), bodyFront - m(.015), m(.96), m(.015), .06, 1.29, HAUS_THEME.neutrals.black, prefabPanelMaterial);
  rawPut(cx - m(.51), bodyFront - m(.01), m(1.02), m(.40), 1.29, 1.315, HAUS_THEME.neutrals.dark, prefabTrimMaterial);

  // Louvered combustion-air vents above and below the glass door.
  rawPut(cx - m(.34), bodyFront - m(.026), m(.68), m(.012), .085, .20, HAUS_THEME.neutrals.black, fireboxMaterial);
  rawPut(cx - m(.32), bodyFront - m(.026), m(.64), m(.012), 1.10, 1.21, HAUS_THEME.neutrals.black, fireboxMaterial);
  [.097, .134, .171].forEach(bottom => {
    rawPut(cx - m(.33), bodyFront - m(.034), m(.66), m(.012), bottom, bottom + .016, HAUS_THEME.neutrals.dark, prefabTrimMaterial);
  });
  [1.115, 1.150, 1.185].forEach(bottom => {
    rawPut(cx - m(.31), bodyFront - m(.034), m(.62), m(.012), bottom, bottom + .016, HAUS_THEME.neutrals.dark, prefabTrimMaterial);
  });

  // Firebox chamber, raised grate, embers and log set behind the glass.
  rawPut(cx - m(.40), bodyFront - m(.012), m(.80), m(.012), .24, 1.06, HAUS_THEME.neutrals.black, fireboxMaterial);
  rawPut(cx - m(.37), bodyFront - m(.075), m(.74), m(.063), .225, .245, HAUS_THEME.neutrals.dark, prefabBodyMaterial);
  rawPut(cx - m(.29), bodyFront - m(.065), m(.58), m(.04), .245, .272, null, emberMaterial);
  rawPut(cx - m(.27), bodyFront - m(.042), m(.54), m(.032), .255, .32, HAUS_THEME.oak.dark, oakLogMaterial);
  rawPut(cx - m(.22), bodyFront - m(.053), m(.44), m(.03), .30, .36, HAUS_THEME.oak.dark, oakLogMaterial);
  rawPut(cx - m(.14), bodyFront - m(.072), m(.28), m(.034), .252, .315, HAUS_THEME.oak.dark, oakLogMaterial);

  [
    [-.28, .20, .045, .29],
    [-.12, .27, .05, .30],
    [.03, .31, .052, .305],
    [.18, .23, .047, .30],
    [.31, .16, .04, .29],
  ].forEach(([offset, flameHeight, radius, bottom]) => {
    addFlame(t, cx + glassWidth * offset, bodyFront - m(.045), bottom, flameHeight, radius, flameOuterMaterial);
  });
  [
    [-.18, .18, .026, .30],
    [-.02, .23, .03, .31],
    [.15, .16, .026, .30],
  ].forEach(([offset, flameHeight, radius, bottom]) => {
    addFlame(t, cx + glassWidth * offset, bodyFront - m(.040), bottom, flameHeight, radius, flameInnerMaterial);
  });

  // Smoked glass pane and brushed steel door frame.
  rawPut(cx - m(.36), bodyFront - m(.10), glassWidth, m(.008), .28, 1.02, null, prefabGlassMaterial);
  const frameY = bodyFront - m(.108);
  const frameDepth = m(.016);
  rawPut(cx - m(.41), frameY, m(.05), frameDepth, .22, 1.08, HAUS_THEME.neutrals.metal, prefabTrimMaterial);
  rawPut(cx + m(.36), frameY, m(.05), frameDepth, .22, 1.08, HAUS_THEME.neutrals.metal, prefabTrimMaterial);
  rawPut(cx - m(.41), frameY, m(.82), frameDepth, .22, .28, HAUS_THEME.neutrals.metal, prefabTrimMaterial);
  rawPut(cx - m(.41), frameY, m(.82), frameDepth, 1.02, 1.08, HAUS_THEME.neutrals.metal, prefabTrimMaterial);
  rawPut(cx + m(.371), frameY - m(.018), m(.018), m(.018), .58, .78, HAUS_THEME.neutrals.metal, prefabTrimMaterial);

  // Rear flue pipe rising from the unit to the chimney shaft above the ceiling.
  cylinder(cx, m(.41), 0, 0, 1.29, 1.37, .12, .12, HAUS_THEME.neutrals.dark, prefabBodyMaterial);
  cylinder(cx, m(.41), 0, 0, 1.35, height, .085, .085, HAUS_THEME.neutrals.dark, prefabPipeMaterial);
  cylinder(cx, m(.41), 0, 0, 1.78, 1.83, .098, .098, HAUS_THEME.neutrals.dark, prefabTrimMaterial);
  cylinder(cx, m(.41), 0, 0, height - .035, height, .16, .16, HAUS_THEME.neutrals.dark, prefabBodyMaterial);

  const [lightX, lightZ] = t.toLocal(cx, bodyFront - m(.26));
  const fireLight = new THREE.PointLight(new THREE.Color('#ff9f5a'), 1.25, 6.5, 2);
  fireLight.position.set(lightX, .62, lightZ);
  fireLight.castShadow = false;
  t.group.add(fireLight);
}
