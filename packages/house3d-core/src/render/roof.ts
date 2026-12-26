import * as THREE from 'three';
import { config, plot } from '../runtime';
import { F, houseRoot } from '../scene';
import { material, outerWallMaterial, roofMaterial, wallMaterial } from '../materials';
import { HAUS_THEME } from '../theme';
import { FIREPLACE_CHIMNEY } from '../furniture/fireplace';
import { box } from './primitives';

const chimneyCapMaterial = material(HAUS_THEME.neutrals.stone, .84, .06);
const chimneyPotMaterial = material(HAUS_THEME.walls.roof, .78, 0);
const chimneySootMaterial = material(HAUS_THEME.neutrals.dark, .52, .3);
const chimneyFrameMaterial = material(HAUS_THEME.neutrals.metal, .38, .75);
// Roof geometry parameters (knee/roofTan are adjustable via the UI), the
// ground-floor ceiling slab and the upper-floor roof/ceiling assembly.
export let knee = 2.2;
export let roofTan = Math.tan(Math.PI / 7.2);
export function setRoofKnee(value: number): void {
  knee = value;
}
export function setRoofSlopeDegrees(degrees: number): void {
  roofTan = Math.tan(degrees * Math.PI / 180);
}
export const upperRoofHeight = (x: number): number =>
  knee + Math.min(x, config.roof.width - x) * roofTan;

export const groundCeilingGroup = new THREE.Group();
groundCeilingGroup.name = 'groundCeiling';
groundCeilingGroup.position.y = F.upper.y - .02;
houseRoot.add(groundCeilingGroup);

export function buildGroundCeiling() {
  groundCeilingGroup.children.slice().forEach(child => groundCeilingGroup.remove(child));
  const ceilingAreas = [
    ...config.floors.upper,
    ...config.walls.upperOuter,
    ...config.walls.upperInner,
  ];
  const ceilingXCoordinates = [...new Set(
    ceilingAreas.flatMap(area => [area.x, area.x + area.width])
  )].sort((a, b) => a - b);
  for (let index = 0; index < ceilingXCoordinates.length - 1; index++) {
    const x0 = ceilingXCoordinates[index];
    const x1 = ceilingXCoordinates[index + 1];
    const intervals = ceilingAreas
      .filter(area => area.x < x1 && area.x + area.width > x0)
      .map(area => [area.y, area.y + area.depth] as [number, number])
      .sort((a, b) => a[0] - b[0]);
    const mergedIntervals: Array<[number, number]> = [];
    intervals.forEach(([start, end]) => {
      const previous = mergedIntervals[mergedIntervals.length - 1];
      if (previous && start <= previous[1]) {
        previous[1] = Math.max(previous[1], end);
      } else {
        mergedIntervals.push([start, end]);
      }
    });
    mergedIntervals.forEach(([y0, y1]) => {
      // Exterior wall colour: the slab edge is visible from outside.
      box(groundCeilingGroup, x0, y0, x1, y1, -.2, 0, outerWallMaterial);
    });
  }
}
buildGroundCeiling();

