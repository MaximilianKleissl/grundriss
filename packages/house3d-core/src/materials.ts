import * as THREE from 'three';
import { HAUS_THEME } from './theme';
import { config } from './runtime';

export const material = (color: string, roughness = .78, metalness = 0): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color: new THREE.Color(color).convertSRGBToLinear(), roughness, metalness });

export const edgeMaterial = new THREE.LineBasicMaterial({
  color: new THREE.Color(HAUS_THEME.neutrals.black),
  transparent: true,
  opacity: .22,
});

export const tint = (c: string, a: number): string =>
  '#' + new THREE.Color(c).lerp(new THREE.Color(HAUS_THEME.walls.interior), a).getHexString();

export const texCache: Record<string, THREE.CanvasTexture> = {};

export function floorMaterial(color: string, w: number, d: number): THREE.MeshStandardMaterial {
  const oakVinyl = color === HAUS_THEME.oak.floor;
  if (!texCache[color]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d')!;
    if (oakVinyl) {
      g.fillStyle = color; g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(70,45,20,.28)';
      for (let r = 0; r <= 6; r++) g.fillRect(0, Math.min(254, r * 256 / 6), 256, 2);
      g.fillStyle = 'rgba(255,255,255,.12)';
      for (let r = 0; r <= 6; r++) g.fillRect(0, Math.min(254, r * 256 / 6 + 2), 256, 2);
      g.fillStyle = 'rgba(70,45,20,.22)';
      for (let r = 0; r < 6; r++) {
        const offset = (r % 2 ? 128 : 0);
        g.fillRect(offset, r * 256 / 6, 2, 256 / 6);
        g.fillRect((offset + 128) % 256, r * 256 / 6, 2, 256 / 6);
      }
    } else {
      g.fillStyle = color; g.fillRect(0, 0, 256, 256); g.fillStyle = HAUS_THEME.neutrals.metal;
      g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 256); g.fillRect(0, 126, 256, 3); g.fillRect(126, 0, 3, 256);
    }
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    texCache[color] = t;
  }
  const t = texCache[color].clone(); t.needsUpdate = true; t.repeat.set(w / 1.2, d / 1.2);
  return new THREE.MeshStandardMaterial({ map: t, roughness: oakVinyl ? .55 : .35 });
}

export const wallMaterial = material(HAUS_THEME.walls.interior, .92);
export const outerWallMaterial = material(HAUS_THEME.walls.exterior, .9);
export const windowGlassMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(HAUS_THEME.scene.glass).convertSRGBToLinear(),
  transparent: true,
  opacity: .32,
  depthWrite: false,
  side: THREE.DoubleSide,
});
export const windowFrameMaterial = material(HAUS_THEME.neutrals.black, .62, .08);
export const roofMaterial = material(config.roof.material);
export const doorLeafMaterial = material(HAUS_THEME.neutrals.white, .72);
export const doorWoodMaterial = material(HAUS_THEME.oak.surface, .64, .02);
export const doorWoodTrimMaterial = material(HAUS_THEME.oak.dark, .7, .02);
export const doorPanelMaterial = material(HAUS_THEME.neutrals.linen, .8);
export const doorHandleMaterial = material(HAUS_THEME.oak.surface, .38, .55);
export const doorTrackMaterial = material(HAUS_THEME.neutrals.metal, .55, .25);
