import { tint } from '../materials';
import { HAUS_THEME } from '../theme';
import type { FurnitureRow, FurnitureTools } from './tools';
import { woodSurfaceMaterial } from './tools';
export function buildCabinet(row: FurnitureRow, t: FurnitureTools) {
  const { x, y, width, depth, height, color, put, base } = t;
  const type = row.type;
  const bottom = type === 'wallCabinet' ? base : 0;
  const oak = color === HAUS_THEME.oak.surface || color === HAUS_THEME.oak.dark;
  const bodyColor = color;
  const frontColor = tint(color, .16);
  put(x, y, width, depth, bottom, height, bodyColor, oak ? woodSurfaceMaterial(bodyColor) : undefined);
  const frontInset = Math.max(3, depth * .06);
  const frontY = y + depth - frontInset;
  const panelDepth = frontInset + 1;
  const panelCount = Math.max(1, Math.round(width / 90));
  const panelWidth = width / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const panelX = x + i * panelWidth;
    put(panelX + 3, frontY, panelWidth - 6, panelDepth, bottom + .05, height - .05, frontColor, oak ? woodSurfaceMaterial(frontColor) : undefined);
    if (panelCount > 1) {
      put(panelX + panelWidth - 8, y + depth + 1, 3, 2, bottom + .65, Math.min(height - .15, bottom + 1.05), HAUS_THEME.neutrals.metal);
    }
  }
  if (type === 'baseCabinet') {
    put(x, y, width, depth, .08, .15, HAUS_THEME.neutrals.metal);
  }
}
