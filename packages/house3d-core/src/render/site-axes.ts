import * as THREE from 'three';
import { plot } from '../runtime';
import { siteAxesGroup, terrainAt } from '../scene';
import { textSprite } from './primitives';
// Site coordinate axes and grade arrow, drawn next to the plot.
export const axisOrigin = new THREE.Vector3(-plot.widthAtStreet / 2 - 1.2, .08, 0);
export const coordinateAxes = new THREE.AxesHelper(2.5);
coordinateAxes.position.copy(axisOrigin);
siteAxesGroup.add(coordinateAxes);
const axisLabels: [string, THREE.Vector3, string][] = [
  ['X+', new THREE.Vector3(2.9, .15, 0), '#d44b3f'],
  ['Y+', new THREE.Vector3(0, 2.9, 0), '#32834c'],
  ['Z+', new THREE.Vector3(0, .15, 2.9), '#3278b7']
];
axisLabels.forEach(([text, offset, color]) => {
  const label = textSprite(text, null, 512, 160, 1.5, color);
  label.position.copy(axisOrigin).add(offset);
  siteAxesGroup.add(label);
});

export const gradeStart = new THREE.Vector3(-plot.widthAtStreet / 2 - .45, .06, 0);
export const gradeEnd = new THREE.Vector3(
  -plot.widthAtRear / 2 - .45,
  terrainAt(-plot.widthAtRear / 2 - .45, plot.length) + .06,
  plot.length
);
export const gradeVector = gradeEnd.clone().sub(gradeStart);
siteAxesGroup.add(new THREE.ArrowHelper(
  gradeVector.clone().normalize(),
  gradeStart,
  gradeVector.length(),
  0xe65c48,
  .7,
  .32
));
export const gradeLabel = textSprite(`Z+ bergauf · +${(plot.slope * plot.length).toFixed(2).replace('.', ',')} m`, null, 512, 160, 2.2, '#a5362b');
gradeLabel.position.copy(gradeStart).addScaledVector(gradeVector, .5);
gradeLabel.position.y += .5;
gradeLabel.position.x -= 1.1;
siteAxesGroup.add(gradeLabel);
