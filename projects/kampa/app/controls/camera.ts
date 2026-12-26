import { byId } from './dom';
import * as THREE from 'three';
import { applyLabels, firstPerson, firstPersonBaseFov, pressedKeys, state } from './state';
import { F, groundGroup, houseRoot, houseWorldYaw, upperGroup } from '@house3d/core/scene';
import { config, plot } from '../../config/runtime';
import { cam, ctl, planCam, planCtl, ren, sceneTarget, siteGroup, terrainAt } from '@house3d/core/scene';
import { stopFlight } from './flight';
import { view } from './view';
import { buildUpper } from '@house3d/core/model';
export function planFloorY() {
  if (state.mode === 'O') return F.upper.y;
  if (state.mode === 'K') return -config.cellar.depth;
  return 0;
}

export function focusPlanFloor() {
  const floorY = planFloorY();
  const target = houseRoot.localToWorld(new THREE.Vector3(plot.houseWidth / 2, floorY, plot.houseLength / 2));
  planCtl.target.copy(target);
  planCam.position.set(target.x, target.y + 18, target.z);
  planCtl.update();
}

export function setPlanMode(enabled: boolean) {
  if (state.flight) stopFlight();
  if (state.firstPerson) exitFirstPerson();
  state.plan = enabled;
  planCtl.enabled = enabled;
  ctl.enabled = !enabled && !state.firstPerson;
  ren.shadowMap.enabled = !enabled;
  if (enabled) {
    const floorY = planFloorY();
    const target = houseRoot.localToWorld(new THREE.Vector3(plot.houseWidth / 2, floorY, plot.houseLength / 2));
    planCtl.target.copy(target);
    planCam.position.set(target.x, target.y + 18, target.z);
    planCam.lookAt(planCtl.target);
    planCtl.update();
    byId('hint').textContent =
      'Ziehen = verschieben · Scrollen = zoomen · EG/OG/KG schaltet die Etage';
  } else {
    byId('hint').textContent =
      'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  }
  view();
}

export function floorPoint(x: number, y: number, height: number): THREE.Vector3 {
  return houseRoot.localToWorld(new THREE.Vector3(x, height, y));
}

export function firstPersonCameraY(x: number, y: number): number {
  const inHouse = x >= 0 && x <= plot.houseWidth && y >= 0 && y <= plot.houseLength;
  if (inHouse) return (state.mode === 'O' ? F.upper.y : 0) + 1.6;
  const sitePoint = siteGroup.worldToLocal(floorPoint(x, y, 0));
  return terrainAt(sitePoint.x, sitePoint.z) - houseRoot.position.y + 1.6;
}

export function updateFirstPersonControls(x: number, y: number, yaw: number) {
  const yawDegrees = ((THREE.MathUtils.radToDeg(yaw - houseWorldYaw) + 180) % 360 + 360) % 360 - 180;
  const values = {
    fpX: x,
    fpY: y,
    fpYaw: Math.round(yawDegrees)
  };
  Object.entries(values).forEach(([id, value]) => {
    const input = byId<HTMLInputElement>(id);
    const range = byId<HTMLInputElement>(`${id}Range`);
    input.value = String(value);
    range.value = String(value);
  });
  byId('fpYawValue').textContent = String(values.fpYaw);
}

export function updateFirstPersonView() {
  const x = Number(byId<HTMLInputElement>('fpX').value);
  const y = Number(byId<HTMLInputElement>('fpY').value);
  const yaw = Number(byId<HTMLInputElement>('fpYaw').value);
  if (![x, y, yaw].every(Number.isFinite)) return;

  cam.position.copy(floorPoint(x, y, firstPersonCameraY(x, y)));
  firstPerson.yaw = THREE.MathUtils.degToRad(yaw) + houseWorldYaw;
  firstPerson.pitch = 0;
  cam.rotation.set(firstPerson.pitch, firstPerson.yaw, 0, 'YXZ');
}

export function setFirstPersonZoom(zoom: number) {
  state.zoom = THREE.MathUtils.clamp(zoom, .5, 3);
  cam.fov = firstPersonBaseFov / state.zoom;
  cam.updateProjectionMatrix();
  byId<HTMLInputElement>('fpZoom').value = String(state.zoom);
  byId('fpZoomValue').textContent = state.zoom.toFixed(1).replace('.', ',');
}

export function enterFirstPerson(roomId: string) {
  if (state.flight) stopFlight();
  const viewConfig = config.interiorViews[roomId];
  if (!viewConfig) return;

  state.plan = false;
  planCtl.enabled = false;
  ren.shadowMap.enabled = true;
  state.firstPerson = true;
  state.mode = viewConfig.floor === 'upper' ? 'O' : 'E';
  const position = floorPoint(viewConfig.x, viewConfig.y, firstPersonCameraY(viewConfig.x, viewConfig.y));

  cam.position.copy(position);
  firstPerson.yaw = THREE.MathUtils.degToRad(viewConfig.yaw) + houseWorldYaw;
  firstPerson.pitch = 0;
  cam.rotation.set(firstPerson.pitch, firstPerson.yaw, 0, 'YXZ');
  ctl.enabled = false;
  state.roof = false;
  setFirstPersonZoom(1);

  groundGroup.visible = viewConfig.floor === 'ground';
  upperGroup.visible = viewConfig.floor === 'upper';
  const roof = upperGroup.getObjectByName('roof');
  if (roof) roof.visible = false;
  byId('fpPanel').hidden = false;
  byId('bFP').classList.add('on');
  updateFirstPersonControls(viewConfig.x, viewConfig.y, firstPerson.yaw);
  byId('hint').textContent =
    'Klicken = Maussteuerung · WASD/Pfeiltasten = innen & außen laufen · Esc = Maus loslassen';
  view();
}

export function exitFirstPerson() {
  state.firstPerson = false;
  state.plan = false;
  planCtl.enabled = false;
  ren.shadowMap.enabled = true;
  state.mode = 'A';
  state.roof = true;
  cam.position.set(sceneTarget.x + 23, sceneTarget.y + 20, sceneTarget.z - 24);
  ctl.target.copy(sceneTarget);
  ctl.enabled = true;
  ctl.update();
  cam.fov = 45;
  cam.updateProjectionMatrix();
  byId('fpPanel').hidden = true;
  byId('bFP').classList.remove('on');
  byId('hint').textContent =
    'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  buildUpper();
  applyLabels();
  view();
}

byId('bFP').onclick = () => {
  if (!state.firstPerson) {
    enterFirstPerson(byId<HTMLSelectElement>('fpRoom').value);
  }
};
byId('b3D').onclick = () => setPlanMode(false);
byId('b2D').onclick = () => setPlanMode(true);

byId('fpRoom').onchange = event => {
  enterFirstPerson((event.target as HTMLSelectElement).value);
};

byId('fpZoom').addEventListener('input', event => {
  setFirstPersonZoom(Number((event.target as HTMLInputElement).value));
});

['fpX', 'fpY', 'fpYaw'].forEach(id => {
  const input = byId<HTMLInputElement>(id);
  const range = byId<HTMLInputElement>(`${id}Range`);
  const sync = (source: HTMLInputElement) => {
    const value = Number(source.value);
    if (!Number.isFinite(value)) return;
    input.value = String(value);
    range.value = String(value);
    if (id === 'fpYaw') byId('fpYawValue').textContent = String(value);
    if (state.firstPerson) updateFirstPersonView();
  };
  input.addEventListener('input', () => sync(input));
  range.addEventListener('input', () => sync(range));
});

ren.domElement.addEventListener('click', () => {
  if (state.firstPerson && document.pointerLockElement !== ren.domElement) {
    ren.domElement.requestPointerLock();
  }
});

ren.domElement.addEventListener('wheel', event => {
  if (!state.firstPerson) return;
  event.preventDefault();
  setFirstPersonZoom(state.zoom + (event.deltaY < 0 ? .1 : -.1));
}, { passive: false });

ren.domElement.addEventListener('touchstart', event => {
  if (!state.firstPerson || event.touches.length !== 2) return;
  firstPerson.pinchDistance = Math.hypot(
    event.touches[0].clientX - event.touches[1].clientX,
    event.touches[0].clientY - event.touches[1].clientY
  );
}, { passive: true });

ren.domElement.addEventListener('touchmove', event => {
  if (!state.firstPerson || event.touches.length !== 2 || firstPerson.pinchDistance === null) return;
  event.preventDefault();
  const nextDistance = Math.hypot(
    event.touches[0].clientX - event.touches[1].clientX,
    event.touches[0].clientY - event.touches[1].clientY
  );
  setFirstPersonZoom(state.zoom + (nextDistance - firstPerson.pinchDistance) / 150);
  firstPerson.pinchDistance = nextDistance;
}, { passive: false });

ren.domElement.addEventListener('touchend', event => {
  if (event.touches.length < 2) firstPerson.pinchDistance = null;
});

document.addEventListener('mousemove', event => {
  if (!state.firstPerson || document.pointerLockElement !== ren.domElement) return;
  firstPerson.yaw -= event.movementX * 0.002;
  firstPerson.pitch -= event.movementY * 0.002;
  firstPerson.pitch = THREE.MathUtils.clamp(firstPerson.pitch, -1.35, 1.35);
  cam.rotation.set(firstPerson.pitch, firstPerson.yaw, 0, 'YXZ');
  byId<HTMLInputElement>('fpYaw').value = String(Math.round(
    THREE.MathUtils.radToDeg(firstPerson.yaw - houseWorldYaw)
  ));
  byId<HTMLInputElement>('fpYawRange').value = byId<HTMLInputElement>('fpYaw').value;
  byId('fpYawValue').textContent = byId<HTMLInputElement>('fpYaw').value;
});

addEventListener('keydown', event => {
  if (!state.firstPerson) return;
  pressedKeys.add(event.key.toLowerCase());
  if (event.key === 'Escape') pressedKeys.clear();
});

addEventListener('keyup', event => {
  pressedKeys.delete(event.key.toLowerCase());
});
