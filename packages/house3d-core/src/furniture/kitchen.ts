import * as THREE from 'three';
import { HAUS_THEME } from '../theme';
import { brushedMetalMaterial, furnitureMaterial, woodSurfaceMaterial, type FurnitureRow, type FurnitureTools } from './tools';

const stainlessMaterial = brushedMetalMaterial(HAUS_THEME.neutrals.metal, .3, .86);
const darkSteelMaterial = brushedMetalMaterial(HAUS_THEME.neutrals.dark, .38, .5);
const blackGlassMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.neutrals.black).convertSRGBToLinear(),
  roughness: .08,
  metalness: .18,
  envMapIntensity: 1.5,
});
const whiteEnamelMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.neutrals.white).convertSRGBToLinear(),
  roughness: .2,
  metalness: .06,
  envMapIntensity: 1.25,
});
const countertopMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.neutrals.white).convertSRGBToLinear(),
  roughness: .26,
  metalness: .04,
  envMapIntensity: 1,
});
const applianceBodyMaterial = (color: string): THREE.Material => {
  if (color === HAUS_THEME.neutrals.metal) return stainlessMaterial;
  if (color === HAUS_THEME.neutrals.dark) return darkSteelMaterial;
  if (color === HAUS_THEME.neutrals.white) return whiteEnamelMaterial;
  return furnitureMaterial(color, .42, .15);
};

export function buildIsland(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put } = t;
  const countertopWidth = width + (row.countertopOverhang || 0);
  put(x + 5, y + 5, width - 10, depth - 10, .05, height - .08, HAUS_THEME.neutrals.linen);
  put(x, y, countertopWidth, depth + 40, height - .08, height, HAUS_THEME.neutrals.white, countertopMaterial);
  const moduleWidths = row.moduleWidths || Array(3).fill(width / 3);
  let moduleX = x;
  moduleWidths.forEach((moduleWidth: number) => {
    put(moduleX + 3, y + depth - 9, moduleWidth - 6, 4, .45, .68, HAUS_THEME.neutrals.linen);
    put(moduleX + moduleWidth / 2 - 5, y + depth - 4, 10, 3, .56, .59, HAUS_THEME.neutrals.metal, stainlessMaterial);
    moduleX += moduleWidth;
  });
}

export function buildCountertop(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put } = t;
  put(x, y, width, depth, height - .045, height, HAUS_THEME.neutrals.white, countertopMaterial);
}

export function buildSink(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put, cylinder } = t;
  put(x, y, width, depth, height - .025, height, HAUS_THEME.neutrals.metal, stainlessMaterial);
  put(x + 5, y + 5, width - 10, depth - 10, height - .02, height + .003, HAUS_THEME.neutrals.metal, stainlessMaterial);
  put(x + 9, y + 9, width - 18, depth - 18, height + .004, height + .009, HAUS_THEME.neutrals.tile);
  cylinder(x + width / 2, y + depth / 2, 0, 0, height + .009, height + .012, .022, .022, HAUS_THEME.neutrals.dark, darkSteelMaterial);
}

export function buildFaucet(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, cylinder, put, base } = t;
  cylinder(x + width * .35, y, width * .3, depth * .3, base, height, .018, .018, HAUS_THEME.neutrals.metal, stainlessMaterial);
  put(x + width * .2, y + depth * .25, width * .65, depth * .25, height - .06, height - .035, HAUS_THEME.neutrals.metal, stainlessMaterial);
  put(x + width * .79, y + depth * .25, width * .06, depth * .25, height - .11, height - .035, HAUS_THEME.neutrals.metal, stainlessMaterial);
  put(x + width * .5, y + depth * .02, width * .12, 2, height - .03, height, HAUS_THEME.neutrals.metal, stainlessMaterial);
}

export function buildAppliance(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, rawPut, base } = t;
  const bodyMaterial = applianceBodyMaterial(color);
  const bodyHeight = Math.max(.02, height - base);
  put(x, y, width, depth, base, height, color, bodyMaterial);
  rawPut(x + 4, y + depth - 4, width - 8, 3, base + bodyHeight * .42, base + bodyHeight * .68, HAUS_THEME.neutrals.dark, darkSteelMaterial);
  rawPut(x + width * .14, y + depth - 2, width * .72, 6, base, base + Math.min(.032, bodyHeight * .16), HAUS_THEME.neutrals.metal, stainlessMaterial);
  rawPut(x + width * .34, y + depth - 1, width * .32, 4, base + bodyHeight * .62, base + bodyHeight * .84, HAUS_THEME.neutrals.metal, stainlessMaterial);
  rawPut(x + 2, y + 2, width - 4, depth - 4, height, height + .006, HAUS_THEME.neutrals.metal, stainlessMaterial);
  if (row.type === 'coffeeMachine') {
    rawPut(x + width * .4, y + depth, width * .2, 2, base + bodyHeight * .34, base + bodyHeight * .46, HAUS_THEME.neutrals.dark, darkSteelMaterial);
    rawPut(x + width * .18, y + depth, width * .64, 2, base + bodyHeight * .14, base + bodyHeight * .18, HAUS_THEME.neutrals.metal, stainlessMaterial);
  }
}

