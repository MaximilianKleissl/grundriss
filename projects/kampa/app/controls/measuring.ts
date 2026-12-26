import { byId } from './dom';
import * as THREE from 'three';
import { cam, planCam, ren, scene } from '@house3d/core/scene';
import { state } from './state';
import { groundGroup, stairGroup, upperGroup } from '@house3d/core/scene';
import { windowGlassMaterial } from '@house3d/core/materials';
import { cellarGroup } from '@house3d/core/render/cellar';
import { dimMaterial } from '@house3d/core/render/dimensions';
import { fmt, textSprite } from '@house3d/core/render/primitives';
import { view } from './view';
export const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2(), tip = byId('tip');
export const measure: { on: boolean; points: THREE.Vector3[]; items: THREE.Object3D[] } = { on: false, points: [], items: [] };
export function pickAt(event: MouseEvent) {
  const r = ren.domElement.getBoundingClientRect();
  pointer.set((event.clientX - r.left) / r.width * 2 - 1, -(event.clientY - r.top) / r.height * 2 + 1);
  raycaster.setFromCamera(pointer, state.plan ? planCam : cam);
  return raycaster.intersectObjects(
    [groundGroup, upperGroup, stairGroup, cellarGroup].filter(g => g.visible),
    true
  )
    .find(h => (h.object as any).isMesh && (h.object as any).material !== windowGlassMaterial);
}
export function clearMeasure() { measure.items.forEach(o => scene.remove(o)); measure.items = []; measure.points = []; }
export function addMeasurePoint(p: THREE.Vector3) {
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
export let downAt: [number, number] | null = null, hoverBusy = false;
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
    const hit = pickAt(e); let o: THREE.Object3D | null | undefined = hit && hit.object;
    while (o && !o.userData.info) o = o.parent;
    tip.hidden = !o;
    if (o) { tip.textContent = o.userData.info; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px'; }
  });
});

byId('bM').onclick = () => {
  measure.on = !measure.on;
  if (!measure.on) clearMeasure();
  byId('hint').textContent = measure.on
    ? 'Messen: zwei Punkte anklicken · dritter Klick startet neu · Möbel zeigen beim Darüberfahren ihre Maße'
    : state.plan
      ? 'Ziehen = verschieben · Scrollen = zoomen · EG/OG/KG schaltet die Etage'
      : 'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  view();
};
