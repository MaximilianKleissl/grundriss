import { byId, byIdAll } from './dom';
import { state } from './state';
import { activeVariant } from '../../config/runtime';
import type { VariantCategory } from '../../config/types';
import { siteAxesGroup } from '@house3d/core/scene';
import { houseRoot, groundGroup, stairGroup, upperGroup } from '@house3d/core/scene';
import { ground, plotGroup } from '../../site/01-grundstueck';
import { cellarGroup } from '@house3d/core/render/cellar';
import { groundCeilingGroup } from '@house3d/core/render/roof';
import { entranceGroup, terraceGroup } from '../../site/05-eingang-terrasse';
import { gardenGroup } from '../../site/06-garten-pflanzen';
import { neighborPropertiesGroup } from '../../site/02-fundament-nachbarfenster';
import { variantCheckboxes } from './variants';
import { measure } from './measuring';
export interface ViewFlags {
  cellarOnly: boolean;
  interiorMode: boolean;
  stairsTransition: boolean;
  showCellar: boolean;
  hideRoofForUpperFloor: boolean;
}

export function getViewFlags(): ViewFlags {
  const cellarOnly = state.mode === 'K';
  const interiorMode = state.firstPerson || (state.flight && state.flightInterior);
  const stairsTransition = state.flight && state.mode === 'S';
  return {
    cellarOnly,
    interiorMode,
    stairsTransition,
    showCellar: activeVariant.cellar.enabled && (!state.plan || cellarOnly),
    hideRoofForUpperFloor: state.mode === 'O' && !state.plan && !interiorMode,
  };
}

export function applyVariantVisibility() {
  [groundGroup, upperGroup].forEach(group => {
    group.traverse(object => {
      const category = object.userData.variantCategory as VariantCategory | undefined;
      if (!category || !activeVariant[category]) return;
      object.visible = object.userData.variantId === activeVariant[category].id;
    });
  });
}

export function applyStructureVisibility(flags: ViewFlags) {
  const { cellarOnly, interiorMode, stairsTransition, showCellar } = flags;
  plotGroup.visible = !state.plan && !cellarOnly;
  siteAxesGroup.visible = !state.plan && !state.firstPerson && !state.flight && !cellarOnly;
  ground.visible = !state.plan && !cellarOnly;
  groundGroup.visible = (stairsTransition || state.mode !== 'O') && !cellarOnly;
  upperGroup.visible = (stairsTransition || state.mode !== 'E') && !cellarOnly &&
    !(state.plan && state.mode === 'A');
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
  [entranceGroup, terraceGroup, gardenGroup, neighborPropertiesGroup].forEach(group => {
    group.visible = !cellarOnly;
  });
}

export function applyAnnotationVisibility(flags: ViewFlags) {
  const { cellarOnly } = flags;
  [groundGroup, upperGroup, cellarGroup].forEach(group => {
    const doorSymbols = group.getObjectByName('doorSymbols');
    if (doorSymbols) doorSymbols.visible = state.plan;
    const windowPlanMarks = group.getObjectByName('windowPlanMarks');
    if (windowPlanMarks) windowPlanMarks.visible = state.plan;
    const doorLeaves = group.getObjectByName('doorLeaves');
    if (doorLeaves) doorLeaves.visible = !state.plan;
  });
  byId('doorOpeningControl').hidden = state.plan || cellarOnly || state.flight;
}

export function applyRoofVisibility(flags: ViewFlags) {
  const { interiorMode, hideRoofForUpperFloor } = flags;
  const roof = upperGroup.getObjectByName('roof');
  const ceiling = upperGroup.getObjectByName('ceiling');
  const atticCeiling = upperGroup.getObjectByName('atticCeiling');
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
}

export function syncViewControls(flags: ViewFlags) {
  const { cellarOnly } = flags;
  ['A', 'E', 'O', 'K'].forEach(key => {
    const activeFloor = state.mode === key || (state.plan && state.mode === 'A' && key === 'E');
    byId('b' + key).classList.toggle('on', activeFloor);
  });
  byId('floorSelector').hidden = state.firstPerson || state.flight;
  byId('bK').hidden = !activeVariant.cellar.enabled;
  byId('bA').hidden = state.plan;
  byId('bR').hidden = state.plan || cellarOnly;
  byId('b3D').classList.toggle('on', !state.plan && !state.firstPerson && !state.flight);
  byId('b2D').classList.toggle('on', state.plan);
  byId('bFP').classList.toggle('on', state.firstPerson);
  byId('bFlight').classList.toggle('on', state.flight);
  (Object.entries(variantCheckboxes) as [VariantCategory, string][]).forEach(([type, elementId]) => {
    byId<HTMLInputElement>(elementId).checked = activeVariant[type].enabled;
  });
  byIdAll('[data-floor-plan]').forEach(button => {
    button.classList.toggle('on', button.dataset.floorPlan === activeVariant.floorPlan.id);
  });
  byIdAll('[data-living-room]').forEach(button => {
    button.classList.toggle('on', button.dataset.livingRoom === activeVariant.livingRoom.id);
  });
  byId('bR').classList.toggle('on', state.roof);
  byId('bL').classList.toggle('off', state.lab);
  byId('bD').classList.toggle('off', state.dim);
  byId('bM').classList.toggle('off', measure.on);
}

export function view() {
  const flags = getViewFlags();
  applyVariantVisibility();
  applyStructureVisibility(flags);
  applyAnnotationVisibility(flags);
  applyRoofVisibility(flags);
  syncViewControls(flags);
}
