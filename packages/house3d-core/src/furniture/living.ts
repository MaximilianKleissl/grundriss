import * as THREE from 'three';
import { HAUS_THEME } from '../theme';
import type { FurnitureRow, FurnitureTools } from './tools';
import { tint } from '../materials';
import { brushedMetalMaterial, carpetMaterial, fabricMaterial, wardrobeLedMaterial, woodSurfaceMaterial } from './tools';
export function buildTvFeatureWall(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, accentColor, base, rawPut } = t;

  rawPut(x, y, width, depth, base, height, color, woodSurfaceMaterial(color));

  const slatWidth = 7;
  const slatGap = 5;
  const edgeInset = 8;
  for (let slatX = x + edgeInset; slatX + slatWidth <= x + width - edgeInset; slatX += slatWidth + slatGap) {
    const slatColor = accentColor || HAUS_THEME.oak.surface;
    rawPut(slatX, y + 1, slatWidth, depth, base, height, slatColor, woodSurfaceMaterial(slatColor));
  }

  rawPut(x + 3, y + depth - 1, 2, 2, base + .12, height - .12, HAUS_THEME.scene.led);
  rawPut(x + width - 5, y + depth - 1, 2, 2, base + .12, height - .12, HAUS_THEME.scene.led);
}

export function buildSeatWindowFrame(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, accentColor, rawPut } = t;
  const frameWidth = Math.min(14, width * .1);
  const frameY = y;
  const frameHeight = row.windowHead;
  const woodColor = color || HAUS_THEME.oak.surface;
  const cushionColor = accentColor || HAUS_THEME.neutrals.linen;
  const cushionThickness = .08;
  const carcassTop = height - cushionThickness;
  const drawerHeight = carcassTop - .06;

  rawPut(x + 6, y + 7, width - 12, depth - 14, .05, carcassTop, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark));
  rawPut(x, y + 6, 10, depth - 12, .05, carcassTop, woodColor, woodSurfaceMaterial(woodColor));
  rawPut(x + width - 10, y + 6, 10, depth - 12, .05, carcassTop, woodColor, woodSurfaceMaterial(woodColor));

  const drawerGap = 4;
  const drawerWidth = (width - 12 - drawerGap) / 2;
  [x + 4, x + 4 + drawerWidth + drawerGap].forEach(drawerX => {
    rawPut(drawerX, y + 1, drawerWidth, 6, .08, drawerHeight, woodColor, woodSurfaceMaterial(woodColor));
    rawPut(drawerX + drawerWidth / 2 - 8, y, 16, 2, drawerHeight * .52, drawerHeight * .52 + .018, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark));
  });

  rawPut(x + 5, y + 6, width - 10, depth - 12, carcassTop, carcassTop + .025, woodColor, woodSurfaceMaterial(woodColor));
  rawPut(x + 7, y + 7, width - 14, depth - 19, carcassTop + .025, height, cushionColor, fabricMaterial(cushionColor));

  rawPut(x, frameY, frameWidth, depth, height, frameHeight + .1, woodColor, woodSurfaceMaterial(woodColor));
  rawPut(x + width - frameWidth, frameY, frameWidth, depth, height, frameHeight + .1, woodColor, woodSurfaceMaterial(woodColor));
  rawPut(x, frameY, width, depth, frameHeight, frameHeight + .1, woodColor, woodSurfaceMaterial(woodColor));
}

