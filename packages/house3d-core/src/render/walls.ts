import * as THREE from 'three';
import { outerWallMaterial, wallMaterial } from '../materials';
import { box, fmt, getOutlines, wallPrismGeometry } from './primitives';
import { batchFurnitureGroup } from './batching';
import { addWallSegmentAO } from './ao';
import { upperRoofHeight } from './roof';
import { config } from '../runtime';
import type { WallRow } from '../types';
// Wall rendering: segments walls around openings, applies roof-height caps.
export function exteriorWallSurfaces(spec: WallRow, baseMaterial: THREE.Material = wallMaterial): THREE.Material[] {
  const bounds = getOutlines(spec.upper ? 'upper' : 'ground');
  const horizontal = spec.width > spec.depth;
  const exteriorFace = horizontal
    ? (spec.y + spec.depth / 2 < (bounds[1] + bounds[3]) / 2 ? 5 : 4)
    : (spec.x + spec.width / 2 < (bounds[0] + bounds[2]) / 2 ? 1 : 0);
  const surfaces = Array(6).fill(baseMaterial);
  surfaces[exteriorFace] = outerWallMaterial;
  surfaces[2] = outerWallMaterial;
  surfaces[3] = outerWallMaterial;
  if (horizontal) {
    surfaces[0] = outerWallMaterial;
    surfaces[1] = outerWallMaterial;
  } else {
    surfaces[4] = outerWallMaterial;
    surfaces[5] = outerWallMaterial;
  }
  return surfaces;
}

export function renderOuterFacades(
  group: THREE.Group,
  specs: WallRow[],
  floor: 'ground' | 'upper',
  slabThickness = 0,
): void {
  const bounds = getOutlines(floor);
  const bottom = floor === 'upper' ? -slabThickness : 0;
  const tile = 1.3;
  specs.filter(spec => spec.outer).forEach(spec => {
    const horizontal = spec.width > spec.depth;
    const uStart = horizontal ? bounds[0] : bounds[1];
    const uEnd = horizontal ? bounds[2] : bounds[3];
    const face = horizontal
      ? (spec.y + spec.depth / 2 < (bounds[1] + bounds[3]) / 2 ? spec.y : spec.y + spec.depth)
      : (spec.x + spec.width / 2 < (bounds[0] + bounds[2]) / 2 ? spec.x : spec.x + spec.width);
    const sign = horizontal
      ? (spec.y + spec.depth / 2 < (bounds[1] + bounds[3]) / 2 ? -1 : 1)
      : (spec.x + spec.width / 2 < (bounds[0] + bounds[2]) / 2 ? -1 : 1);
    const topAt = (u: number): number => floor === 'upper'
      ? upperRoofHeight(horizontal ? u : spec.x + spec.width / 2)
      : (spec.height || 2.5);
    const openings = (spec.openings || []).filter(opening =>
      opening.start + opening.width > uStart + .001 &&
      opening.start < uEnd - .001 &&
      opening.top > bottom + .001
    );
    const notches = openings
      .filter(opening => opening.bottom <= bottom + .001)
      .sort((a, b) => a.start - b.start);
    const holes = openings.filter(opening => opening.bottom > bottom + .001);

    const contour: THREE.Vector2[] = [new THREE.Vector2(uStart, bottom)];
    notches.forEach(opening => {
      const start = Math.max(uStart, opening.start);
      const end = Math.min(uEnd, opening.start + opening.width);
      const top = Math.min(opening.top, topAt((start + end) / 2));
      contour.push(
        new THREE.Vector2(start, bottom),
        new THREE.Vector2(start, top),
        new THREE.Vector2(end, top),
        new THREE.Vector2(end, bottom),
      );
    });
    contour.push(
      new THREE.Vector2(uEnd, bottom),
      new THREE.Vector2(uEnd, topAt(uEnd)),
    );
    if (horizontal && floor === 'upper') {
      const ridge = config.roof.width / 2;
      if (ridge > uStart + .001 && ridge < uEnd - .001) {
        contour.push(new THREE.Vector2(ridge, topAt(ridge)));
      }
    }
    contour.push(new THREE.Vector2(uStart, topAt(uStart)));

    const shape = new THREE.Shape(contour);
    holes.forEach(opening => {
      const start = Math.max(uStart, opening.start);
      const end = Math.min(uEnd, opening.start + opening.width);
      const top = Math.min(opening.top, topAt((start + end) / 2));
      shape.holes.push(new THREE.Path([
        new THREE.Vector2(start, top),
        new THREE.Vector2(end, top),
        new THREE.Vector2(end, opening.bottom),
        new THREE.Vector2(start, opening.bottom),
      ]));
    });

    let geometry = new THREE.ShapeGeometry(shape);
    if (geometry.index) geometry = geometry.toNonIndexed();
    const positions = geometry.attributes.position;
    const uvs = geometry.attributes.uv;
    const offset = face + sign * .002;
    for (let index = 0; index < positions.count; index++) {
      const u = positions.getX(index);
      const v = positions.getY(index);
      if (horizontal) positions.setXYZ(index, u, v, offset);
      else positions.setXYZ(index, offset, v, u);
      uvs.setXY(index, u / tile, v / tile);
    }
    const flip = (horizontal && sign < 0) || (!horizontal && sign > 0);
    if (flip) {
      for (let index = 0; index < positions.count; index += 3) {
        const p1 = index + 1;
        const p2 = index + 2;
        const x1 = positions.getX(p1), y1 = positions.getY(p1), z1 = positions.getZ(p1);
        const x2 = positions.getX(p2), y2 = positions.getY(p2), z2 = positions.getZ(p2);
        positions.setXYZ(p1, x2, y2, z2);
        positions.setXYZ(p2, x1, y1, z1);
        const u1 = uvs.getX(p1), v1 = uvs.getY(p1);
        const u2 = uvs.getX(p2), v2 = uvs.getY(p2);
        uvs.setXY(p1, u2, v2);
        uvs.setXY(p2, u1, v1);
      }
    }
    positions.needsUpdate = true;
    uvs.needsUpdate = true;
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, outerWallMaterial);
    mesh.name = `outerFacade:${spec.name || floor}`;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    group.add(mesh);
  });
}

