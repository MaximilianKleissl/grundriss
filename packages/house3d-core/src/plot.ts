import { plot } from './runtime';

export function plotWidthAt(z: number): number {
  const progress = z / plot.length;
  return plot.widthAtStreet + (plot.widthAtRear - plot.widthAtStreet) * progress;
}

export function plotSection(z: number): [[number, number, number], [number, number, number]] {
  const halfWidth = plotWidthAt(z) / 2;
  const y = plot.slope * z;
  return [[-halfWidth, y, z], [halfWidth, y, z]];
}
