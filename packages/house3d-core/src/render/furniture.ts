import * as THREE from 'three';
import { createFurnitureTools, furnitureFootprint } from '../furniture/tools';
import { fmt } from './primitives';
import type { FurnitureRow } from '../types';
import { buildBox, furnitureBuilders } from '../furniture/index';
import { batchFurnitureGroup } from './batching';
// Furniture dispatcher: builds each configured row via furnitureBuilders.
export function renderFurniture(parentGroup: THREE.Group, factor: { s: number; y: number }, rows: FurnitureRow[]): void {
  rows.forEach(row => {
    const group = new THREE.Group();
    group.name = row.name;
    parentGroup.add(group);
    const { height, type = 'box' } = row;
    if (!row.name) {
      throw new Error(`Möbel ohne Namen konfiguriert: type '${type}' bei x=${row.x}, y=${row.y}`);
    }
    const footprint = furnitureFootprint(row);
    group.userData.info = `${row.name}: ${fmt(footprint.width)} × ${fmt(footprint.depth)} m, Höhe ${fmt(height - (row.baseHeight || 0))} m`;
    if (row.variant) {
      group.userData.variantCategory = row.variant.category;
      group.userData.variantId = row.variant.id;
    }
    (furnitureBuilders[type] ?? buildBox)(row, createFurnitureTools(row, group, factor));
    batchFurnitureGroup(group);
  });
}
