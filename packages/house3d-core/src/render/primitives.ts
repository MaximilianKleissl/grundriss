import * as THREE from 'three';
import { config } from '../runtime';
import type { FloorName } from '../types';
// Shared render primitives: plan-space boxes, text sprites, labels, outlines.
export const boxGeometryCache = new Map<string, THREE.BoxGeometry>();
export function boxGeometry(width: number, height: number, depth: number): THREE.BoxGeometry {
  const key = `${width.toFixed(5)}|${height.toFixed(5)}|${depth.toFixed(5)}`;
  let geometry = boxGeometryCache.get(key);
  if (!geometry) {
    geometry = new THREE.BoxGeometry(width, height, depth);
    boxGeometryCache.set(key, geometry);
  }
  return geometry;
}
export function box(group: THREE.Group, x0: number, y0: number, x1: number, y1: number, bottom: number, top: number, meshMaterial: THREE.Material | THREE.Material[]): THREE.Mesh | undefined {
  const width = x1 - x0;
  const depth = y1 - y0;
  const height = top - bottom;
  if (height < .001) return;
  const mesh = new THREE.Mesh(boxGeometry(width, height, depth), meshMaterial);
  mesh.position.set(
    x0 + width / 2,
    bottom + height / 2,
    y0 + depth / 2
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export const fmt = (v: number): string => v.toFixed(2).replace('.', ',');

export function textSprite(text: string, sub: string | null, w: number, h: number, scale: number, color = '#1d2328'): THREE.Sprite {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d')!; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8;
  const lines: Array<[string, string, number]> = sub ? [[text, 'bold 52px system-ui,sans-serif', h * .42], [sub, '36px system-ui,sans-serif', h * .8]] : [[text, 'bold 56px system-ui,sans-serif', h * .66]];
  lines.forEach(([t, f, y]) => { c.font = f; c.strokeStyle = 'rgba(255,255,255,.92)'; c.strokeText(t, w / 2, y); c.fillStyle = color; c.fillText(t, w / 2, y); });
  const map = new THREE.CanvasTexture(canvas); map.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true }));
  s.scale.set(scale, scale * h / w, 1); s.renderOrder = 9; return s;
}
export function makeLabel(text: string, x: number, y: number, sub?: string): THREE.Sprite {
  const s = textSprite(text, sub ?? null, 512, 160, 2.6);
  s.position.set(x , 1.4, y ); s.userData.label = true; s.visible = false; return s;
}

export type Outline = [number, number, number, number];

export function getOutlines(floor: FloorName): Outline {
  const walls = floor === 'ground'
    ? config.walls.ground.filter(wall => wall.outer)
    : config.walls.upperOuter;
  const left = Math.min(...walls.map(wall => wall.x));
  const top = Math.min(...walls.map(wall => wall.y));
  const right = Math.max(...walls.map(wall => wall.x + wall.width));
  const bottom = Math.max(...walls.map(wall => wall.y + wall.depth));
  return [left, top, right, bottom];
}
