import * as THREE from 'three';
import { config, plot } from '../../haus-3d';
import { F, houseRoot, outerWallMaterial, roofMaterial, wallMaterial } from '../01-grundstueck';
import { box } from './primitives';
import { state } from '../controls/state';
// Roof geometry parameters (knee/roofTan are adjustable via the UI), the
// ground-floor ceiling slab and the upper-floor roof/ceiling assembly.
export let knee = 2.2;
export let roofTan = Math.tan(Math.PI / 7.2);
export function setRoofKnee(value) {
  knee = value;
}
export function setRoofSlopeDegrees(degrees) {
  roofTan = Math.tan(degrees * Math.PI / 180);
}
export const upperRoofHeight = x =>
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

export function buildUpperRoof(upperGroup) {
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
  ceiling.visible = state.roof;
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
  roof.visible = state.roof;
  upperGroup.add(roof);
}
