import { baseConfig, gableConfig } from './haus-3d';
import { furnitureBuilders } from './haus-3d/furniture/index';
import { knownFurnitureTypes, validateAndFreezeHausKonfiguration } from './haus-3d/konfiguration-pruefung';

void furnitureBuilders;
validateAndFreezeHausKonfiguration(baseConfig, 'Firstseitig', knownFurnitureTypes);
validateAndFreezeHausKonfiguration(gableConfig, 'Giebelseitig', knownFurnitureTypes);

async function bootstrap() {
  await import('./haus-3d/02-fundament-nachbarfenster');
  await import('./haus-3d/03-nachbarhaeuser-grenzmauern');
  await import('./haus-3d/05-eingang-terrasse');
  await import('./haus-3d/06-garten-pflanzen');
  await import('./haus-3d/07-baum-vorgarten-hochbeet');
  await import('./haus-3d/08-wegeleuchten');
  await import('./haus-3d/09-bungalow');
  await import('./haus-3d/10-zufahrt');
  await import('./haus-3d-modell');
  await import('./haus-3d/controls/state');
  await import('./haus-3d/controls/variants');
  await import('./haus-3d/controls/camera');
  await import('./haus-3d/controls/flight');
  await import('./haus-3d/controls/export');
  await import('./haus-3d/controls/lighting');
  await import('./haus-3d/controls/measuring');
  await import('./haus-3d/controls/view');
  await import('./haus-3d-bedienung');
}

bootstrap().catch(error => {
  console.error('Das 3D-Modell konnte nicht initialisiert werden.', error);
});