export function buildSofa(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, rawPut } = t;
  const arm = Math.min(22, width * .08);
  const backDepth = Math.min(34, depth * .24);
  const frontInset = 12;
  const cushionGap = 4;
  const usableWidth = width - arm * 2;
  const cushionWidth = (usableWidth - cushionGap * 2) / 3;
  const cushionDepth = depth - frontInset - backDepth - cushionGap;

  const bodyMaterial = fabricMaterial(color);
  const cushionMaterial = fabricMaterial(HAUS_THEME.neutrals.linen);
  rawPut(x + 6, y + 5, width - 12, depth - 10, .15, .34, HAUS_THEME.neutrals.stone, fabricMaterial(HAUS_THEME.neutrals.stone));
  [[x + 14, y + 12], [x + width - 26, y + 12],
    [x + 14, y + depth - 24], [x + width - 26, y + depth - 24]]
    .forEach(([legX, legY]) => rawPut(legX, legY, 12, 12, .04, .18, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark)));

  rawPut(x, y + 5, arm, depth - 10, .28, height - .04, color, bodyMaterial);
  rawPut(x + width - arm, y + 5, arm, depth - 10, .28, height - .04, color, bodyMaterial);
  rawPut(x + arm, y + depth - backDepth, usableWidth, backDepth, .3, height, color, bodyMaterial);

  for (let index = 0; index < 3; index++) {
    const cushionX = x + arm + index * (cushionWidth + cushionGap);
    rawPut(cushionX, y + frontInset, cushionWidth, cushionDepth, .32, .52, HAUS_THEME.neutrals.linen, cushionMaterial);
    rawPut(cushionX, y + depth - backDepth + 4, cushionWidth, backDepth - 8, .42, height - .08, HAUS_THEME.neutrals.linen, cushionMaterial);
  }
}

export function buildCornerSofa(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, accentColor, rawPut, factor } = t;
  const s = factor.s;
  const seatDepth = Math.min(.95 * s, width * .55, depth * .55);
  const backDepth = Math.min(.26 * s, depth * .25);
  const arm = Math.min(.17 * s, width * .12);
  const frontInset = .07 * s;
  const innerSeat = seatDepth - backDepth - frontInset;
  const baseColor = accentColor || HAUS_THEME.neutrals.stone;
  const baseMaterial = fabricMaterial(baseColor);
  const upholsteryMaterial = fabricMaterial(color);

  rawPut(x + 6, y + 5, width - 12, seatDepth - 10, .15, .34, baseColor, baseMaterial);
  rawPut(x + 6, y + seatDepth - 5, seatDepth - 10, depth - seatDepth, .15, .34, baseColor, baseMaterial);
  [[x + 14, y + 12], [x + width - 26, y + 12],
    [x + 14, y + depth - 24], [x + seatDepth - 26, y + depth - 24],
    [x + 14, y + seatDepth - 24]]
    .forEach(([legX, legY]) => rawPut(legX, legY, 12, 12, .04, .18, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark)));

  rawPut(x, y, width - arm, backDepth, .3, height, color, upholsteryMaterial);
  rawPut(x, y + backDepth, backDepth, depth - backDepth - arm, .3, height, color, upholsteryMaterial);
  rawPut(x + width - arm, y, arm, seatDepth, .28, height - .04, color, upholsteryMaterial);
  rawPut(x, y + depth - arm, seatDepth, arm, .28, height - .04, color, upholsteryMaterial);

  rawPut(x + 4, y + 4, width - arm - 8, backDepth - 8, .42, height - .08, color, upholsteryMaterial);
  rawPut(x + 4, y + backDepth + 4, backDepth - 8, depth - backDepth - arm - 8, .42, height - .08, color, upholsteryMaterial);

  rawPut(x + backDepth, y + backDepth, innerSeat, innerSeat, .32, .52, color, upholsteryMaterial);
  const gap = 4;
  const horizontalStart = x + backDepth + innerSeat;
  const horizontalEnd = x + width - arm;
  const horizontalCount = Math.max(1, Math.round((horizontalEnd - horizontalStart) / (.82 * s)));
  const horizontalWidth = (horizontalEnd - horizontalStart - gap * (horizontalCount - 1)) / horizontalCount;
  for (let index = 0; index < horizontalCount; index++) {
    rawPut(horizontalStart + index * (horizontalWidth + gap), y + backDepth, horizontalWidth, innerSeat, .32, .52, color, upholsteryMaterial);
  }
  const verticalStart = y + backDepth + innerSeat;
  const verticalEnd = y + depth - arm;
  const verticalCount = Math.max(1, Math.round((verticalEnd - verticalStart) / (.82 * s)));
  const verticalDepth = (verticalEnd - verticalStart - gap * (verticalCount - 1)) / verticalCount;
  for (let index = 0; index < verticalCount; index++) {
    rawPut(x + backDepth, verticalStart + index * (verticalDepth + gap), innerSeat, verticalDepth, .32, .52, color, upholsteryMaterial);
  }
}