export function buildApplianceDetail(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, rawPut, base } = t;
  put(x, y, width, depth, base, height, color, applianceBodyMaterial(color));
  rawPut(x + 2, y + depth, width - 4, 1, base + .04, height - .04, HAUS_THEME.neutrals.black, blackGlassMaterial);
  rawPut(x + width * .22, y + depth + 1, width * .56, 1, height - .18, height - .12, HAUS_THEME.neutrals.white, whiteEnamelMaterial);
}

export function buildOven(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, rawPut, base } = t;
  const h = height - base;
  const frontY = y + depth;
  put(x, y, width, depth, base, height, color, applianceBodyMaterial(color));
  rawPut(x + 4, frontY - 1, width - 8, 2, base + h * .08, base + h * .70, HAUS_THEME.neutrals.black, blackGlassMaterial);
  rawPut(x + 4, frontY - 1, width - 8, 1, base + h * .78, height - .03, HAUS_THEME.neutrals.black, blackGlassMaterial);
  rawPut(x + 4, frontY - 1, width - 8, 1, base + h * .04, base + h * .065, HAUS_THEME.neutrals.metal, stainlessMaterial);
  const handleY = base + h * .74;
  rawPut(x + 9, frontY, 3, 3, handleY, handleY + .03, HAUS_THEME.neutrals.metal, stainlessMaterial);
  rawPut(x + width - 12, frontY, 3, 3, handleY, handleY + .03, HAUS_THEME.neutrals.metal, stainlessMaterial);
  rawPut(x + 9, frontY + 2, width - 18, 2, handleY + .012, handleY + .024, HAUS_THEME.neutrals.metal, stainlessMaterial);
  rawPut(x + width * .2, frontY + 1, 12, 1, base + h * .82, base + h * .9, HAUS_THEME.neutrals.metal, stainlessMaterial);
  rawPut(x + width * .62, frontY + 1, width * .24, 1, base + h * .82, base + h * .9, HAUS_THEME.neutrals.white, whiteEnamelMaterial);
}

export function buildMicrowave(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, rawPut, base } = t;
  const frontY = y + depth;
  put(x, y, width, depth, base, height, color, applianceBodyMaterial(color));
  rawPut(x + 4, frontY - 1, width * .64, 2, base + .045, height - .045, HAUS_THEME.neutrals.black, blackGlassMaterial);
  rawPut(x + width * .68, frontY, 3, 3, base + .06, height - .06, HAUS_THEME.neutrals.metal, stainlessMaterial);
  rawPut(x + width * .73, frontY - 1, width * .23, 2, base + .04, height - .04, HAUS_THEME.neutrals.dark, darkSteelMaterial);
  rawPut(x + width * .755, frontY + 1, width * .18, 1, height - .13, height - .07, HAUS_THEME.neutrals.white, whiteEnamelMaterial);
  rawPut(x + width * .78, frontY + 1, width * .12, 1, base + .1, base + .15, HAUS_THEME.neutrals.metal, stainlessMaterial);
}

export function buildCuttingBoard(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  put(x, y, width, depth, height - .025, height, color, woodSurfaceMaterial(color));
  put(x + width * .72, y + depth * .25, width * .07, depth * .48, height + .005, height + .009, HAUS_THEME.neutrals.white);
}

export function buildHob(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put, cylinder } = t;
  put(x, y, width, depth, height, height + .012, HAUS_THEME.neutrals.black, blackGlassMaterial);
  [[.28, .28], [.72, .28], [.28, .72], [.72, .72]].forEach(([fx, fy]) => {
    const cx = x + width * fx;
    const cy = y + depth * fy;
    cylinder(cx, cy, 0, 0, height + .012, height + .014, .075, .075, HAUS_THEME.neutrals.dark, darkSteelMaterial);
    cylinder(cx, cy, 0, 0, height + .014, height + .016, .045, .045, HAUS_THEME.neutrals.black, blackGlassMaterial);
  });
}
