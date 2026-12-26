import { byId } from './dom';
import { applyLabels, state } from './state';
import { exitFirstPerson, focusPlanFloor } from './camera';
import { view } from './view';
import { knee, setRoofKnee, setRoofSlopeDegrees } from '@house3d/core/render/roof';
import { buildUpper } from '@house3d/core/model';

export function initUi() {
  const menuToggle = byId('menuToggle');
  const settingsPanel = byId('ui');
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
    applyLabels();
    view();
  };
  byId('p').oninput = event => {
    setRoofSlopeDegrees(+((event.target as HTMLInputElement).value));
    byId('pv').textContent = (event.target as HTMLInputElement).value;
    buildUpper();
    applyLabels();
    view();
  };

  byId('bD').onclick = () => { state.dim = !state.dim; applyLabels(); view(); };

  buildUpper();
  applyLabels();
  view();
}