export function buildRug(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, accentColor, rawPut } = t;
  const base = .005;
  const border = 8;
  const stripe = 4;
  const baseMaterial = carpetMaterial(color);
  rawPut(x, y, width, depth, base, base + height, color, baseMaterial);
  const rugAccent = accentColor || tint(color, .12);
  const accentMaterial = carpetMaterial(rugAccent);
  rawPut(x + border, y + border, width - border * 2, stripe, base + height, base + height + .006, rugAccent, accentMaterial);
  rawPut(x + border, y + depth - border - stripe, width - border * 2, stripe, base + height, base + height + .006, rugAccent, accentMaterial);
  rawPut(x + border, y + border, stripe, depth - border * 2, base + height, base + height + .006, rugAccent, accentMaterial);
  rawPut(x + width - border - stripe, y + border, stripe, depth - border * 2, base + height, base + height + .006, rugAccent, accentMaterial);
}

export function buildArmchair(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  const arm = Math.min(13, width * .12, depth * .14);
  const upholsteryMaterial = fabricMaterial(color);
  put(x + arm, y + 8, width - arm * 2, depth - 22, .1, .32, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark));
  put(x + arm + 5, y + 12, width - arm * 2 - 10, depth - 34, .32, .5, color, upholsteryMaterial);
  put(x + arm, y + depth - 24, width - arm * 2, 18, .28, height, color, upholsteryMaterial);
  put(x, y + 14, arm, depth - 22, .15, height, color, upholsteryMaterial);
  put(x + width - arm, y + 14, arm, depth - 22, .15, height, color, upholsteryMaterial);
}

export function buildPouf(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, accentColor, cylinder, factor } = t;
  const radius = Math.min(width, depth) / factor.s * .46;
  const topColor = accentColor || tint(color, .12);
  cylinder(x, y, width, depth, .04, height * .65, radius * .92, radius, color, fabricMaterial(color));
  cylinder(x + 4, y + 4, width - 8, depth - 8, height * .65, height, radius * .88, radius * .92, topColor, fabricMaterial(topColor));
}

export function buildRoundCoffeeTable(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, cylinder, factor } = t;
  const radius = Math.min(width, depth) / factor.s * .46;
  cylinder(x, y, width, depth, height - .06, height, radius, radius, color, woodSurfaceMaterial(color));
  cylinder(x + width * .4, y + depth * .4, width * .2, depth * .2, .08, height - .06, .045, .055, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark));
  cylinder(x + width * .28, y + depth * .28, width * .44, depth * .44, .04, .09, .2, .2, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark));
}

export function buildBookshelf(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  const back = Math.min(7, width * .12);
  const side = Math.min(7, depth * .08);
  const bodyMaterial = woodSurfaceMaterial(color);
  const sideColor = tint(color, .08);
  put(x, y, back, depth, .04, height, color, bodyMaterial);
  put(x, y, width, side, .04, height, sideColor, woodSurfaceMaterial(sideColor));
  put(x, y + depth - side, width, side, .04, height, sideColor, woodSurfaceMaterial(sideColor));
  for (let shelf = 1; shelf <= 3; shelf++) {
    const level = height * shelf / 4;
    put(x + back, y + side, width - back, depth - side * 2, level, level + .045, HAUS_THEME.oak.surface, woodSurfaceMaterial(HAUS_THEME.oak.surface));
    const bookCount = 4;
    const bookDepth = (depth - side * 2) / bookCount;
    [HAUS_THEME.textiles.sage, HAUS_THEME.neutrals.linen, HAUS_THEME.neutrals.linen, HAUS_THEME.textiles.blue].forEach((bookColor, index) => {
      put(x + back, y + side + index * bookDepth + 2, width - back - 3, bookDepth - 4,
        level + .05, Math.min(height, level + .35), bookColor);
    });
  }
}

