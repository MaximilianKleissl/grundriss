import { HAUS_THEME } from '../theme';
export function createBeleuchtungConfig() {
  return {
    interiorLights: {
  ground: [
    { name: "Wohnzimmer Pendelleuchte", x: 2.15, y: 7.55, style: "pendant", bottom: 1.95, radius: 0.27, intensity: 0.8, distance: 7, color: HAUS_THEME.neutrals.linen },
    { name: "Essbereich Pendelleuchte", x: 6.16, y: 7.95, style: "pendant", bottom: 1.85, radius: 0.22, intensity: 0.65, distance: 6, color: HAUS_THEME.neutrals.linen },
    { name: "Kücheninsel Pendelleuchte 1", x: 6.2, y: 5.08, style: "pendant", bottom: 1.86, radius: 0.105, intensity: 0.35, distance: 4, color: HAUS_THEME.neutrals.dark },
    { name: "Kücheninsel Pendelleuchte 2", x: 7.25, y: 5.08, style: "pendant", bottom: 1.86, radius: 0.105, intensity: 0.35, distance: 4, color: HAUS_THEME.neutrals.dark },
    { name: "Flur EG Deckenleuchte", x: 1.94, y: 4.2, style: "flush", radius: 0.16, intensity: 0.5, distance: 5, color: HAUS_THEME.neutrals.white },
    { name: "Bad EG Deckenleuchte", x: 1.42, y: 1.7, style: "flush", radius: 0.14, intensity: 0.45, distance: 4, color: HAUS_THEME.neutrals.white },
    { name: "HWR Deckenleuchte", x: 6.47, y: 1.67, style: "flush", radius: 0.15, intensity: 0.45, distance: 4.5, color: HAUS_THEME.neutrals.white },
  ],
  upper: [
    { name: "Schlafzimmer Pendelleuchte", x: 6.6, y: 2.23, style: "pendant", bottom: 2.2, radius: 0.23, intensity: 0.7, distance: 6.5, color: HAUS_THEME.neutrals.linen },
    { name: "Ankleide Pendelleuchte", x: 6.6, y: 5.4, style: "pendant", bottom: 2.25, radius: 0.16, intensity: 0.45, distance: 4.5, color: HAUS_THEME.neutrals.linen },
    { name: "Bad OG Pendelleuchte", x: 1.45, y: 2.25, style: "pendant", bottom: 2.2, radius: 0.16, intensity: 0.5, distance: 5, color: HAUS_THEME.neutrals.white },
    { name: "Flur OG Pendelleuchte", x: 4.2, y: 4.55, style: "pendant", bottom: 2.35, radius: 0.19, intensity: 0.65, distance: 6.5, color: HAUS_THEME.neutrals.linen },
    { name: "Kind 1 Pendelleuchte", x: 1.85, y: 7.25, style: "pendant", bottom: 2.2, radius: 0.2, intensity: 0.65, distance: 6, color: HAUS_THEME.textiles.sage },
    { name: "Kind 2 Pendelleuchte", x: 5.75, y: 8.3, style: "pendant", bottom: 2.2, radius: 0.21, intensity: 0.7, distance: 6, color: HAUS_THEME.textiles.blue },
    ],
  },
  };
}
