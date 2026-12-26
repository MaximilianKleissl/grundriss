import { byId } from './dom';
import * as THREE from 'three';
import { siteGroup } from '@house3d/core/scene';
import { applyDoorOpening as applyHouseDoorOpening } from '@house3d/core/model';

export const state = {
  dim: false,
  roof: true,
  lab: false,
  mode: 'A',
  firstPerson: false,
  plan: false,
  zoom: 1,
  flight: false,
  flightInterior: false
};
export const firstPerson = {
  yaw: 0,
  pitch: 0,
  pinchDistance: null as number | null
};
export const doorState = {
  openingDegrees: 0,
  groundActuators: [] as Array<(amount: number) => void>,
  upperActuators: [] as Array<(amount: number) => void>
};
export const pressedKeys = new Set();
export const firstPersonBaseFov = 75;

export function applyLabels() {
  siteGroup.traverse(object => {
    if (object.userData.label) object.visible = state.lab;
    if (object.userData.dim) object.visible = state.dim;
  });
}

export function applyDoorOpening() {
  applyHouseDoorOpening(doorState.openingDegrees / 90);
}

export function setDoorOpening(degrees: number) {
  doorState.openingDegrees = THREE.MathUtils.clamp(degrees, 0, 90);
  byId('doorOpeningValue').textContent = String(doorState.openingDegrees);
  byId<HTMLInputElement>('doorOpening').value = String(doorState.openingDegrees);
  applyDoorOpening();
}

byId<HTMLInputElement>('doorOpening').addEventListener('input', event => {
  setDoorOpening(Number((event.target as HTMLInputElement).value));
});
