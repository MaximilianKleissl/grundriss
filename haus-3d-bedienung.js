const state = { dim: false, roof: true, lab: false, mode: 'A', firstPerson: false, plan: false, zoom: 1 };
let firstPersonYaw = 0;
let firstPersonPitch = 0;
const pressedKeys = new Set();
const firstPersonBaseFov = 75;
let pinchDistance = null;

function applyLabels() {
  siteGroup.traverse(object => {
    if (object.userData.label) object.visible = state.lab;
    if (object.userData.dim) object.visible = state.dim;
  });
}

function applyDoorOpening() {
  const amount = doorOpeningDegrees / 90;
  [...groundDoorActuators, ...upperDoorActuators].forEach(update => update(amount));
}

function setDoorOpening(degrees) {
  doorOpeningDegrees = THREE.MathUtils.clamp(degrees, 0, 90);
  document.getElementById('doorOpeningValue').textContent = String(doorOpeningDegrees);
  document.getElementById('doorOpening').value = String(doorOpeningDegrees);
  applyDoorOpening();
}

function applyHouseVariant(type, variantId) {
  const options = config.variants[type];
  if (!options) throw new Error(`Unbekannte Variantenkategorie: ${type}`);
  const nextVariant = options.find(variant => variant.id === variantId);
  if (!nextVariant) throw new Error(`Unbekannte Hausvariante: ${variantId}`);
  if (nextVariant.id === activeVariant[type].id) return;
  if (type === 'kitchenIsland' || type === 'beachVolleyball') {
    activeVariant = { ...activeVariant, [type]: nextVariant };
    return;
  }

  const nextGarage = type === 'garage' ? nextVariant : activeVariant.garage;
  const nextCellar = type === 'cellar' ? nextVariant : activeVariant.cellar;
  const baseEndZ = plot.length - plot.rearSetback - config.siteFeatures.garage.depth;
  const previousEndZ = baseEndZ + activeVariant.garage.houseShiftZ;
  const nextEndZ = baseEndZ + nextGarage.houseShiftZ;
  const deltaZ = nextEndZ - previousEndZ;
  const delta = new THREE.Vector3(
    (plotWidthAt(nextEndZ) - plotWidthAt(previousEndZ)) / 2,
    plot.slope * deltaZ + nextCellar.exposedHeight - activeVariant.cellar.exposedHeight,
    deltaZ
  );
  houseRoot.position.add(delta);
  [entranceGroup, terraceGroup, terraceBed, garageGroup].forEach(group => group.position.add(delta));
  if (garageDrivewayGroup) garageDrivewayGroup.position.add(delta);
  const entranceGroundHeight = plot.slope * entranceGroup.position.z + .02;
  const updatedStepRise = Math.max(
    0,
    (houseRoot.position.y - entranceGroundHeight) / stepCount
  );
  entranceStepMeshes.forEach(({ stepMesh, treadMesh, index }) => {
    stepMesh.scale.y = stepRise > 0 ? updatedStepRise / stepRise : 1;
    stepMesh.position.y = -(index + .5) * updatedStepRise;
    treadMesh.position.y = -index * updatedStepRise - stepTreadThickness / 2 + .005;
  });
  terracePosts.forEach(({ mesh, x, z, initialHeight }) => {
    const siteZ = terraceGroup.position.z - Math.sin(houseYaw) * x + Math.cos(houseYaw) * z;
    const groundHeight = plot.slope * siteZ + .02;
    const deckBottom = houseRoot.position.y - .14;
    const postHeight = deckBottom - groundHeight;
    mesh.scale.y = postHeight / initialHeight;
    mesh.position.y = (groundHeight + deckBottom) / 2 - houseRoot.position.y;
  });
  terraceStepMeshes.forEach(({ stepMesh, treadMesh, index }) => {
    const siteZ = terraceGroup.position.z -
      Math.sin(houseYaw) * terraceConfig.width / 2 +
      Math.cos(houseYaw) * terraceStepMidLocalZ;
    const groundHeight = plot.slope * siteZ + .02;
    const deckTop = terraceGroup.position.y + .025;
    const updatedStepRise = Math.max(0, (deckTop - groundHeight) / terraceStepCount);
    stepMesh.scale.y = terraceStepRise > 0 ? updatedStepRise / terraceStepRise : 1;
    stepMesh.position.y = .025 - (index + .5) * updatedStepRise;
    treadMesh.position.y = .025 - index * updatedStepRise -
      terraceStepTreadThickness / 2 + .005;
  });
  if (garageDrivewayGroup && garageDrivewaySurface) {
    const centerZ = garageDrivewayGroup.position.z;
    const startX = garageGroup.position.x + config.siteFeatures.garage.width / 2;
    const endX = plotWidthAt(centerZ) / 2 - plot.walkwayWidth;
    const length = Math.max(0, endX - startX);
    const startY = houseRoot.position.y;
    const endY = plot.slope * centerZ + .02;
    garageDrivewaySurface.scale.x = length / garageDrivewaySurface.geometry.parameters.width;
    garageDrivewaySurface.position.x = length / 2;
    garageDrivewayGroup.position.set(startX, (startY + endY) / 2 - .06, centerZ);
    garageDrivewayGroup.rotation.z = Math.atan((endY - startY) / length);
  }
  activeVariant = { ...activeVariant, [type]: nextVariant };

  const foundation = houseRoot.getObjectByName('foundation');
  if (foundation) {
    const position = foundation.geometry.attributes.position;
    const foundationOffset = nextCellar.exposedHeight;
    position.setY(4, foundationBottomAtLocalZ0 - foundationOffset);
    position.setY(5, foundationBottomAtLocalZ0 - foundationOffset);
    position.setY(6, foundationBottomAtLocalZEnd - foundationOffset);
    position.setY(7, foundationBottomAtLocalZEnd - foundationOffset);
    position.needsUpdate = true;
    foundation.geometry.computeVertexNormals();
    foundation.geometry.computeBoundingBox();
    foundation.geometry.computeBoundingSphere();
  }

  garageGroup.visible = nextGarage.enabled;
  if (garageDrivewayGroup) garageDrivewayGroup.visible = nextGarage.enabled;
  groundGroup.traverse(object => {
    if (object.userData.garageAccess) object.visible = nextGarage.enabled;
    if (object.userData.garageClosure) object.visible = !nextGarage.enabled;
  });
  if (!nextCellar.enabled && state.mode === 'K') state.mode = 'A';
  const worldDelta = delta.clone().applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    siteGroup.rotation.y
  );
  sunTarget.position.add(worldDelta);
  updateLighting();
}

