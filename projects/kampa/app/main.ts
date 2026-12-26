import { createHouseViewer } from '@house3d/core';
import { kampaProject } from '../config/kampa-projekt';

async function bootstrap() {
  await createHouseViewer(document.body, kampaProject, { initialPlan: 'standard' });
  await import('../site/02-fundament-nachbarfenster');
  await import('../site/03-nachbarhaeuser-grenzmauern');
  await import('../site/05-eingang-terrasse');
  await import('../site/06-garten-pflanzen');
  await import('../site/07-baum-vorgarten-hochbeet');
  await import('../site/08-wegeleuchten');
  await import('../site/09-bungalow');
  await import('../site/10-zufahrt');
  await import('@house3d/core/model');
  await import('./controls/state');
  await import('./controls/variants');
  await import('./controls/camera');
  await import('./controls/flight');
  await import('./controls/export');
  await import('./controls/lighting');
  await import('./controls/measuring');
  await import('./controls/view');
  const { initUi } = await import('./controls/ui');
  const { startRenderLoop } = await import('./controls/loop');
  initUi();
  startRenderLoop();
}

bootstrap().catch(error => {
  console.error('Das 3D-Modell konnte nicht initialisiert werden.', error);
});
