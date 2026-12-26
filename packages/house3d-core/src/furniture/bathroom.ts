import { HAUS_THEME } from '../theme';
import type { FurnitureRow, FurnitureTools } from './tools';
import { surfaceMaterial, windowGlassMaterial } from '../materials';
const waterMaterial = surfaceMaterial('water', HAUS_THEME.bath.water, .08, 0, {
  repeat: [2, 2],
  bumpScale: .002,
  envMapIntensity: 1.1,
});
export function buildWasher(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, frontCylinder } = t;
  put(x, y, width, depth, 0, height, color);
  put(x + 3, y + depth - 6, width - 6, 4, height - .15, height - .04, HAUS_THEME.neutrals.white);
  put(x + width * .12, y + depth - 7, width * .18, 3, height - .1, height - .065, HAUS_THEME.neutrals.dark);
  frontCylinder(.13, .56, Math.min(width, depth) / t.factor.s * .31, HAUS_THEME.neutrals.dark);
  frontCylinder(.16, .51, Math.min(width, depth) / t.factor.s * .24, HAUS_THEME.neutrals.tile);
}

export function buildShower(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, put, planBox } = t;
  const entryWest = row.entry === 'west';
  put(x, y, width, depth, 0, .06, HAUS_THEME.bath.water, waterMaterial);
  put(entryWest ? x + width * .38 - 6 : x + width * .62, y + depth * .3, 6, 6, .06, .075, HAUS_THEME.neutrals.metal);
  planBox(x + width - 2, y + 4, x + width, y + depth, .06, 2, windowGlassMaterial);
  if (entryWest) {
    planBox(x + width * .38, y + depth - 2, x + width - 4, y + depth, .06, 2, windowGlassMaterial);
  } else {
    planBox(x + 4, y + depth - 2, x + width * .62, y + depth, .06, 2, windowGlassMaterial);
  }
  put(x + 8, y + 3, 4, 4, 1, 2.05, HAUS_THEME.neutrals.metal);
  put(x + 4, y + 3, 14, 6, 1.95, 2.02, HAUS_THEME.neutrals.metal);
}

export function buildBathtub(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  const rim = 8;
  put(x + rim, y + rim, width - rim * 2, depth - rim * 2, .06, .22, HAUS_THEME.neutrals.white);
  put(x + rim, y + rim, width - rim * 2, depth - rim * 2, .22, .24, HAUS_THEME.bath.water, waterMaterial);
  put(x, y, rim, depth, .06, height - .04, color);
  put(x + width - rim, y, rim, depth, .06, height - .04, color);
  put(x + rim, y, width - rim * 2, rim, .06, height - .04, color);
  put(x + rim, y + depth - rim, width - rim * 2, rim, .06, height - .04, color);
  put(x, y, width, rim, height - .06, height, HAUS_THEME.neutrals.white);
  put(x, y + depth - rim, width, rim, height - .06, height, HAUS_THEME.neutrals.white);
  put(x, y + rim, rim, depth - rim * 2, height - .06, height, HAUS_THEME.neutrals.white);
  put(x + width - rim, y + rim, rim, depth - rim * 2, height - .06, height, HAUS_THEME.neutrals.white);
}

export function buildToilet(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, put, cylinder, factor } = t;
  const cx = x + width * .5;
  const cy = y + depth * .6;
  put(cx - width * .32, y + depth * .04, width * .64, depth * .26, .04, .85, HAUS_THEME.neutrals.white);
  cylinder(cx - width * .32, cy - depth * .2, width * .64, depth * .48, .34, .47, width / factor.s * .24, width / factor.s * .3, HAUS_THEME.neutrals.white);
  cylinder(cx - width * .34, cy - depth * .2, width * .68, depth * .5, .47, .51, width / factor.s * .31, width / factor.s * .31, HAUS_THEME.neutrals.white);
}

export function buildVanity(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put } = t;
  put(x, y, width, depth, 0, height - .08, HAUS_THEME.oak.surface);
  put(x - 3, y - 3, width + 6, depth + 6, height - .08, height, HAUS_THEME.neutrals.white);
  put(x, y + depth - 5, width, 3, .16, height - .16, HAUS_THEME.neutrals.metal);
  const basinW = width * .55;
  const basinD = depth * .42;
  put(x + (width - basinW) / 2, y + (depth - basinD) / 2, basinW, basinD, height, height + .025, HAUS_THEME.neutrals.tile);
}
