import { byId, byIdAll } from './dom';
import * as THREE from 'three';
import { applyLabels, state } from './state';
import { stopFlight } from './flight';
import { activeVariant, config, selectPlan } from '../../config/runtime';
import type { HouseOffsetVariantOption, VariantCategory, VariantOption } from '../../config/types';
import { siteGroup, sunTarget, terrainAt, terrainY } from '@house3d/core/scene';
import { buildGround, buildStairs, buildUpper } from '@house3d/core/model';
import { buildCellar } from '@house3d/core/render/cellar';
import { buildGroundCeiling } from '@house3d/core/render/roof';
import { houseRoot, houseYaw } from '@house3d/core/scene';
import { buildEntrance, entranceGroup, terraceGroup, terracePosts, terraceStepCount, terraceStepGroundPoint, terraceStepMeshes, terraceStepRise, terraceStepTreadThickness } from '../../site/05-eingang-terrasse';
import { terraceBed } from '../../site/07-baum-vorgarten-hochbeet';
import { foundationBottomAtLocalZ0, foundationBottomAtLocalZEnd } from '../../site/02-fundament-nachbarfenster';
import { updateLighting } from './lighting';
import { focusPlanFloor, updateFirstPersonView } from './camera';
import { view } from './view';
export function applyHouseVariant(type: VariantCategory, variantId: string) {
  if (state.flight) stopFlight();
  const options: VariantOption[] = config.variants[type];
  if (!options) throw new Error(`Unbekannte Variantenkategorie: ${type}`);
  const nextVariant = options.find(variant => variant.id === variantId);
  if (!nextVariant) throw new Error(`Unbekannte Hausvariante: ${variantId}`);
  if (nextVariant.id === activeVariant[type].id) return;
  const active: Record<VariantCategory, VariantOption> = activeVariant;
  if (type === 'floorPlan') {
    selectPlan(nextVariant.id);
    active[type] = nextVariant;
    buildGround();
    buildStairs();
    buildUpper();
    buildCellar();
    buildGroundCeiling();
    buildEntrance();
    applyLabels();
    view();
    return;
  }
  if (type === 'kitchenIsland' || type === 'livingRoom') {
    active[type] = nextVariant;
    return;
  }
  if (type === 'houseOffset') {
    const offsetVariant = nextVariant as HouseOffsetVariantOption;
    const shift = offsetVariant.offset - activeVariant.houseOffset.offset;
    active[type] = offsetVariant;
    houseRoot.position.x += shift;
    [terraceGroup, terraceBed].forEach(group => {
      group.position.x += shift;
    });
    buildEntrance();
    return;
  }

  const delta = new THREE.Vector3(
    0,
    (nextVariant as VariantOption & { exposedHeight: number }).exposedHeight - activeVariant.cellar.exposedHeight,
    0
  );
  houseRoot.position.add(delta);
  [entranceGroup, terraceGroup, terraceBed].forEach(group => group.position.add(delta));
  terracePosts.forEach(({ mesh, x, z, initialHeight }) => {
    const siteZ = terraceGroup.position.z - Math.sin(houseYaw) * x + Math.cos(houseYaw) * z;
    const groundHeight = terrainY(siteZ) + .02;
    const deckBottom = houseRoot.position.y - .14;
    const postHeight = deckBottom - groundHeight;
    mesh.scale.y = postHeight / initialHeight;
    mesh.position.y = (groundHeight + deckBottom) / 2 - houseRoot.position.y;
  });
  const stepGroundHeight =
    terrainAt(terraceStepGroundPoint.x, terraceStepGroundPoint.z) + .02;
  terraceStepMeshes.forEach(step => {
    const deckTop = terraceGroup.position.y + .025;
    const updatedStepRise = Math.max(0, (deckTop - stepGroundHeight) / terraceStepCount);
    const stepTop = .025 - step.index * updatedStepRise;
    const riseScale = terraceStepRise > 0 ? updatedStepRise / terraceStepRise : 1;
    [step.stepMesh, step.sideMesh].forEach(mesh => {
      if (!mesh) return;
      mesh.scale.y = riseScale;
      mesh.position.y = stepTop - updatedStepRise / 2;
    });
    [step.treadMesh, step.sideTread].forEach(mesh => {
      if (!mesh) return;
      mesh.position.y = stepTop - terraceStepTreadThickness / 2 + .005;
    });
    (step.leds || []).forEach(mesh => {
      mesh.position.y = stepTop - .024;
    });
  });
  active[type] = nextVariant;
  buildEntrance();

  const foundation = houseRoot.getObjectByName('foundation') as THREE.Mesh | undefined;
  if (foundation) {
    const position = foundation.geometry.attributes.position;
    const foundationOffset = (nextVariant as VariantOption & { exposedHeight: number }).exposedHeight;
    position.setY(4, foundationBottomAtLocalZ0 - foundationOffset);
    position.setY(5, foundationBottomAtLocalZ0 - foundationOffset);
    position.setY(6, foundationBottomAtLocalZEnd - foundationOffset);
    position.setY(7, foundationBottomAtLocalZEnd - foundationOffset);
    position.needsUpdate = true;
    foundation.geometry.computeVertexNormals();
    foundation.geometry.computeBoundingBox();
    foundation.geometry.computeBoundingSphere();
  }

  if (!nextVariant.enabled && state.mode === 'K') state.mode = 'A';
  const worldDelta = delta.clone().applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    siteGroup.rotation.y
  );
  sunTarget.position.add(worldDelta);
  updateLighting();
}

export function setVariantEnabled(type: VariantCategory, enabled: boolean) {
  const variant = config.variants[type].find(option => option.enabled === enabled);
  if (!variant) throw new Error(`Keine ${type}-Variante für enabled=${enabled}`);

  applyHouseVariant(type, variant.id);
  if (state.plan) focusPlanFloor();
  if (state.firstPerson) updateFirstPersonView();
  view();
}

export const variantCheckboxes: Record<'cellar' | 'kitchenIsland' | 'houseOffset', string> = {
  cellar: 'cellarVariant',
  kitchenIsland: 'kitchenIslandVariant',
  houseOffset: 'houseOffsetVariant',
};
(Object.entries(variantCheckboxes) as [VariantCategory, string][]).forEach(([type, elementId]) => {
  byId(elementId).addEventListener('change', event => {
    setVariantEnabled(type, (event.currentTarget as HTMLInputElement).checked);
  });
});
byIdAll('[data-living-room]').forEach(button => {
  button.addEventListener('click', () => {
    const variantId = button.dataset.livingRoom;
    if (!variantId) return;
    applyHouseVariant('livingRoom', variantId);
    if (state.firstPerson) updateFirstPersonView();
    view();
  });
});
byIdAll('[data-floor-plan]').forEach(button => {
  button.addEventListener('click', () => {
    const planId = button.dataset.floorPlan;
    if (!planId) return;
    applyHouseVariant('floorPlan', planId);
    if (state.plan) focusPlanFloor();
    if (state.firstPerson) updateFirstPersonView();
    view();
  });
});
