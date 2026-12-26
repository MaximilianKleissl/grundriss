import * as THREE from 'three';
import { F } from '../scene';
import { material } from '../materials';
import { HAUS_THEME } from '../theme';
import { config } from '../runtime';
import type { FloorName } from '../types';
import type { Material, MeshStandardMaterial } from 'three';
// Interior ceiling and pendant lights with warm point-light sources.
export const interiorLampCordMaterial = material(HAUS_THEME.neutrals.dark, .55, .3);
export const interiorLampGlowMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
  emissive: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
  emissiveIntensity: .95,
  roughness: .4,
  envMapIntensity: .15,
});
export const interiorLampShadeMaterials = new Map<string, MeshStandardMaterial>();
export function interiorLampShadeMaterial(color: string): MeshStandardMaterial {
  if (!interiorLampShadeMaterials.has(color)) {
    interiorLampShadeMaterials.set(color, new THREE.MeshStandardMaterial({
      color: new THREE.Color(color).convertSRGBToLinear(),
      emissive: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
      emissiveIntensity: .22,
      roughness: .86,
      side: THREE.DoubleSide,
      envMapIntensity: .18,
    }));
  }
  return interiorLampShadeMaterials.get(color)!;
}

export function interiorCeilingHeight(floorName: FloorName): number {
  if (floorName === 'ground') return F.upper.y - .22;
  return config.ceiling.height;
}

export function addLampCylinder(group: THREE.Group, radiusTop: number, radiusBottom: number, height: number, y: number, meshMaterial: Material, openEnded = false): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 24, 1, openEnded),
    meshMaterial
  );
  mesh.position.y = y;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  group.add(mesh);
  return mesh;
}

export function renderInteriorLights(parentGroup: THREE.Group, floorName: FloorName): void {
  const lamps = config.interiorLights?.[floorName] || [];
  lamps.forEach((lamp, index) => {
    const group = new THREE.Group();
    group.name = `interiorLamp${index + 1}`;
    group.userData.interiorLamp = true;
    const x = lamp.x;
    const z = lamp.y;
    const ceilY = interiorCeilingHeight(floorName);
    const style = lamp.style || 'pendant';
    const radius = lamp.radius || (style === 'flush' ? .15 : .18);
    const shadeMaterial = interiorLampShadeMaterial(lamp.color || HAUS_THEME.neutrals.linen);
    let lightY;

    if (style === 'flush') {
      addLampCylinder(group, radius, radius, .045, ceilY - .0225, interiorLampCordMaterial);
      addLampCylinder(group, radius * .86, radius * .76, .075, ceilY - .082, interiorLampGlowMaterial);
      lightY = ceilY - .13;
    } else {
      const shadeHeight = .17;
      const shadeBottom = Math.min(lamp.bottom || 2.15, ceilY - .26);
      const shadeTop = shadeBottom + shadeHeight;
      addLampCylinder(group, radius * .78, radius, shadeHeight, shadeBottom + shadeHeight / 2, shadeMaterial, true);
      addLampCylinder(group, radius * .74, radius * .74, .022, shadeBottom + .018, interiorLampGlowMaterial);
      addLampCylinder(group, .055, .055, .025, ceilY - .0125, interiorLampCordMaterial);
      const cordHeight = ceilY - shadeTop;
      if (cordHeight > .015) {
        addLampCylinder(group, .011, .011, cordHeight, shadeTop + cordHeight / 2, interiorLampCordMaterial);
      }
      lightY = shadeBottom - .04;
    }

    const light = new THREE.PointLight(
      HAUS_THEME.scene.warmLight,
      lamp.intensity ?? (style === 'flush' ? .5 : .65),
      lamp.distance ?? (style === 'flush' ? 5 : 6),
      2
    );
    light.position.set(0, lightY, 0);
    group.add(light);
    group.position.set(x, 0, z);
    parentGroup.add(group);
  });
}