export function buildFloorLamp(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, cylinder } = t;
  const centerX = x + width / 2;
  const centerY = y + depth / 2;
  cylinder(x + width * .2, y + depth * .2, width * .6, depth * .6, .02, .07, .13, .16, HAUS_THEME.oak.dark);
  cylinder(centerX - 2, centerY - 2, 4, 4, .06, height - .3, .022, .022, HAUS_THEME.oak.dark);
  cylinder(x, y, width, depth, height - .34, height, .14, .23, color);
}

export function buildPlant(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, cylinder, furnitureMaterial, toLocal, group } = t;
  const [centerX, centerZ] = toLocal(x + width / 2, y + depth / 2);
  cylinder(x + width * .1, y + depth * .1, width * .8, depth * .8, .02, .28, .13, .16, HAUS_THEME.oak.surface);
  const stemHeight = height * .55;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(.015, .02, stemHeight, 8),
    furnitureMaterial(HAUS_THEME.garden.green)
  );
  stem.position.set(centerX, .28 + stemHeight / 2, centerZ);
  group.add(stem);
  [
    [-.16, .55, -.08, -.5], [.14, .72, .08, .45],
    [-.12, .91, .1, .55], [.16, 1.08, -.06, -.45],
    [-.04, 1.27, .02, .1]
  ].forEach(([offsetX, leafY, offsetZ, rotation]) => {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(1, 10, 8),
      furnitureMaterial(leafY > 1 ? HAUS_THEME.garden.greenLight : HAUS_THEME.garden.green)
    );
    leaf.position.set(centerX + offsetX, Math.min(leafY, height - .08), centerZ + offsetZ);
    leaf.scale.set(.12, .25, .1);
    leaf.rotation.z = rotation;
    leaf.castShadow = true;
    group.add(leaf);
  });
}

export function buildCurtain(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  const panelWidth = Math.max(14, width * .16);
  const clothMaterial = fabricMaterial(color);
  put(x, y, panelWidth, depth, 0, height - .08, color, clothMaterial);
  put(x + width - panelWidth, y, panelWidth, depth, 0, height - .08, color, clothMaterial);
  put(x - 3, y + depth / 2 - 2, width + 6, 4, height - .08, height, HAUS_THEME.oak.surface, woodSurfaceMaterial(HAUS_THEME.oak.surface));
}

export function buildTv(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, put, rawPut, base } = t;
  put(x, y, width, depth, base, height, HAUS_THEME.neutrals.black);
  rawPut(x + 4, y + depth, width - 8, 1, base + .05, height - .05, HAUS_THEME.neutrals.dark);
}

export function buildPillow(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  const topColor = tint(color, .1);
  put(x, y, width, depth, t.base, height - .04, color, fabricMaterial(color));
  put(x + 4, y + 4, width - 8, depth - 8, height - .04, height, topColor, fabricMaterial(topColor));
}

