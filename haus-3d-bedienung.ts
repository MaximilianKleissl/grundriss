import { byId } from './dom';
import * as THREE from 'three';
import { applyLabels, firstPerson, pressedKeys, state } from './haus-3d/controls/state';
import { exitFirstPerson, firstPersonCameraY, focusPlanFloor } from './haus-3d/controls/camera';
import { view } from './haus-3d/controls/view';
import { knee, setRoofKnee, setRoofSlopeDegrees } from './haus-3d/render/roof';
import { buildUpper } from './haus-3d-modell';
import { cam, planCam, plot, ren, resizePlanCamera, scene, siteGroup } from './haus-3d';
import { updateFlight } from './haus-3d/controls/flight';
import { houseRoot, plotWidthAt } from './haus-3d/01-grundstueck';
export const menuToggle = byId('menuToggle');
export const settingsPanel = byId('ui');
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
  byId('b' + key).onclick = () => {
    if (state.firstPerson) exitFirstPerson();
    state.mode = key;
    if (state.plan) focusPlanFloor();
    view();
  };
});
byId('bR').onclick = () => {
  state.roof = !state.roof;
  view();
};
byId('bL').onclick = () => {
  state.lab = !state.lab;
  applyLabels();
  view();
};
byId('k').oninput = event => {
  setRoofKnee(+((event.target as HTMLInputElement).value));
  byId('kv').textContent = String(knee).replace('.', ',');
  buildUpper();
  view();
};
byId('p').oninput = event => {
  setRoofSlopeDegrees(+((event.target as HTMLInputElement).value));
  byId('pv').textContent = (event.target as HTMLInputElement).value;
  buildUpper();
  view();
};

byId('bD').onclick = () => { state.dim = !state.dim; applyLabels(); view(); };

buildUpper();
view();
addEventListener('resize', () => {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  resizePlanCamera();
  ren.setSize(innerWidth, innerHeight);
});

export let previousFrame = performance.now();
(function loop() {
  const now = performance.now();
  const delta = Math.min((now - previousFrame) / 1000, .05);
  previousFrame = now;

  if (state.flight) updateFlight(delta);
  if (state.firstPerson) {
    const forward = new THREE.Vector3(
      -Math.sin(firstPerson.yaw),
      0,
      -Math.cos(firstPerson.yaw)
    );
    const right = new THREE.Vector3(
      Math.cos(firstPerson.yaw),
      0,
      -Math.sin(firstPerson.yaw)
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
      byId<HTMLInputElement>('fpX').value = x.toFixed(2);
      byId<HTMLInputElement>('fpXRange').value = String(x);
      byId<HTMLInputElement>('fpY').value = y.toFixed(2);
      byId<HTMLInputElement>('fpYRange').value = String(y);
    }
  }

  requestAnimationFrame(loop);
  ren.render(scene, state.plan ? planCam : cam);
})();