export function buildUpperRoof(upperGroup: THREE.Group): void {
  const ceilingConfig = config.ceiling;
  const roofConfig = config.roof;
  const roofLength = plot.houseLength + roofConfig.overhang * 2;
  const angle = Math.atan(roofTan);
  const halfWidth = roofConfig.width / 2;
  const ceilingLength = halfWidth / Math.cos(angle);
  const ceilingCenterY = knee + roofConfig.width / 4 * roofTan +
    roofConfig.ridgeHeightOffset -
    (roofConfig.thickness / 2 + ceilingConfig.thickness / 2 + .02) * Math.cos(angle);
  const ceiling = new THREE.Group();
  ceiling.name = 'ceiling';
  [
    [roofConfig.width / 4, angle],
    [roofConfig.width * .75, -angle],
  ].forEach(([x, rotation]) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(
        ceilingLength,
        ceilingConfig.thickness,
        roofLength - 2 * roofConfig.overhang
      ),
      wallMaterial
    );
    panel.position.set(x, ceilingCenterY, plot.houseLength / 2);
    panel.rotation.z = rotation;
    panel.receiveShadow = true;
    ceiling.add(panel);
  });
  upperGroup.add(ceiling);
  const atticCeiling = box(upperGroup,
    ceilingConfig.x,
    ceilingConfig.y,
    ceilingConfig.x + ceilingConfig.width,
    ceilingConfig.y + ceilingConfig.depth,
    ceilingConfig.height,
    ceilingConfig.height + ceilingConfig.thickness,
    wallMaterial
  )!;
  atticCeiling.name = 'atticCeiling';
  atticCeiling.visible = false;

  const length = (roofConfig.width / 2 + roofConfig.overhang) / Math.cos(angle);
  const centerY = knee + (roofConfig.width / 2 - roofConfig.overhang) * roofTan / 2 + roofConfig.ridgeHeightOffset;
  const centerX = (roofConfig.width / 2 - roofConfig.overhang) / 2;
  const roof = new THREE.Group();
  roof.name = 'roof';
  [[centerX, angle], [roofConfig.width - centerX, -angle]].forEach(([x, rotation]) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(length, roofConfig.thickness, roofLength),
      roofMaterial
    );
    mesh.position.set(x, centerY, plot.houseLength / 2);
    mesh.rotation.z = rotation;
    roof.add(mesh);
  });
  upperGroup.add(roof);

  // Fireplace chimney: shaft through the upper floor and roof with soot door,
  // cap and terracotta flue pot. Shown only in the fireplace living-room variant.
  const chimney = new THREE.Group();
  chimney.name = 'chimney';
  chimney.userData.variantCategory = 'livingRoom';
  chimney.userData.variantId = 'fireplace';
  const chimneyCenterX = FIREPLACE_CHIMNEY.x + FIREPLACE_CHIMNEY.width / 2;
  const chimneyTop = knee +
    Math.min(chimneyCenterX, roofConfig.width - chimneyCenterX) * roofTan +
    roofConfig.ridgeHeightOffset +
    roofConfig.thickness / Math.cos(angle) +
    .55;
  const chimneyX0 = FIREPLACE_CHIMNEY.x;
  const chimneyX1 = chimneyX0 + FIREPLACE_CHIMNEY.width;
  const chimneyY0 = FIREPLACE_CHIMNEY.y;
  const chimneyY1 = chimneyY0 + FIREPLACE_CHIMNEY.depth;
  box(chimney, chimneyX0, chimneyY0, chimneyX1, chimneyY1, 0, chimneyTop, outerWallMaterial, 1.3);
  box(chimney, chimneyX0 - .05, chimneyY0 - .05, chimneyX1 + .05, chimneyY1 + .05, chimneyTop, chimneyTop + .07, chimneyCapMaterial);
  const potX0 = chimneyX0 + FIREPLACE_CHIMNEY.width * .27;
  const potX1 = chimneyX1 - FIREPLACE_CHIMNEY.width * .27;
  const potY0 = chimneyY0 + FIREPLACE_CHIMNEY.depth * .27;
  const potY1 = chimneyY1 - FIREPLACE_CHIMNEY.depth * .27;
  const potTop = chimneyTop + .07 + .34;
  box(chimney, potX0, potY0, potX1, potY1, chimneyTop + .07, potTop, chimneyPotMaterial);
  box(chimney, potX0 + .045, potY0 + .045, potX1 - .045, potY1 - .045, potTop, potTop + .012, chimneySootMaterial);
  const sootCenterX = chimneyCenterX;
  box(chimney, sootCenterX - FIREPLACE_CHIMNEY.width * .27, chimneyY0 - .02, sootCenterX + FIREPLACE_CHIMNEY.width * .27, chimneyY0, .34, .60, chimneyFrameMaterial);
  box(chimney, sootCenterX - FIREPLACE_CHIMNEY.width * .21, chimneyY0 - .026, sootCenterX + FIREPLACE_CHIMNEY.width * .21, chimneyY0 - .005, .37, .57, chimneySootMaterial);
  upperGroup.add(chimney);
}