export function buildTable(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  const type = row.type;
  const topThickness = type === 'diningTable' ? .07 : .055;
  const legWidth = type === 'diningTable' ? 8 : type === 'desk' ? 7 : 6;
  const insetX = Math.min(14, width * .15);
  const insetY = Math.min(14, depth * .12);
  put(x, y, width, depth, height - topThickness, height, color, woodSurfaceMaterial(color));
  [[x + insetX, y + insetY], [x + width - insetX - legWidth, y + insetY],
    [x + insetX, y + depth - insetY - legWidth], [x + width - insetX - legWidth, y + depth - insetY - legWidth]]
    .forEach(([legX, legY]) => put(legX, legY, legWidth, legWidth, .04, height - topThickness, HAUS_THEME.oak.dark, woodSurfaceMaterial(HAUS_THEME.oak.dark)));
  if (type === 'desk') {
    put(x + 9, y + depth - 10, width * .36, 7, .48, .64, HAUS_THEME.oak.surface, woodSurfaceMaterial(HAUS_THEME.oak.surface));
    put(x + width * .18, y + depth - 2, 12, 2, .54, .57, HAUS_THEME.neutrals.metal);
  }
  if (type === 'diningTable') {
    const chairWidth = 24;
    const chairDepth = 28;
    const chairPositions = [
      [x - chairWidth - 8, y + depth * .2],
      [x - chairWidth - 8, y + depth * .68],
      [x + width + 8, y + depth * .2],
      [x + width + 8, y + depth * .68]
    ];
    chairPositions.forEach(([chairX, chairY]) => {
      addChair(t, chairX, chairY, chairWidth, chairDepth, .85, HAUS_THEME.neutrals.linen, chairX < x ? 'x0' : 'x1');
    });
  }
}

type ChairBackSide = 'y0' | 'y1' | 'x0' | 'x1';

function addChair(
  t: FurnitureTools,
  x: number,
  y: number,
  width: number,
  depth: number,
  height: number,
  color: string,
  back: ChairBackSide,
): void {
  const sideOnX = back === 'x0' || back === 'x1';
  const W = sideOnX ? depth : width;
  const D = sideOnX ? width : depth;
  const toGlobal = (u: number, v: number): [number, number] => {
    switch (back) {
      case 'y1': return [x + width - u, y + depth - v];
      case 'x0': return [x + v, y + u];
      case 'x1': return [x + width - v, y + u];
      default: return [x + u, y + v];
    }
  };
  const part = (
    u0: number,
    u1: number,
    v0: number,
    v1: number,
    bottom: number,
    top: number,
    shade: string,
    material: THREE.Material,
  ): void => {
    const [ax, ay] = toGlobal(u0, v0);
    const [bx, by] = toGlobal(u1, v1);
    t.put(Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by), bottom, top, shade, material);
  };
  const woodColor = HAUS_THEME.oak.dark;
  const wood = woodSurfaceMaterial(woodColor);
  const cloth = fabricMaterial(color);
  const topColor = tint(color, .08);
  const clothTop = fabricMaterial(topColor);
  const leg = Math.max(2.6, Math.min(4, W * .12));
  const inset = Math.max(3, Math.min(5, W * .14));
  const seatTop = Math.min(.46, height * .54);
  const frameBottom = seatTop - .055;

  part(inset, inset + leg, inset, inset + leg, .015, frameBottom, woodColor, wood);
  part(W - inset - leg, W - inset, inset, inset + leg, .015, frameBottom, woodColor, wood);
  part(inset, inset + leg, D - inset - leg, D - inset, .015, frameBottom, woodColor, wood);
  part(W - inset - leg, W - inset, D - inset - leg, D - inset, .015, frameBottom, woodColor, wood);

  part(2, W - 2, 2, D - 2, frameBottom, frameBottom + .035, woodColor, wood);

  const cushionBottom = frameBottom + .03;
  const cushionTop = seatTop + .015;
  const cushionSplit = cushionBottom + (cushionTop - cushionBottom) * .68;
  part(3, W - 3, 3, D - 3, cushionBottom, cushionSplit, color, cloth);
  part(5, W - 5, 5, D - 5, cushionSplit, cushionTop, topColor, clothTop);

  const postTop = height - .02;
  part(inset, inset + leg, inset - .5, inset + leg - .5, frameBottom, postTop, woodColor, wood);
  part(W - inset - leg, W - inset, inset - .5, inset + leg - .5, frameBottom, postTop, woodColor, wood);

  const backBottom = seatTop + .12;
  const backThickness = Math.min(6, D * .2);
  const backFront = inset - .5 + backThickness;
  part(inset + 1, W - inset - 1, inset - .5, backFront, backBottom, postTop - .015, color, cloth);
  part(inset + 4, W - inset - 4, backFront, backFront + 1.2, backBottom + .03, postTop - .05, topColor, clothTop);
}

