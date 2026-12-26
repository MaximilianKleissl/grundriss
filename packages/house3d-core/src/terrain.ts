import type { PlotConfig } from './types';
import * as THREE from 'three';
// Terrain ("Erdarbeiten"): a level pad for the house, blended into the
// natural grade (plot.slope) before reaching the property boundaries.
export function createTerrain(plot: PlotConfig) {
  const pad = {
    y: 0,
    startZ: 15.5,   // set to the front of your house, incl. margin
    endZ: 26.5,     // set to the back of your house, incl. terrace
  };
  // Height at the pad's centre, so that cut and fill roughly balance
  pad.y = plot.slope * (pad.startZ + pad.endZ) / 2;

  const sideFade = 2.5;

  const smooth = (t: number): number => {
    const u = THREE.MathUtils.clamp(t, 0, 1);
    return u * u * (3 - 2 * u);
  };

  const widthAt = (z: number): number =>
    plot.widthAtStreet + (plot.widthAtRear - plot.widthAtStreet) * z / plot.length;

  // 0 = natural ground, 1 = level pad
  function padWeight(x: number, z: number): number {
    const front = smooth(z / pad.startZ);
    const rear = smooth((plot.length - z) / (plot.length - pad.endZ));
    const side = smooth((widthAt(z) / 2 - Math.abs(x)) / sideFade);
    return front * rear * side;
  }

  function terrainAt(x: number, z: number): number {
    const natural = plot.slope * z;
    return natural + (pad.y - natural) * padWeight(x, z);
  }

  const terrainY = (z: number): number => terrainAt(0, z);
  const terrainGrade = (x: number, z0: number, z1: number): number =>
    (terrainAt(x, z1) - terrainAt(x, z0)) / (z1 - z0);
  const terrainSlope = (x: number, z: number): number => terrainGrade(x, z - .5, z + .5);

  return { terrainAt, terrainY, terrainGrade, terrainSlope, padY: pad.y };
}