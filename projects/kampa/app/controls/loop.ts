import * as THREE from 'three';
import { byId } from './dom';
import { firstPerson, pressedKeys, state } from './state';
import { firstPersonCameraY } from './camera';
import { updateFlight } from './flight';
import { cam, planCam, ren, resizePlanCamera, scene, siteGroup } from '@house3d/core/scene';
import { plot } from '../../config/runtime';
import { houseRoot } from '@house3d/core/scene';
import { plotWidthAt } from '@house3d/core/plot';

export function startRenderLoop() {
  addEventListener('resize', () => {
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    resizePlanCamera();
    ren.setSize(innerWidth, innerHeight);
  });

  let previousFrame = performance.now();
  const loop = () => {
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
  };
  loop();
}