export function buildChair(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color } = t;
  addChair(t, x, y, width, depth, height, color, 'y0');
}

export function buildStool(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, color, cylinder, put } = t;
  const steel = brushedMetalMaterial(HAUS_THEME.neutrals.metal, .34, .78);
  cylinder(x, y, width, depth, .64, .7, .17, .17, color, woodSurfaceMaterial(color));
  cylinder(x + width / 2 - 2, y + depth / 2 - 2, 4, 4, .05, .64, .02, .02, HAUS_THEME.neutrals.metal, steel);
  cylinder(x, y, width, depth, .02, .05, .14, .14, HAUS_THEME.neutrals.metal, steel);
  put(x + width * .12, y + depth * .78, width * .76, 3, .22, .245, HAUS_THEME.neutrals.metal, steel);
}

export function buildHallNiche(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, put, rawPut, factor, planBox } = t;
  const benchDepth = Math.min(.46 * factor.s, depth);
  const benchY = y + depth - benchDepth;
  const benchHeight = .42;
  put(x + 2, benchY, width - 4, benchDepth, 0, benchHeight, HAUS_THEME.neutrals.linen);

  const drawerGap = 4;
  const drawerWidth = (width - drawerGap * 4) / 3;
  for (let drawer = 0; drawer < 3; drawer++) {
    const drawerX = x + drawerGap + drawer * (drawerWidth + drawerGap);
    put(drawerX, benchY - 2, drawerWidth, 4, .06, .37, HAUS_THEME.neutrals.linen);
  }
  rawPut(x + 5, benchY + 4, width - 10, benchDepth - 8, benchHeight, .52, HAUS_THEME.neutrals.linen);

  const panelY = y + depth - 7;
  put(x, panelY, width, 7, .52, 2.05, HAUS_THEME.oak.dark);
  const panelFrontY = panelY + 6;
  const slatCount = 22;
  const slatWidth = 4;
  const slatStep = (width - slatWidth) / (slatCount - 1);
  for (let slat = 0; slat < slatCount; slat++) {
    rawPut(
      x + slat * slatStep,
      panelFrontY,
      slatWidth,
      4,
      .52,
      2.05,
      slat % 2 ? HAUS_THEME.oak.surface : HAUS_THEME.oak.surface
    );
  }

  const hookCount = 5;
  for (let hook = 0; hook < hookCount; hook++) {
    const hookX = x + (hook + 1) * width / (hookCount + 1);
    put(hookX - 3, panelFrontY, 6, 3, 1.64, 1.73, HAUS_THEME.neutrals.black);
    put(hookX - 1, panelFrontY, 2, 12, 1.65, 1.69, HAUS_THEME.neutrals.black);
    put(hookX - 1, panelFrontY, 2, 3, 1.68, 1.77, HAUS_THEME.neutrals.black);
  }

  const shelfDepth = .24 * factor.s;
  const shelfY = y + depth - shelfDepth;
  put(x, shelfY, width, shelfDepth, 2.05, 2.15, HAUS_THEME.oak.surface);
  planBox(x + 8, shelfY - 2, x + width - 8, shelfY, 2.02, 2.04, wardrobeLedMaterial);
}

export function buildHiddenDoor(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put } = t;
  const mesh = put(x, y, width, depth, 0, height, color);
  if (mesh && row.name && row.name.includes('waagerecht')) {
    mesh.userData.hiddenDoorPanel = true;
    mesh.userData.noBatch = true;
  }
}
