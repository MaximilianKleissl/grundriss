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
export function box(
  group: THREE.Group,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  bottom: number,
  top: number,
  meshMaterial: THREE.Material | THREE.Material[],
  uvTile?: number,
): THREE.Mesh | undefined {
  const width = x1 - x0;
  const depth = y1 - y0;
  const height = top - bottom;
  if (height < .001) return;
  let geometry = boxGeometry(width, height, depth);
  const centerX = x0 + width / 2;
  const centerY = bottom + height / 2;
  const centerZ = y0 + depth / 2;
  if (uvTile) {
    geometry = new THREE.BoxGeometry(width, height, depth);
    const positions = geometry.attributes.position;
    const normals = geometry.attributes.normal;
    const uvs = geometry.attributes.uv;
    for (let index = 0; index < positions.count; index++) {
      const px = positions.getX(index) + centerX;
      const py = positions.getY(index) + centerY;
      const pz = positions.getZ(index) + centerZ;
      const nx = normals.getX(index);
      const nz = normals.getZ(index);
      if (Math.abs(nx) > .5) {
        uvs.setXY(index, pz / uvTile, py / uvTile);
      } else if (Math.abs(nz) > .5) {
        uvs.setXY(index, px / uvTile, py / uvTile);
      } else {
        uvs.setXY(index, px / uvTile, pz / uvTile);
      }
    }
    uvs.needsUpdate = true;
  }
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.position.set(centerX, centerY, centerZ);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export const fmt = (v: number): string => v.toFixed(2).replace('.', ',');

export function wallPrismGeometry(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  bottom: number,
  top0: number,
  top1: number,
  uvTile = 1.3,
): THREE.BufferGeometry {
  const A: [number, number, number] = [x0, bottom, y0];
  const B: [number, number, number] = [x1, bottom, y0];
  const C: [number, number, number] = [x1, bottom, y1];
  const D: [number, number, number] = [x0, bottom, y1];
  const E: [number, number, number] = [x0, top0, y0];
  const F: [number, number, number] = [x1, top1, y0];
  const G: [number, number, number] = [x1, top1, y1];
  const H: [number, number, number] = [x0, top0, y1];
  const positions: number[] = [];
  const uvs: number[] = [];
  const addFace = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]): void => {
    [a, b, c, a, c, d].forEach(([px, py, pz]) => {
      positions.push(px, py, pz);
      uvs.push(0, 0);
    });
  };
  addFace(B, F, G, C);
  addFace(A, D, H, E);
  addFace(E, H, G, F);
  addFace(A, B, C, D);
  addFace(D, C, G, H);
  addFace(A, E, F, B);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  for (let face = 0; face < 6; face++) {
    const vertexOffset = face * 6;
    for (let vertex = 0; vertex < 6; vertex++) {
      const positionOffset = (vertexOffset + vertex) * 3;
      const uvOffset = (vertexOffset + vertex) * 2;
      const px = positions[positionOffset];
      const py = positions[positionOffset + 1];
      const pz = positions[positionOffset + 2];
      if (face === 0 || face === 1) {
        uvs[uvOffset] = pz / uvTile;
        uvs[uvOffset + 1] = py / uvTile;
      } else if (face === 2 || face === 3) {
        uvs[uvOffset] = px / uvTile;
        uvs[uvOffset + 1] = pz / uvTile;
      } else {
        uvs[uvOffset] = px / uvTile;
        uvs[uvOffset + 1] = py / uvTile;
      }
    }
    geometry.addGroup(vertexOffset, 6, face);
  }
  return geometry;
}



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
