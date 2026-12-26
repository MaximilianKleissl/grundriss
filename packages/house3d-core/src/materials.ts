import * as THREE from 'three';
import { HAUS_THEME } from './theme';
import { config } from './runtime';
import { surfaceTexture, type SurfaceTextureKind } from './textures';

export interface SurfaceMaterialOptions {
  repeat?: [number, number];
  rotation?: number;
  bumpScale?: number;
  envMapIntensity?: number;
  side?: THREE.Side;
}

export function surfaceMaterial(
  kind: SurfaceTextureKind,
  color: string,
  roughness = .9,
  metalness = 0,
  options: SurfaceMaterialOptions = {},
): THREE.MeshStandardMaterial {
  const map = surfaceTexture(kind).clone();
  const [repeatX, repeatY] = options.repeat ?? [1, 1];
  map.repeat.set(repeatX, repeatY);
  map.center.set(.5, .5);
  map.rotation = options.rotation ?? 0;
  map.needsUpdate = true;
  const bumpScale = options.bumpScale;
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).convertSRGBToLinear(),
    roughness,
    metalness,
    map,
    bumpMap: bumpScale ? map : null,
    bumpScale: bumpScale ?? 1,
    side: options.side ?? THREE.FrontSide,
    envMapIntensity: options.envMapIntensity ??
      THREE.MathUtils.lerp(.18, 1.15, THREE.MathUtils.clamp(metalness, 0, 1)),
  });
}

export function material(color: string, roughness = .78, metalness = 0): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).convertSRGBToLinear(),
    roughness,
    metalness,
    envMapIntensity: THREE.MathUtils.lerp(.18, 1.15, THREE.MathUtils.clamp(metalness, 0, 1)),
  });
}

export function metalMaterial(color: string, roughness = .32, metalness = .82): THREE.MeshStandardMaterial {
  const metal = material(color, roughness, metalness);
  metal.envMapIntensity = 1.35;
  return metal;
}

export const edgeMaterial = new THREE.LineBasicMaterial({
  color: new THREE.Color(HAUS_THEME.neutrals.black),
  transparent: true,
  opacity: .22,
});

export const tint = (c: string, a: number): string =>
  '#' + new THREE.Color(c).lerp(new THREE.Color(HAUS_THEME.walls.interior), a).getHexString();

export function floorMaterial(color: string, w: number, d: number): THREE.MeshStandardMaterial {
  const oakVinyl = color === HAUS_THEME.oak.floor;
  return surfaceMaterial(oakVinyl ? 'planks' : 'tiles', color, oakVinyl ? .55 : .35, 0, {
    repeat: [w / 1.2, d / 1.2],
    bumpScale: oakVinyl ? .004 : .003,
    envMapIntensity: .3,
  });
}

export const wallMaterial = material(HAUS_THEME.walls.interior, .92);
export const outerWallMaterial = surfaceMaterial('plaster', HAUS_THEME.walls.exterior, .9, 0, { bumpScale: .004 });
export const windowGlassMaterial = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color(HAUS_THEME.scene.glass).convertSRGBToLinear(),
  roughness: .06,
  metalness: 0,
  transparent: true,
  opacity: .28,
  depthWrite: false,
  side: THREE.DoubleSide,
  clearcoat: 1,
  clearcoatRoughness: .04,
  reflectivity: .68,
  envMapIntensity: 1.4,
});
export const windowFrameMaterial = metalMaterial(HAUS_THEME.neutrals.black, .46, .58);
export const roofMaterial = surfaceMaterial('roofTiles', config.roof.material, .82, 0, {
  repeat: [2.4, 5],
  bumpScale: .016,
});
export const doorLeafMaterial = material(HAUS_THEME.neutrals.white, .72);
export const doorWoodMaterial = surfaceMaterial('wood', HAUS_THEME.oak.surface, .64, .02, {
  repeat: [1.2, 2.2],
  bumpScale: .006,
});
export const doorWoodTrimMaterial = surfaceMaterial('wood', HAUS_THEME.oak.dark, .7, .02, {
  repeat: [1.2, 2.2],
  bumpScale: .006,
});
export const doorPanelMaterial = material(HAUS_THEME.neutrals.linen, .8);
export const doorHandleMaterial = metalMaterial(HAUS_THEME.oak.surface, .28, .88);
export const doorTrackMaterial = metalMaterial(HAUS_THEME.neutrals.metal, .34, .82);
