import { byId } from './dom';
import * as THREE from 'three';
import JSZip from 'jszip';
import { applyLabels, firstPerson, pressedKeys, state } from './state';
import { activeVariant, config } from '../../config/runtime';
import { cam, ctl, planCam, planCtl, ren, scene, sceneTarget, siteGroup } from '@house3d/core/scene';
import { stopFlight } from './flight';
import { measure } from './measuring';
import { view } from './view';
import { enterFirstPerson, focusPlanFloor, updateFirstPersonControls } from './camera';
export const saveViewButton = byId<HTMLButtonElement>('saveView');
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
      ? `Innenansicht-${byId<HTMLSelectElement>('fpRoom').value}`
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

export function renderPng(camera: THREE.Camera): Promise<Blob> {
  ren.render(scene, camera);
  return new Promise((resolve, reject) => {
    ren.domElement.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Ein Bild konnte nicht erstellt werden.'));
    }, 'image/png');
  });
}

byId('bExport').onclick = async event => {
  if (state.flight) stopFlight();
  const exportButton = event.currentTarget as HTMLButtonElement;
  const exportStatus = byId('exportStatus');
  const settingsPanel = byId('ui');
  const fpPanel = byId('fpPanel');
  const fpButton = byId('bFP');
  const hint = byId('hint');
  const previous = {
    state: { ...state },
    firstPersonYaw: firstPerson.yaw,
    firstPersonPitch: firstPerson.pitch,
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
      .map(id => [id, byId<HTMLInputElement>(id).value ?? byId(id).textContent]),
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
    for (const [roomId, roomView] of Object.entries(config.interiorViews as Record<string, any>)) {
      enterFirstPerson(roomId);
      const roomName = roomId.toLowerCase();
      const firstFilename =
        `${String(interiorFileNumber++).padStart(2, '0')}-innen-${roomName}-blick-1.png`;
      exportStatus.textContent = `Erzeuge Innenansicht ${roomName} …`;
      zip.file(firstFilename, await renderPng(cam));

      if (alternateRooms.has(roomId)) {
        firstPerson.yaw += Math.PI;
        cam.rotation.set(firstPerson.pitch, firstPerson.yaw, 0, 'YXZ');
        updateFirstPersonControls(roomView.x, roomView.y, firstPerson.yaw);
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
    firstPerson.yaw = previous.firstPersonYaw;
    firstPerson.pitch = previous.firstPersonPitch;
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
      const input = byId(id);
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
