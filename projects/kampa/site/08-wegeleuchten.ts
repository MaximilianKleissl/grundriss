import * as THREE from 'three';
import { plotWidthAt, surfaceMaterial } from './01-grundstueck';
import { HAUS_THEME } from '../config/theme';
import { gardenConfig, gardenGroup } from './06-garten-pflanzen';
import { plot } from '../config/runtime';
import { terrainAt, terrainSlope } from '@house3d/core/scene';
export const pathLightBodyMaterial = surfaceMaterial('metal', HAUS_THEME.neutrals.dark, .42, .3, { repeat: [2, 2], bumpScale: .0015 });
export const pathLightLensMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.garden.pathLight).convertSRGBToLinear(),
  emissive: new THREE.Color(HAUS_THEME.scene.warmLight).convertSRGBToLinear(),
  emissiveIntensity: .38,
  roughness: .38,
  envMapIntensity: .15,
});
gardenConfig.pathLights.forEach(z => {
  const light = new THREE.Group();
  light.name = 'gardenPathLight';
  const x = plotWidthAt(z) / 2 - plot.walkwayWidth - .3;
  light.position.set(
    x,
    terrainAt(x, z) + .02,
    z
  );
  light.rotation.x = -Math.atan(terrainSlope(x, z));
  gardenGroup.add(light);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(.1, .12, .07, 12),
    pathLightBodyMaterial
  );
  base.position.y = .035;
  light.add(base);
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(.035, .05, .53, 10),
    pathLightBodyMaterial
  );
  post.position.y = .33;
  light.add(post);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(.055, .07, .09, 12),
    pathLightLensMaterial
  );
  lens.position.y = .64;
  light.add(lens);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(.075, .07, .035, 12),
    pathLightBodyMaterial
  );
  cap.position.y = .702;
  light.add(cap);
});