export function renderWall(group: THREE.Group, spec: WallRow, tag = '', serial = 0): void {
  const { x, y, width, depth } = spec;
  const horizontal = width > depth;
  const wallGroup = new THREE.Group();
  group.add(wallGroup);
  const base = spec.name || (spec.outer ? 'Außenwand' : 'Innenwand');
  const wallName = spec.name ? base : `${base} ${tag} ${serial + 1}`;
  wallGroup.userData.info = `${wallName}: ${fmt(horizontal ? width : depth)} × ${fmt(horizontal ? depth : width)} m`;
  const start = horizontal ? x : y;
  const end = start + (horizontal ? width : depth);
  const openings = spec.openings || [];
  const surfaces = spec.outer ? exteriorWallSurfaces(spec) : wallMaterial;
  const bounds = getOutlines(spec.upper ? 'upper' : 'ground');
  const exterior = spec.outer
    ? horizontal
      ? {
        axis: 'x' as const,
        face: y + depth / 2 < (bounds[1] + bounds[3]) / 2 ? y : y + depth,
        sign: y + depth / 2 < (bounds[1] + bounds[3]) / 2 ? -1 : 1,
      }
      : {
        axis: 'z' as const,
        face: x + width / 2 < (bounds[0] + bounds[2]) / 2 ? x : x + width,
        sign: x + width / 2 < (bounds[0] + bounds[2]) / 2 ? -1 : 1,
      }
    : null;
  let points = [start, end];
  openings.forEach(opening => points.push(opening.start, opening.start + opening.width));
  points = [...new Set(points)].sort((a, b) => a - b);

  const wallHeightAt = (position: number): number => {
    if (!spec.upper) return spec.height || 2.5;
    const xm = horizontal ? position : x + width / 2;
    return spec.outer ? upperRoofHeight(xm) : Math.min(2.5, upperRoofHeight(xm));
  };

  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    const center = (from + to) / 2;
    const opening = openings.find(item => center > item.start && center < item.start + item.width);
    const segment = (bottom: number, top0: number, top1 = top0): THREE.Mesh | undefined => {
      if (Math.max(top0, top1) - bottom < .001) return;
      let mesh: THREE.Mesh;
      if (spec.upper) {
        const geometry = wallPrismGeometry(
          horizontal ? from : x,
          horizontal ? y : from,
          horizontal ? to : x + width,
          horizontal ? y + depth : to,
          bottom,
          top0,
          top1,
          spec.outer ? 1.3 : undefined,
        );
        mesh = new THREE.Mesh(geometry, surfaces);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        wallGroup.add(mesh);
      } else {
        const top = Math.min(top0, top1);
        mesh = (horizontal
          ? box(wallGroup, from, y, to, y + depth, bottom, top, surfaces, spec.outer ? 1.3 : undefined)
          : box(wallGroup, x, from, x + width, to, bottom, top, surfaces, spec.outer ? 1.3 : undefined)
        ) as THREE.Mesh;
      }
      if (mesh && exterior) {
        const maxTop = Math.max(top0, top1);
        addWallSegmentAO(wallGroup, {
          ...exterior,
          start: from,
          end: to,
          bottom,
          top: maxTop,
          wallHeight: Math.max(wallHeightAt(from), wallHeightAt(to)),
          includeTop: false,
          includeBottom: false,
        });
      }
      return mesh;
    };
    if (spec.upper) {
      if (opening) {
        const lowTop = Math.min(wallHeightAt(from), wallHeightAt(to));
        segment(0, Math.min(opening.bottom, lowTop));
        segment(opening.top, wallHeightAt(from), wallHeightAt(to));
      } else {
        segment(0, wallHeightAt(from), wallHeightAt(to));
      }
    } else {
      const height = wallHeightAt(center);
      if (opening) {
        segment(0, Math.min(opening.bottom, height));
        segment(opening.top, height);
      } else {
        segment(0, height);
      }
    }
  }
  batchFurnitureGroup(wallGroup);
}
