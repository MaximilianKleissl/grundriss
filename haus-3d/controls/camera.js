function planFloorY() {
  if (state.mode === 'O') return F.upper.y;
  if (state.mode === 'K') return -config.siteFeatures.cellar.depth;
  return 0;
}

function focusPlanFloor() {
  const floorY = planFloorY();
  const target = houseRoot.localToWorld(new THREE.Vector3(plot.houseWidth / 2, floorY, plot.houseLength / 2));
  planCtl.target.copy(target);
  planCam.position.set(target.x, target.y + 18, target.z);
  planCtl.update();
}

function setPlanMode(enabled) {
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
    document.getElementById('hint').textContent =
      'Ziehen = verschieben · Scrollen = zoomen · EG/OG/KG schaltet die Etage';
  } else {
    document.getElementById('hint').textContent =
      'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  }
  view();
}

function floorPoint(factor, x, y, height) {
  return houseRoot.localToWorld(new THREE.Vector3(
    (x - factor.ox) / factor.s,
    height,
    (y - factor.oy) / factor.s
  ));
}

function updateFirstPersonControls(x, y, yaw) {
  const factor = state.mode === 'O' ? F.upper : F.ground;
  const yawDegrees = ((THREE.MathUtils.radToDeg(yaw - houseWorldYaw) + 180) % 360 + 360) % 360 - 180;
  const values = {
    fpX: (x - factor.ox) / factor.s,
    fpY: (y - factor.oy) / factor.s,
    fpYaw: Math.round(yawDegrees)
  };
  Object.entries(values).forEach(([id, value]) => {
    const input = document.getElementById(id);
    const range = document.getElementById(`${id}Range`);
    input.value = String(value);
    range.value = String(value);
  });
  document.getElementById('fpYawValue').textContent = String(values.fpYaw);
}

function updateFirstPersonView() {
  const factor = state.mode === 'O' ? F.upper : F.ground;
  const floorHeight = state.mode === 'O' ? F.upper.y : 0;
  const x = Number(document.getElementById('fpX').value);
  const y = Number(document.getElementById('fpY').value);
  const yaw = Number(document.getElementById('fpYaw').value);
  if (![x, y, yaw].every(Number.isFinite)) return;

  cam.position.copy(floorPoint(
    factor,
    factor.ox + x * factor.s,
    factor.oy + y * factor.s,
    floorHeight + 1.6
  ));
  firstPersonYaw = THREE.MathUtils.degToRad(yaw) + houseWorldYaw;
  firstPersonPitch = 0;
  cam.rotation.set(firstPersonPitch, firstPersonYaw, 0, 'YXZ');
}

function setFirstPersonZoom(zoom) {
  state.zoom = THREE.MathUtils.clamp(zoom, .5, 3);
  cam.fov = firstPersonBaseFov / state.zoom;
  cam.updateProjectionMatrix();
  document.getElementById('fpZoom').value = String(state.zoom);
  document.getElementById('fpZoomValue').textContent = state.zoom.toFixed(1).replace('.', ',');
}

function enterFirstPerson(roomId) {
  const viewConfig = config.interiorViews[roomId];
  if (!viewConfig) return;

  state.plan = false;
  planCtl.enabled = false;
  ren.shadowMap.enabled = true;
  state.firstPerson = true;
  state.mode = viewConfig.floor === 'upper' ? 'O' : 'E';
  const factor = viewConfig.floor === 'upper' ? F.upper : F.ground;
  const floorHeight = viewConfig.floor === 'upper' ? F.upper.y : 0;
  const position = floorPoint(factor, viewConfig.x, viewConfig.y, floorHeight + 1.6);

  cam.position.copy(position);
  firstPersonYaw = THREE.MathUtils.degToRad(viewConfig.yaw) + houseWorldYaw;
  firstPersonPitch = 0;
  cam.rotation.set(firstPersonPitch, firstPersonYaw, 0, 'YXZ');
  ctl.enabled = false;
  state.roof = false;
  setFirstPersonZoom(1);

  groundGroup.visible = viewConfig.floor === 'ground';
  upperGroup.visible = viewConfig.floor === 'upper';
  const roof = upperGroup.getObjectByName('roof');
  if (roof) roof.visible = false;
  document.getElementById('fpPanel').hidden = false;
  document.getElementById('bFP').classList.add('on');
  updateFirstPersonControls(viewConfig.x, viewConfig.y, firstPersonYaw);
  document.getElementById('hint').textContent =
    'Klicken = Maussteuerung · WASD/ Pfeiltasten = laufen · Esc = Maus loslassen';
  view();
}

function exitFirstPerson() {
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
  document.getElementById('fpPanel').hidden = true;
  document.getElementById('bFP').classList.remove('on');
  document.getElementById('hint').textContent =
    'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  buildUpper();
  view();
}

document.getElementById('bFP').onclick = () => {
  if (!state.firstPerson) {
    enterFirstPerson(document.getElementById('fpRoom').value);
  }
};
document.getElementById('b3D').onclick = () => setPlanMode(false);
document.getElementById('b2D').onclick = () => setPlanMode(true);

document.getElementById('fpRoom').onchange = event => {
  enterFirstPerson(event.target.value);
};

document.getElementById('fpZoom').addEventListener('input', event => {
  setFirstPersonZoom(Number(event.target.value));
});

['fpX', 'fpY', 'fpYaw'].forEach(id => {
  const input = document.getElementById(id);
  const range = document.getElementById(`${id}Range`);
  const sync = source => {
    const value = Number(source.value);
    if (!Number.isFinite(value)) return;
    input.value = String(value);
    range.value = String(value);
    if (id === 'fpYaw') document.getElementById('fpYawValue').textContent = String(value);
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
  pinchDistance = Math.hypot(
    event.touches[0].clientX - event.touches[1].clientX,
    event.touches[0].clientY - event.touches[1].clientY
  );
}, { passive: true });

ren.domElement.addEventListener('touchmove', event => {
  if (!state.firstPerson || event.touches.length !== 2 || pinchDistance === null) return;
  event.preventDefault();
  const nextDistance = Math.hypot(
    event.touches[0].clientX - event.touches[1].clientX,
    event.touches[0].clientY - event.touches[1].clientY
  );
  setFirstPersonZoom(state.zoom + (nextDistance - pinchDistance) / 150);
  pinchDistance = nextDistance;
}, { passive: false });

ren.domElement.addEventListener('touchend', event => {
  if (event.touches.length < 2) pinchDistance = null;
});

document.addEventListener('mousemove', event => {
  if (!state.firstPerson || document.pointerLockElement !== ren.domElement) return;
  firstPersonYaw -= event.movementX * 0.002;
  firstPersonPitch -= event.movementY * 0.002;
  firstPersonPitch = THREE.MathUtils.clamp(firstPersonPitch, -1.35, 1.35);
  cam.rotation.set(firstPersonPitch, firstPersonYaw, 0, 'YXZ');
  document.getElementById('fpYaw').value = String(Math.round(
    THREE.MathUtils.radToDeg(firstPersonYaw - houseWorldYaw)
  ));
  document.getElementById('fpYawRange').value = document.getElementById('fpYaw').value;
  document.getElementById('fpYawValue').textContent = document.getElementById('fpYaw').value;
});

addEventListener('keydown', event => {
  if (!state.firstPerson) return;
  pressedKeys.add(event.key.toLowerCase());
  if (event.key === 'Escape') pressedKeys.clear();
});

addEventListener('keyup', event => {
  pressedKeys.delete(event.key.toLowerCase());
});