function view() {
  const cellarOnly = state.mode === 'K';
  groundGroup.traverse(object => {
    if (object.userData.variantCategory === 'kitchenIsland') {
      object.visible = object.userData.variantId === activeVariant.kitchenIsland.id;
    }
  });
  plotGroup.visible = !state.plan && !cellarOnly;
  siteAxesGroup.visible = !state.plan && !state.firstPerson && !cellarOnly;
  ground.visible = !state.plan && !cellarOnly;
  groundGroup.visible = state.mode !== 'O' && !cellarOnly;
  upperGroup.visible = state.mode !== 'E' && !cellarOnly &&
    !(state.plan && state.mode === 'A');
  const showCellar = activeVariant.cellar.enabled && (!state.plan || cellarOnly);
  cellarGroup.visible = showCellar;
  groundCeilingGroup.visible = state.firstPerson && state.mode === 'E';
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
  document.getElementById('doorOpeningControl').hidden = state.plan || cellarOnly;
  garageGroup.visible = activeVariant.garage.enabled && !cellarOnly;
  if (garageDrivewayGroup) garageDrivewayGroup.visible = activeVariant.garage.enabled && !cellarOnly;
  beachVolleyballGroup.visible = activeVariant.beachVolleyball.enabled && !cellarOnly;
  [entranceGroup, terraceGroup, gardenGroup, neighborPropertiesGroup].forEach(group => {
    group.visible = !cellarOnly;
  });
  const roof = upperGroup.getObjectByName('roof');
  const ceiling = upperGroup.getObjectByName('ceiling');
  const atticCeiling = upperGroup.getObjectByName('atticCeiling');
  const garageRoof = siteGroup.getObjectByName('garageRoof');
  const hideRoofForUpperFloor = state.mode === 'O' && !state.plan && !state.firstPerson;
  if (roof) {
    roof.visible = state.roof && state.mode !== 'E' && !state.plan && !hideRoofForUpperFloor;
  }
  if (ceiling) {
    ceiling.visible = !state.plan && !hideRoofForUpperFloor && state.mode !== 'E' &&
      (state.roof || (state.firstPerson && state.mode === 'O'));
  }
  if (atticCeiling) {
    atticCeiling.visible = state.firstPerson && state.mode === 'O' && !state.plan;
  }
  if (garageRoof) {
    garageRoof.visible = state.roof && state.mode !== 'E' && !state.plan &&
      !hideRoofForUpperFloor;
  }
  ['A', 'E', 'O', 'K'].forEach(key => {
    const activeFloor = state.mode === key || (state.plan && state.mode === 'A' && key === 'E');
    document.getElementById('b' + key).classList.toggle('on', activeFloor);
  });
  document.getElementById('floorSelector').hidden = state.firstPerson;
  document.getElementById('bK').hidden = !activeVariant.cellar.enabled;
  document.getElementById('bA').hidden = state.plan;
  document.getElementById('bR').hidden = state.plan || cellarOnly;
  document.getElementById('b3D').classList.toggle('on', !state.plan && !state.firstPerson);
  document.getElementById('b2D').classList.toggle('on', state.plan);
  document.getElementById('bFP').classList.toggle('on', state.firstPerson);
  document.getElementById('garageVariant').checked = activeVariant.garage.enabled;
  document.getElementById('cellarVariant').checked = activeVariant.cellar.enabled;
  document.getElementById('kitchenIslandVariant').checked = activeVariant.kitchenIsland.enabled;
  document.getElementById('beachVolleyballVariant').checked =
    activeVariant.beachVolleyball.enabled;
  document.getElementById('bR').classList.toggle('on', state.roof);
  document.getElementById('bL').classList.toggle('off', state.lab);
  document.getElementById('bD').classList.toggle('off', state.dim);
  document.getElementById('bM').classList.toggle('off', measure.on);
}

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
function setVariantEnabled(type, enabled) {
  const variant = config.variants[type].find(option => option.enabled === enabled);
  if (!variant) throw new Error(`Keine ${type}-Variante für enabled=${enabled}`);

  applyHouseVariant(type, variant.id);
  if (state.plan) focusPlanFloor();
  if (state.firstPerson) updateFirstPersonView();
  view();
}

