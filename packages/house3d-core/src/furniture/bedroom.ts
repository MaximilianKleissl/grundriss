import * as THREE from 'three';
import { HAUS_THEME } from '../theme';
import type { FurnitureRow, FurnitureTools } from './tools';
import { fabricMaterial, wardrobeLedMaterial, woodSurfaceMaterial } from './tools';
export function buildBed(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, rawPut, toLocal, group } = t;
  const oak = woodSurfaceMaterial(HAUS_THEME.oak.surface);
  const oakDark = woodSurfaceMaterial(HAUS_THEME.oak.dark);
  const whiteCloth = fabricMaterial(HAUS_THEME.neutrals.white, .9);
  const linenCloth = fabricMaterial(HAUS_THEME.neutrals.linen);
  const sageCloth = fabricMaterial(HAUS_THEME.textiles.sage);
  const blanket = fabricMaterial(color);
  put(x + 3, y + 3, width - 6, depth - 6, .08, .24, HAUS_THEME.oak.surface, oak);
  put(x, y, width, depth, .24, height - .06, HAUS_THEME.neutrals.white, whiteCloth);
  const headDepth = Math.min(28, depth * .18);
  if (!row.oakHeadboard) {
    const headboardHeight = row.headboardHeight || 0.24;
    put(x - 2, y - 2, width + 4, headDepth, height - .12, height - .12 + headboardHeight, HAUS_THEME.oak.surface, oak);
  }
  put(x + width * .08, y + headDepth, width * .38, depth * .16, height - .05, height + .03, HAUS_THEME.neutrals.white, whiteCloth);
  put(x + width * .54, y + headDepth, width * .38, depth * .16, height - .05, height + .03, HAUS_THEME.neutrals.white, whiteCloth);
  put(x + 6, y + depth * .42, width - 12, depth * .48, height - .04, height + .015, color, blanket);

  if (row.oakHeadboard) {
    const wing = 54;
    const totalWidth = width + wing * 2;
    const panelX = x - wing;
    const backY = y - 12;
    const panelDepth = 7;
    const slatDepth = 5;
    const slatFrontY = backY + panelDepth + slatDepth;
    const panelTop = 1.34;

    put(panelX, backY, totalWidth, panelDepth, .12, panelTop - .02, HAUS_THEME.oak.dark, oakDark);
    const slatCount = 31;
    const slatWidth = 7;
    const slatStep = (totalWidth - slatWidth) / (slatCount - 1);
    for (let slat = 0; slat < slatCount; slat++) {
      rawPut(panelX + slat * slatStep, backY + panelDepth, slatWidth, slatDepth, .18, 1.30, HAUS_THEME.oak.surface, oak);
    }
    put(panelX - 2, backY, totalWidth + 4, panelDepth + slatDepth + 5, 1.30, panelTop, HAUS_THEME.oak.surface, oak);
    rawPut(panelX + 8, slatFrontY + 3, totalWidth - 16, 2, 1.275, 1.295, null, wardrobeLedMaterial);

    [x - wing, x + width].forEach(nx => {
      const nsDepth = 55;
      const nsFrontY = backY + nsDepth;
      const nsTop = .53;
      const center = nx + wing / 2;

      put(nx, backY, wing, nsDepth, .17, nsTop - .025, HAUS_THEME.oak.surface, oak);
      rawPut(nx - 2, backY, wing + 4, nsDepth + 4, nsTop - .025, nsTop, HAUS_THEME.oak.surface, oak);
      rawPut(nx + 3, nsFrontY, wing - 6, 2.5, .215, .345, HAUS_THEME.oak.surface, oak);
      rawPut(nx + 3, nsFrontY, wing - 6, 2.5, .365, .505, HAUS_THEME.oak.surface, oak);
      rawPut(nx + 11, nsFrontY + 2, wing - 22, 1.2, .326, .337, HAUS_THEME.oak.dark, oakDark);
      rawPut(nx + 11, nsFrontY + 2, wing - 22, 1.2, .476, .487, HAUS_THEME.oak.dark, oakDark);
      rawPut(nx + 6, nsFrontY - 10, wing - 12, 2.5, .155, .175, null, wardrobeLedMaterial);

      rawPut(center - 10, slatFrontY, 20, 2.5, .84, .93, HAUS_THEME.neutrals.black);
      rawPut(center - 7, slatFrontY + 2.3, 5, 1.2, .858, .912, HAUS_THEME.neutrals.black);
      rawPut(center + 2, slatFrontY + 2.3, 5, 1.2, .858, .912, HAUS_THEME.neutrals.black);

      rawPut(center - 16, slatFrontY, 32, 5, 1.13, 1.17, HAUS_THEME.neutrals.dark);
      rawPut(center - 14, slatFrontY + 1, 28, 3, 1.11, 1.128, null, wardrobeLedMaterial);

      const [lightX, lightY] = toLocal(center, slatFrontY + 6);
      const light = new THREE.PointLight(new THREE.Color(HAUS_THEME.scene.warmLight), .35, 1.8, 2);
      light.position.set(lightX, 1.04, lightY);
      group.add(light);
    });

    put(x + 4, y + depth * .76, width - 8, depth * .15, height - .025, height + .04, HAUS_THEME.neutrals.linen, linenCloth);
    put(x + width * .16, y + headDepth + depth * .09, width * .27, depth * .09, height - .015, height + .07, HAUS_THEME.neutrals.linen, linenCloth);
    put(x + width * .57, y + headDepth + depth * .09, width * .27, depth * .09, height - .015, height + .07, HAUS_THEME.textiles.sage, sageCloth);
  }
}
