import { box } from './primitives';
import { floorMaterial, material } from '../materials';
import { exteriorWallSurfaces } from './walls';
import type { FloorRow, WallRow } from '../types';
import type * as THREE from 'three';
// Floor slabs and the floor strips under walls.
export function renderFloors(group: THREE.Group, rows: FloorRow[], thickness: number): void {
  rows.forEach(row => box(group, row.x, row.y, row.x + row.width, row.y + row.depth,
    -thickness, 0, floorMaterial(row.color, row.width, row.depth)
  ));
}

export function closestFloorColor(floors: FloorRow[], x: number, y: number): string {
  let closestColor = floors[0].color;
  let closestDistance = Infinity;
  floors.forEach(floor => {
    const dx = Math.max(floor.x - x, 0, x - (floor.x + floor.width));
    const dy = Math.max(floor.y - y, 0, y - (floor.y + floor.depth));
    const distance = dx * dx + dy * dy;
    if (distance < closestDistance) {
      closestDistance = distance;
      closestColor = floor.color;
    }
  });
  return closestColor;
}

export function renderWallFloors(group: THREE.Group, walls: WallRow[], floors: FloorRow[], thickness: number): void {
  const slabMaterial = (color: string) => {
    const base = material(color);
    return (wall: WallRow) => wall.outer ? exteriorWallSurfaces(wall, base) : base;
  };
  walls.forEach(wall => {
    if (wall.width > wall.depth) {
      const middleY = wall.y + wall.depth / 2;
      const colorBefore = closestFloorColor(floors, wall.x + wall.width / 2, wall.y - 0.01);
      const colorAfter = closestFloorColor(floors, wall.x + wall.width / 2, wall.y + wall.depth + 0.01);
      box(group, wall.x, wall.y, wall.x + wall.width, middleY, -thickness, 0, slabMaterial(colorBefore)(wall), wall.outer ? 1.3 : undefined);
      box(group, wall.x, middleY, wall.x + wall.width, wall.y + wall.depth, -thickness, 0, slabMaterial(colorAfter)(wall), wall.outer ? 1.3 : undefined);
    } else {
      const middleX = wall.x + wall.width / 2;
      const colorBefore = closestFloorColor(floors, wall.x - 0.01, wall.y + wall.depth / 2);
      const colorAfter = closestFloorColor(floors, wall.x + wall.width + 0.01, wall.y + wall.depth / 2);
      box(group, wall.x, wall.y, middleX, wall.y + wall.depth, -thickness, 0, slabMaterial(colorBefore)(wall), wall.outer ? 1.3 : undefined);
      box(group, middleX, wall.y, wall.x + wall.width, wall.y + wall.depth, -thickness, 0, slabMaterial(colorAfter)(wall), wall.outer ? 1.3 : undefined);
    }
  });
}
