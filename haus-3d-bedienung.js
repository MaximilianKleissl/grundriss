function view() {
  const cellarOnly = state.mode === 'K';
  const interiorMode = state.firstPerson || (state.flight && state.flightInterior);
  [groundGroup, upperGroup].forEach(group => {
    group.traverse(object => {
      const category = object.userData.variantCategory;
      if (!category || !activeVariant[category]) return;
      object.visible = object.userData.variantId === activeVariant[category].id;
    });
  });
  plotGroup.visible = !state.plan && !cellarOnly;
  siteAxesGroup.visible = !state.plan && !state.firstPerson && !state.flight && !cellarOnly;
  ground.visible = !state.plan && !cellarOnly;
  const stairsTransition = state.flight && state.mode === 'S';
  groundGroup.visible = (stairsTransition || state.mode !== 'O') && !cellarOnly;
  upperGroup.visible = (stairsTransition || state.mode !== 'E') && !cellarOnly &&
    !(state.plan && state.mode === 'A');
  const showCellar = activeVariant.cellar.enabled && (!state.plan || cellarOnly);
  cellarGroup.visible = showCellar;
  groundCeilingGroup.visible = interiorMode && (state.mode === 'E' || state.mode === 'S');
  [groundGroup, upperGroup].forEach(group => {
    group.traverse(object => {
      if (object.userData.interiorLamp) object.visible = !state.plan;
    });
  });
  stairGroup.visible = !cellarOnly;
  const foundation = houseRoot.getObjectByName('foundation');
  if (foundation) foundation.visible = !cellarOnly && !(showCellar && !state.plan);
  [groundGroup, upperGroup, cellarGroup].forEach(group => {
    const doorSymbols = group.getObjectByName('doorSymbols');
    if (doorSymbols) doorSymbols.visible = state.plan;
    const windowPlanMarks = group.getObjectByName('windowPlanMarks');
    if (windowPlanMarks) windowPlanMarks.visible = state.plan;
    const doorLeaves = group.getObjectByName('doorLeaves');
    if (doorLeaves) doorLeaves.visible = !state.plan;
  });
  document.getElementById('doorOpeningControl').hidden = state.plan || cellarOnly || state.flight;
  [entranceGroup, terraceGroup, gardenGroup, neighborPropertiesGroup].forEach(group => {
    group.visible = !cellarOnly;
  });
  const roof = upperGroup.getObjectByName('roof');
  const ceiling = upperGroup.getObjectByName('ceiling');
  const atticCeiling = upperGroup.getObjectByName('atticCeiling');
  const hideRoofForUpperFloor = state.mode === 'O' && !state.plan && !interiorMode;
  if (roof) {
    roof.visible = state.roof && state.mode !== 'E' && state.mode !== 'S' && !state.plan && !hideRoofForUpperFloor;
  }
  if (ceiling) {
    ceiling.visible = !state.plan && !hideRoofForUpperFloor && state.mode !== 'E' &&
      (state.roof || (interiorMode && (state.mode === 'O' || state.mode === 'S')));
  }
  if (atticCeiling) {
    atticCeiling.visible = interiorMode && (state.mode === 'O' || state.mode === 'S') && !state.plan;
  }
  ['A', 'E', 'O', 'K'].forEach(key => {
    const activeFloor = state.mode === key || (state.plan && state.mode === 'A' && key === 'E');
    document.getElementById('b' + key).classList.toggle('on', activeFloor);
  });
  document.getElementById('floorSelector').hidden = state.firstPerson || state.flight;
  document.getElementById('bK').hidden = !activeVariant.cellar.enabled;
  document.getElementById('bA').hidden = state.plan;
  document.getElementById('bR').hidden = state.plan || cellarOnly;
  document.getElementById('b3D').classList.toggle('on', !state.plan && !state.firstPerson && !state.flight);
  document.getElementById('b2D').classList.toggle('on', state.plan);
  document.getElementById('bFP').classList.toggle('on', state.firstPerson);
  document.getElementById('bFlight').classList.toggle('on', state.flight);
  document.getElementById('cellarVariant').checked = activeVariant.cellar.enabled;
  document.getElementById('kitchenIslandVariant').checked = activeVariant.kitchenIsland.enabled;
  document.getElementById('houseOffsetVariant').checked = activeVariant.houseOffset.enabled;
  document.getElementById('livingRoomVariant').checked = activeVariant.livingRoom.enabled;
  document.querySelectorAll('[data-floor-plan]').forEach(button => {
    button.classList.toggle('on', button.dataset.floorPlan === activeVariant.floorPlan.id);
  });
  document.getElementById('bR').classList.toggle('on', state.roof);
  document.getElementById('bL').classList.toggle('off', state.lab);
  document.getElementById('bD').classList.toggle('off', state.dim);
  document.getElementById('bM').classList.toggle('off', measure.on);
}

