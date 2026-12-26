import { HAUS_THEME } from '../theme';
import type { FurnitureRow, FurnitureTools } from './tools';
export function buildIsland(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put } = t;
  const countertopWidth = width + (row.countertopOverhang || 0);
  put(x + 5, y + 5, width - 10, depth - 10, .05, height - .08, HAUS_THEME.neutrals.linen);
  put(x, y, countertopWidth, depth + 40, height - .08, height, HAUS_THEME.neutrals.white);
  const moduleWidths = row.moduleWidths || Array(3).fill(width / 3);
  let moduleX = x;
  moduleWidths.forEach((moduleWidth: number) => {
    put(moduleX + 3, y + depth - 9, moduleWidth - 6, 4, .45, .68, HAUS_THEME.neutrals.linen);
    put(moduleX + moduleWidth / 2 - 5, y + depth - 4, 10, 3, .56, .59, HAUS_THEME.neutrals.metal);
    moduleX += moduleWidth;
  });
}

export function buildCountertop(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put } = t;
  put(x, y, width, depth, height - .045, height, HAUS_THEME.neutrals.white);
}

export function buildSink(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put } = t;
  put(x, y, width, depth, height - .025, height, HAUS_THEME.neutrals.metal);
  put(x + 5, y + 5, width - 10, depth - 10, height - .02, height + .003, HAUS_THEME.neutrals.metal);
  put(x + 9, y + 9, width - 18, depth - 18, height + .004, height + .009, HAUS_THEME.neutrals.tile);
}

export function buildFaucet(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, cylinder, put, base } = t;
  cylinder(x + width * .35, y, width * .3, depth * .3, base, height, .018, .018, HAUS_THEME.neutrals.metal);
  put(x + width * .2, y + depth * .25, width * .65, depth * .25, height - .06, height - .035, HAUS_THEME.neutrals.metal);
}

export function buildAppliance(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, base } = t;
  put(x, y, width, depth, base, height, color);
  put(x + 4, y + depth - 4, width - 8, 3, base + .12, Math.min(height - .08, base + .25), HAUS_THEME.neutrals.dark);
  put(x + width * .28, y + depth - 5, width * .44, 3, base + .32, Math.min(height - .06, base + .39), HAUS_THEME.neutrals.white);
}

export function buildApplianceDetail(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, base } = t;
  put(x, y, width, depth, base, height, color);
}

export function buildOven(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, rawPut, base } = t;
  put(x, y, width, depth, base, height, color);
  rawPut(x + 5, y + depth - 1, width - 10, 2, base + .08, height - .08, HAUS_THEME.neutrals.black);
  rawPut(x + 9, y + depth, width - 18, 1, base + .16, height - .2, HAUS_THEME.neutrals.dark);
  rawPut(x + 12, y + depth + 1, width * .4, 2, height - .12, height - .08, HAUS_THEME.neutrals.metal);
  rawPut(x + width * .62, y + depth + 1, width * .25, 2, height - .1, height - .06, HAUS_THEME.scene.glass);
}

export function buildMicrowave(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, rawPut, base } = t;
  put(x, y, width, depth, base, height, color);
  rawPut(x + 4, y + depth - 1, width * .67, 2, base + .06, height - .06, HAUS_THEME.neutrals.black);
  rawPut(x + 8, y + depth, width * .55, 1, base + .11, height - .11, HAUS_THEME.neutrals.dark);
  rawPut(x + width * .74, y + depth - 1, width * .19, 2, base + .05, height - .05, HAUS_THEME.neutrals.dark);
  rawPut(x + width * .76, y + depth + 1, width * .15, 2, height - .12, height - .08, HAUS_THEME.scene.glass);
  rawPut(x + width * .78, y + depth + 1, width * .1, 2, base + .13, base + .17, HAUS_THEME.neutrals.white);
}

export function buildCuttingBoard(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  put(x, y, width, depth, height - .025, height, color);
  put(x + width * .72, y + depth * .25, width * .07, depth * .48, height + .005, height + .009, HAUS_THEME.neutrals.white);
}

export function buildHob(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put, cylinder } = t;
  put(x, y, width, depth, height, height + .012, HAUS_THEME.neutrals.black);
  [[.3, .3], [.7, .3], [.3, .7], [.7, .7]].forEach(([fx, fy]) => cylinder(x + width * fx - 4, y + depth * fy - 4, 8, 8, height + .012, height + .02, .06, .06, HAUS_THEME.neutrals.dark));
}