document.getElementById('garageVariant').addEventListener('change', event => {
  setVariantEnabled('garage', event.currentTarget.checked);
});
document.getElementById('cellarVariant').addEventListener('change', event => {
  setVariantEnabled('cellar', event.currentTarget.checked);
});
document.getElementById('kitchenIslandVariant').addEventListener('change', event => {
  setVariantEnabled('kitchenIsland', event.currentTarget.checked);
});
document.getElementById('beachVolleyballVariant').addEventListener('change', event => {
  setVariantEnabled('beachVolleyball', event.currentTarget.checked);
});

document.getElementById('fpRoom').onchange = event => {
  enterFirstPerson(event.target.value);
};

document.getElementById('fpZoom').addEventListener('input', event => {
  setFirstPersonZoom(Number(event.target.value));
});

document.getElementById('doorOpening').addEventListener('input', event => {
  setDoorOpening(Number(event.target.value));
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

const saveViewButton = document.getElementById('saveView');
saveViewButton.onclick = async () => {
  saveViewButton.disabled = true;
  try {
    const blob = await renderPng(state.plan ? planCam : cam);
    const link = document.createElement('a');
    const objectUrl = URL.createObjectURL(blob);
    link.href = objectUrl;
    const floorName = state.plan && state.mode === 'A'
      ? 'EG'
      : { A: 'Alles', E: 'EG', O: 'OG', K: 'KG' }[state.mode];
    const viewName = state.firstPerson
      ? `Innenansicht-${document.getElementById('fpRoom').value}`
      : `${state.plan ? 'Grundriss' : '3D'}-${floorName}`;
    link.download = `${viewName}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch (error) {
    console.error('Die aktuelle Ansicht konnte nicht gespeichert werden.', error);
    window.alert('Die aktuelle Ansicht konnte nicht gespeichert werden.');
  } finally {
    saveViewButton.disabled = false;
  }
};

function renderPng(camera) {
  ren.render(scene, camera);
  return new Promise((resolve, reject) => {
    ren.domElement.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Ein Bild konnte nicht erstellt werden.'));
    }, 'image/png');
  });
}

document.getElementById('bExport').onclick = async event => {
  const exportButton = event.currentTarget;
  const exportStatus = document.getElementById('exportStatus');
  const settingsPanel = document.getElementById('ui');
  const fpPanel = document.getElementById('fpPanel');
  const fpButton = document.getElementById('bFP');
  const hint = document.getElementById('hint');
  const previous = {
    state: { ...state },
    firstPersonYaw,
    firstPersonPitch,
    cameraPosition: cam.position.clone(),
    cameraQuaternion: cam.quaternion.clone(),
    cameraUp: cam.up.clone(),
    cameraFov: cam.fov,
    cameraZoom: cam.zoom,
    planCameraPosition: planCam.position.clone(),
    planCameraQuaternion: planCam.quaternion.clone(),
    planCameraUp: planCam.up.clone(),
    planCameraZoom: planCam.zoom,
    controlsTarget: ctl.target.clone(),
    planControlsTarget: planCtl.target.clone(),
    controlsEnabled: ctl.enabled,
    planControlsEnabled: planCtl.enabled,
    shadowMapEnabled: ren.shadowMap.enabled,
    settingsInert: settingsPanel.inert,
    fpPanelHidden: fpPanel.hidden,
    fpButtonOn: fpButton.classList.contains('on'),
    hintText: hint.textContent,
    fpInputs: ['fpX', 'fpXRange', 'fpY', 'fpYRange', 'fpYaw', 'fpYawRange', 'fpYawValue', 'fpZoom', 'fpZoomValue']
      .map(id => [id, document.getElementById(id).value ?? document.getElementById(id).textContent]),
    pressedKeys: [...pressedKeys],
    measureOn: measure.on,
    measureVisibility: measure.items.map(item => item.visible),
  };
  exportButton.disabled = true;
  exportStatus.hidden = false;
  settingsPanel.inert = true;
  pressedKeys.clear();

  try {
    if (typeof JSZip === 'undefined') {
      throw new Error('Das ZIP-Modul konnte nicht geladen werden. Bitte Internetverbindung prüfen.');
    }

    const zip = new JSZip();
    state.firstPerson = false;
    state.plan = false;
    state.mode = 'A';
    state.roof = true;
    state.lab = false;
    state.dim = false;
    fpPanel.hidden = true;
    fpButton.classList.remove('on');
    hint.textContent = 'Export wird erstellt …';
    measure.on = false;
    measure.items.forEach(item => { item.visible = false; });
    applyLabels();

    ctl.enabled = true;
    planCtl.enabled = false;
    ren.shadowMap.enabled = true;
    cam.up.set(0, 1, 0);
    cam.fov = 45;
    cam.zoom = 1;
    cam.updateProjectionMatrix();
    view();
    const frontDirection = new THREE.Vector3(0, 0, -1)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), siteGroup.rotation.y);
    const drivewayDirection = new THREE.Vector3(1, 0, 0)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), siteGroup.rotation.y);
    const perspectives = [
      {
        filename: '01-gesamtansicht.png',
        offset: new THREE.Vector3(23, 20, -24),
      },
      {
        filename: '02-zufahrt-und-strasse.png',
        offset: frontDirection.clone().multiplyScalar(24).add(new THREE.Vector3(0, 13, 0)),
      },
      {
        filename: '03-terrasse-und-garten.png',
        offset: frontDirection.clone().negate().multiplyScalar(24)
          .add(new THREE.Vector3(0, 13, 0)),
      },
      {
        filename: '04-seitenansicht-zufahrt.png',
        offset: drivewayDirection.clone().multiplyScalar(25).add(new THREE.Vector3(0, 12, 0)),
      },
      {
        filename: '05-seitenansicht-terrasse.png',
        offset: drivewayDirection.clone().negate().multiplyScalar(25)
          .add(new THREE.Vector3(0, 12, 0)),
      },
      {
        filename: '06-vogelperspektive.png',
        offset: new THREE.Vector3(1, 34, 1),
      },
    ];
    for (const { filename, offset } of perspectives) {
      cam.position.copy(sceneTarget).add(offset);
      ctl.target.copy(sceneTarget);
      ctl.update();
      exportStatus.textContent =
        `Erzeuge ${filename.replaceAll('-', ' ').replace('.png', '')} …`;
      zip.file(filename, await renderPng(cam));
    }

    const floors = [
      ['E', '07-grundriss-eg.png'],
      ['O', '08-grundriss-og.png'],
      ...(activeVariant.cellar.enabled ? [['K', '09-grundriss-kg.png']] : []),
    ];
    state.plan = true;
    ctl.enabled = false;
    planCtl.enabled = true;
    ren.shadowMap.enabled = false;
    planCam.zoom = 1;
    planCam.updateProjectionMatrix();
    for (const [mode, filename] of floors) {
      state.mode = mode;
      view();
      focusPlanFloor();
      exportStatus.textContent = `Erzeuge ${filename.replaceAll('-', ' ').replace('.png', '')} …`;
      zip.file(filename, await renderPng(planCam));
    }

    const alternateRooms = new Set([
      'wohnen',
      'kueche',
      'schlafzimmer',
      'badOg',
      'kind1',
      'kind2',
    ]);
    let interiorFileNumber = activeVariant.cellar.enabled ? 10 : 9;
    for (const [roomId, roomView] of Object.entries(config.interiorViews)) {
      enterFirstPerson(roomId);
      const roomName = roomId.toLowerCase();
      const firstFilename =
        `${String(interiorFileNumber++).padStart(2, '0')}-innen-${roomName}-blick-1.png`;
      exportStatus.textContent = `Erzeuge Innenansicht ${roomName} …`;
      zip.file(firstFilename, await renderPng(cam));

      if (alternateRooms.has(roomId)) {
        firstPersonYaw += Math.PI;
        cam.rotation.set(firstPersonPitch, firstPersonYaw, 0, 'YXZ');
        updateFirstPersonControls(roomView.x, roomView.y, firstPersonYaw);
        const secondFilename =
          `${String(interiorFileNumber++).padStart(2, '0')}-innen-${roomName}-blick-2.png`;
        exportStatus.textContent = `Erzeuge zweite Innenansicht ${roomName} …`;
        zip.file(secondFilename, await renderPng(cam));
      }
    }

    exportStatus.textContent = 'Erstelle ZIP-Datei …';
    const archive = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(archive);
    const link = document.createElement('a');
    link.href = url;
    link.download = `haus-bilder-${new Date().toISOString().slice(0, 10)}.zip`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    exportStatus.textContent = 'ZIP-Datei wurde heruntergeladen.';
  } catch (error) {
    console.error('Bilder-Export fehlgeschlagen:', error);
    exportStatus.textContent = `Export fehlgeschlagen: ${
      error instanceof Error ? error.message : String(error)
    }`;
  } finally {
    Object.assign(state, previous.state);
    firstPersonYaw = previous.firstPersonYaw;
    firstPersonPitch = previous.firstPersonPitch;
    cam.position.copy(previous.cameraPosition);
    cam.quaternion.copy(previous.cameraQuaternion);
    cam.up.copy(previous.cameraUp);
    cam.fov = previous.cameraFov;
    cam.zoom = previous.cameraZoom;
    cam.updateProjectionMatrix();
    planCam.position.copy(previous.planCameraPosition);
    planCam.quaternion.copy(previous.planCameraQuaternion);
    planCam.up.copy(previous.planCameraUp);
    planCam.zoom = previous.planCameraZoom;
    planCam.updateProjectionMatrix();
    ctl.target.copy(previous.controlsTarget);
    planCtl.target.copy(previous.planControlsTarget);
    ctl.enabled = previous.controlsEnabled;
    planCtl.enabled = previous.planControlsEnabled;
    ren.shadowMap.enabled = previous.shadowMapEnabled;
    pressedKeys.clear();
    previous.pressedKeys.forEach(key => pressedKeys.add(key));
    measure.on = previous.measureOn;
    measure.items.forEach((item, index) => {
      item.visible = previous.measureVisibility[index];
    });
    applyLabels();
    view();
    fpPanel.hidden = previous.fpPanelHidden;
    fpButton.classList.toggle('on', previous.fpButtonOn);
    hint.textContent = previous.hintText;
    previous.fpInputs.forEach(([id, value]) => {
      const input = document.getElementById(id);
      if (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) {
        input.value = value;
      } else {
        input.textContent = value;
      }
    });
    settingsPanel.inert = previous.settingsInert;
    exportButton.disabled = false;
  }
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

['seasonDay', 'dayTime', 'sunStrength', 'ambientStrength', 'exposure'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateLighting);
});
updateLighting();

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

const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2(), tip = document.getElementById('tip');
const measure = { on: false, points: [], items: [] };
function pickAt(event) {
  const r = ren.domElement.getBoundingClientRect();
  pointer.set((event.clientX - r.left) / r.width * 2 - 1, -(event.clientY - r.top) / r.height * 2 + 1);
  raycaster.setFromCamera(pointer, state.plan ? planCam : cam);
  return raycaster.intersectObjects(
    [groundGroup, upperGroup, stairGroup, cellarGroup].filter(g => g.visible),
    true
  )
    .find(h => h.object.isMesh && h.object.material !== windowGlassMaterial);
}
function clearMeasure() { measure.items.forEach(o => scene.remove(o)); measure.items = []; measure.points = []; }
function addMeasurePoint(p) {
  if (measure.points.length >= 2) clearMeasure();
  measure.points.push(p.clone());
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 12), new THREE.MeshBasicMaterial({ color: 0xd9480f, depthTest: false }));
  dot.position.copy(p); dot.renderOrder = 10; scene.add(dot); measure.items.push(dot);
  if (measure.points.length === 2) {
    const [a, b] = measure.points;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), dimMaterial); line.renderOrder = 10;
    const s = textSprite(fmt(a.distanceTo(b)) + ' m', `Δx ${fmt(Math.abs(a.x - b.x))} · Δy ${fmt(Math.abs(a.z - b.z))} · Δh ${fmt(Math.abs(a.y - b.y))}`, 512, 160, 2.2, '#b3360b');
    s.position.copy(a.clone().add(b).multiplyScalar(.5)); s.position.y += .25; s.renderOrder = 11;
    scene.add(line, s); measure.items.push(line, s);
  }
}
let downAt = null, hoverBusy = false;
ren.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
ren.domElement.addEventListener('pointerup', e => {
  if (!measure.on || state.firstPerson || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const hit = pickAt(e);
  if (hit) addMeasurePoint(hit.point);
});
ren.domElement.addEventListener('pointermove', e => {
  if (hoverBusy || e.buttons || state.firstPerson) { tip.hidden = true; return; }
  hoverBusy = true;
  requestAnimationFrame(() => {
    hoverBusy = false;
    const hit = pickAt(e); let o = hit && hit.object;
    while (o && !o.userData.info) o = o.parent;
    tip.hidden = !o;
    if (o) { tip.textContent = o.userData.info; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px'; }
  });
});
document.getElementById('bD').onclick = () => { state.dim = !state.dim; applyLabels(); view(); };
document.getElementById('bM').onclick = () => {
  measure.on = !measure.on;
  if (!measure.on) clearMeasure();
  document.getElementById('hint').textContent = measure.on
    ? 'Messen: zwei Punkte anklicken · dritter Klick startet neu · Möbel zeigen beim Darüberfahren ihre Maße'
    : state.plan
      ? 'Ziehen = verschieben · Scrollen = zoomen · EG/OG/KG schaltet die Etage'
      : 'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  view();
};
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
      const localPosition = houseRoot.worldToLocal(cam.position.clone());
      const x = THREE.MathUtils.clamp(localPosition.x, 0, plot.houseWidth);
      const y = THREE.MathUtils.clamp(localPosition.z, 0, plot.houseLength);
      localPosition.x = x;
      localPosition.z = y;
      cam.position.copy(houseRoot.localToWorld(localPosition));
      document.getElementById('fpX').value = x.toFixed(2);
      document.getElementById('fpXRange').value = String(x);
      document.getElementById('fpY').value = y.toFixed(2);
      document.getElementById('fpYRange').value = String(y);
    }
  }

  requestAnimationFrame(loop);
  ren.render(scene, state.plan ? planCam : cam);
})();