const menuToggle = document.getElementById('menuToggle');
const settingsPanel = document.getElementById('ui');
menuToggle.onclick = () => {
  settingsPanel.hidden = !settingsPanel.hidden;
  const expanded = !settingsPanel.hidden;
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menuToggle.setAttribute(
    'aria-label',
    expanded ? 'Einstellungen ausblenden' : 'Einstellungen einblenden'
  );
};

['A', 'E', 'O', 'K'].forEach(key => {
  document.getElementById('b' + key).onclick = () => {
    if (state.firstPerson) exitFirstPerson();
    state.mode = key;
    if (state.plan) focusPlanFloor();
    view();
  };
});
document.getElementById('bR').onclick = () => {
  state.roof = !state.roof;
  view();
};
document.getElementById('bL').onclick = () => {
  state.lab = !state.lab;
  applyLabels();
  view();
};
document.getElementById('k').oninput = event => {
  knee = +event.target.value;
  document.getElementById('kv').textContent = String(knee).replace('.', ',');
  buildUpper();
  view();
};
document.getElementById('p').oninput = event => {
  roofTan = Math.tan(event.target.value * Math.PI / 180);
  document.getElementById('pv').textContent = event.target.value;
  buildUpper();
  view();
};

document.getElementById('bD').onclick = () => { state.dim = !state.dim; applyLabels(); view(); };

buildUpper();
view();
addEventListener('resize', () => {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  resizePlanCamera();
  ren.setSize(innerWidth, innerHeight);
});

let previousFrame = performance.now();
(function loop() {
  const now = performance.now();
  const delta = Math.min((now - previousFrame) / 1000, .05);
  previousFrame = now;

  if (state.flight) updateFlight(delta);
  if (state.firstPerson) {
    const forward = new THREE.Vector3(
      -Math.sin(firstPersonYaw),
      0,
      -Math.cos(firstPersonYaw)
    );
    const right = new THREE.Vector3(
      Math.cos(firstPersonYaw),
      0,
      -Math.sin(firstPersonYaw)
    );
    const movement = new THREE.Vector3();
    if (pressedKeys.has('w') || pressedKeys.has('arrowup')) movement.add(forward);
    if (pressedKeys.has('s') || pressedKeys.has('arrowdown')) movement.sub(forward);
    if (pressedKeys.has('d') || pressedKeys.has('arrowright')) movement.add(right);
    if (pressedKeys.has('a') || pressedKeys.has('arrowleft')) movement.sub(right);
    if (movement.lengthSq() > 0) {
      movement.normalize().multiplyScalar(1.8 * delta);
      cam.position.add(movement);
      const sitePosition = siteGroup.worldToLocal(cam.position.clone());
      sitePosition.z = THREE.MathUtils.clamp(sitePosition.z, .25, plot.length - .25);
      const halfWidth = plotWidthAt(sitePosition.z) / 2 - .25;
      sitePosition.x = THREE.MathUtils.clamp(sitePosition.x, -halfWidth, halfWidth);
      cam.position.copy(siteGroup.localToWorld(sitePosition));
      const localPosition = houseRoot.worldToLocal(cam.position.clone());
      localPosition.y = firstPersonCameraY(localPosition.x, localPosition.z);
      cam.position.copy(houseRoot.localToWorld(localPosition));
      const x = localPosition.x;
      const y = localPosition.z;
      document.getElementById('fpX').value = x.toFixed(2);
      document.getElementById('fpXRange').value = String(x);
      document.getElementById('fpY').value = y.toFixed(2);
      document.getElementById('fpYRange').value = String(y);
    }
  }

  requestAnimationFrame(loop);
  ren.render(scene, state.plan ? planCam : cam);
})();
