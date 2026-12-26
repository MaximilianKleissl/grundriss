import type { FlightConfig, FlightLook, FlightWaypoint, FloorName } from './types';

// Automatischer Rundflug. Einfach anpassbar: Wegpunkte in `site`-Koordinaten
// (Meter auf dem Grundstück, Höhe über Gelände) oder in `house`-Koordinaten
// (Grundriss x/y, Höhe über der jeweiligen Etage). `floor: 'stairs'` zeigt
// beide Etagen gleichzeitig und nutzt `height` als absolute Höhe über der
// Bodenplatte, damit der Flug durch das Treppenhaus führen kann.
// `cut: true` beginnt einen neuen Abschnitt mit weicher Überblendung.
// `duration` ist die Zeit zum nächsten Wegpunkt; beim letzten Wegpunkt die
// Verweildauer. `speed` ist der Standard-Faktor für das HUD-Tempo.
type LookTuple = [number, number, number?];

export const HAUS_FLUG: FlightConfig = (() => {
  const siteLook = (x: number, z: number, height = 1.6): FlightLook => ({ frame: 'site', at: [x, z], height });
  const houseLook = (x: number, y: number, floor: FloorName, height = 1.4): FlightLook => ({ frame: 'house', at: [x, y], floor, height });
  const stairLook = (x: number, y: number, height = 1.6): FlightLook => ({ frame: 'house', at: [x, y], base: 'house', height });

  const gLook = (x: number, y: number, height = 1.4): FlightLook => houseLook(x, y, 'ground', height);
  const uLook = (x: number, y: number, height = 1.45): FlightLook => houseLook(x, y, 'upper', height);
  const g = (x: number, y: number, look: LookTuple, opts: Partial<FlightWaypoint> = {}): FlightWaypoint => ({
    frame: 'house',
    at: [x, y],
    height: 1.6,
    floor: 'ground',
    interior: true,
    look: gLook(...look),
    ...opts,
  });
  const u = (x: number, y: number, look: LookTuple, opts: Partial<FlightWaypoint> = {}): FlightWaypoint => ({
    frame: 'house',
    at: [x, y],
    height: 1.6,
    floor: 'upper',
    interior: true,
    look: uLook(...look),
    ...opts,
  });
  const stair = (x: number, y: number, height: number, look: LookTuple, opts: Partial<FlightWaypoint> = {}): FlightWaypoint => ({
    frame: 'house',
    at: [x, y],
    height,
    floor: 'stairs',
    interior: true,
    base: 'house',
    look: stairLook(...look),
    ...opts,
  });

  const exteriorFinale: FlightWaypoint[] = [
    {
      cut: true,
      name: 'Garten',
      frame: 'site',
      at: [-6.4, 18.5],
      height: 3.8,
      look: siteLook(0.5, 21.5, 3.6),
      fov: 55,
      roll: -0.02,
      duration: 3.0,
      ease: true,
    },
    {
      frame: 'site',
      at: [-6.8, 23.5],
      height: 4.2,
      look: siteLook(0.5, 21.5, 3.8),
      roll: -0.03,
      duration: 2.8,
    },
    {
      frame: 'site',
      at: [-4.5, 29.5],
      height: 5.2,
      look: siteLook(1.5, 21.5, 4.2),
      roll: -0.025,
      duration: 3.0,
    },
    {
      name: 'Rückseite',
      frame: 'site',
      at: [1.0, 32.0],
      height: 6.0,
      look: siteLook(2.0, 21.0, 4.5),
      duration: 3.0,
    },
    {
      frame: 'site',
      at: [6.4, 29.5],
      height: 5.2,
      look: siteLook(3.0, 21.5, 4.5),
      roll: 0.025,
      duration: 2.8,
    },
    {
      frame: 'site',
      at: [9.4, 23.5],
      height: 4.0,
      look: siteLook(4.5, 21.5, 4.0),
      roll: 0.03,
      duration: 2.8,
    },
    {
      frame: 'site',
      at: [9.3, 15.5],
      height: 3.5,
      look: siteLook(2.5, 21.0, 4.0),
      roll: 0.02,
      duration: 2.6,
    },
    {
      frame: 'site',
      at: [9.2, 5.5],
      height: 4.2,
      look: siteLook(1.5, 20.5, 4.5),
      roll: 0.015,
      duration: 2.8,
    },
    {
      name: 'Rundflug',
      frame: 'site',
      at: [11.5, -6.5],
      height: 4.6,
      look: siteLook(2.0, 21.0, 4.2),
      duration: 0.9,
    },
  ];

  const terraceExit: FlightWaypoint[] = [
    { name: 'Terrasse', frame: 'site', at: [-3.0, 18.85], height: 2.0, look: siteLook(-3.1, 20.8, 2.1), duration: 1.4, fov: 62 },
    { frame: 'site', at: [-4.4, 19.7], height: 2.8, look: siteLook(-1.6, 21.3, 2.9), duration: 0.9, ease: true },
  ];

  const livingToTerrace: FlightWaypoint[] = [
    g(4.25, 5.98, [2.4, 7.15, 1.25], { name: 'Wohnzimmer', duration: 1.0 }),
    g(3.15, 6.02, [1.35, 7.55, 1.25], { duration: 1.0 }),
    g(2.05, 6.2, [0.72, 7.7, 1.35], { duration: 1.0 }),
    g(1.5, 7.0, [0.72, 7.65, 1.3], { duration: 1.0 }),
    g(1.55, 8.15, [1.65, 9.35, 1.15], { duration: 1.0 }),
    g(2.55, 8.7, [2.55, 9.55, 1.05], { duration: 0.9 }),
    g(4.35, 8.25, [5.2, 7.5, 1.1], { duration: 1.0 }),
    g(5.25, 7.45, [5.6, 8.15, 1.1], { duration: 0.9 }),
    g(5.5, 6.45, [5.5, 8.25, 1.15], { name: 'Essen', duration: 1.0 }),
    g(6.45, 6.55, [6.5, 8.4, 1.1], { duration: 1.0 }),
    g(7.45, 6.72, [8.3, 7.3, 1.25], { duration: 1.0 }),
    g(7.95, 7.15, [9.6, 7.3, 1.25], { duration: 0.9 }),
    g(8.35, 7.25, [10.5, 7.3, 1.25], { duration: 0.8 }),
    ...terraceExit,
  ];

  const standard: FlightWaypoint[] = [
    {
      name: 'Anflug Straße',
      frame: 'site',
      at: [11.5, -6.5],
      height: 4.6,
      look: siteLook(2.0, 21.0, 4.2),
      fov: 52,
      duration: 3.2,
      ease: true,
    },
    { frame: 'site', at: [9.7, -0.8], height: 3.8, look: siteLook(3.0, 21.3, 3.6), duration: 2.6 },
    { name: 'Zufahrt', frame: 'site', at: [9.0, 7.5], height: 3.0, look: siteLook(4.5, 21.8, 3.0), duration: 2.8 },
    { frame: 'site', at: [9.0, 14.5], height: 2.6, look: siteLook(5.8, 21.8, 2.8), duration: 2.4 },
    { name: 'Eingang', frame: 'site', at: [8.75, 19.0], height: 2.25, look: houseLook(0.0, 4.15, 'ground', 1.9), duration: 1.8 },
    { frame: 'site', at: [8.65, 21.97], height: 2.05, look: houseLook(0.3, 4.15, 'ground', 1.65), duration: 1.6, ease: true },
    { frame: 'site', at: [7.75, 21.97], height: 1.95, look: houseLook(0.3, 4.15, 'ground', 1.6), duration: 1.3, ease: true },
    { frame: 'house', at: [0.15, 4.15], height: 1.6, look: houseLook(2.4, 4.15, 'ground', 1.55), duration: 1.2 },
    { name: 'Flur', frame: 'house', at: [0.65, 4.15], height: 1.6, floor: 'ground', interior: true, look: houseLook(3.2, 4.15, 'ground', 1.55), fov: 70, duration: 1.2 },
    { frame: 'house', at: [1.55, 4.15], height: 1.6, floor: 'ground', interior: true, look: houseLook(3.4, 4.15, 'ground', 1.5), duration: 1.2 },

    // Bad EG
    g(1.2, 3.7, [1.0, 2.2, 1.35], { duration: 1.0 }),
    g(0.95, 2.85, [1.6, 1.5, 1.15], { name: 'Bad EG', duration: 1.1 }),
    g(0.85, 2.3, [1.9, 1.55, 1.05], { duration: 1.0 }),
    g(0.85, 1.8, [1.55, 0.85, 1.1], { duration: 1.0 }),
    g(1.25, 1.95, [2.05, 2.5, 1.5], { duration: 1.0 }),
    g(0.95, 2.45, [0.95, 3.0, 1.35], { duration: 1.0 }),
    g(1.25, 3.7, [3.1, 3.5, 1.5], { duration: 1.1 }),

    // Treppe EG -> OG (durchgehend, beide Etagen sichtbar)
    g(2.25, 3.55, [3.16, 2.2, 2.0], { duration: 1.2 }),
    { name: 'Treppe', frame: 'house', at: [3.16, 2.85], height: 1.6, floor: 'stairs', interior: true, base: 'house', look: stairLook(3.16, 1.35, 1.3), fov: 66, duration: 1.2 },
    stair(3.16, 2.25, 1.83, [3.16, 1.4, 1.5], { duration: 1.0 }),
    stair(3.16, 1.7, 2.5, [3.4, 0.9, 1.9], { duration: 1.0 }),
    stair(3.16, 1.1, 2.95, [3.8, 0.9, 2.5], { duration: 1.0 }),
    stair(3.78, 0.88, 2.95, [4.38, 1.65, 2.15], { duration: 1.0 }),
    stair(4.38, 1.45, 3.18, [4.38, 2.35, 2.95], { duration: 1.0 }),
    stair(4.38, 2.05, 4.08, [4.38, 3.2, 4.0], { duration: 1.0 }),

    // Obergeschoss: Flur, Bad, Schlafzimmer, Ankleide, Kind 2, Kind 1
    u(4.38, 2.62, [4.2, 4.1, 1.5], { name: 'Flur OG', duration: 1.1, fov: 70 }),
    u(3.65, 3.18, [2.5, 3.15, 1.45], { duration: 1.0 }),
    u(2.85, 3.15, [0.9, 1.2, 1.45], { name: 'Bad OG', duration: 1.1 }),
    u(2.55, 3.65, [0.85, 3.85, 0.8], { duration: 1.0 }),
    u(2.25, 3.05, [1.6, 1.7, 1.1], { duration: 0.9 }),
    u(3.35, 3.18, [4.2, 4.2, 1.5], { duration: 1.0 }),
    u(4.25, 3.55, [4.8, 3.6, 1.45], { duration: 0.9 }),
    u(4.98, 3.55, [6.2, 2.2, 1.45], { duration: 0.9 }),
    u(5.55, 3.35, [6.6, 1.35, 1.15], { name: 'Schlafzimmer', duration: 1.1 }),
    u(6.4, 3.05, [7.7, 1.35, 1.0], { duration: 1.1 }),
    u(5.65, 3.55, [4.3, 3.7, 1.45], { duration: 1.0 }),
    u(5.0, 3.62, [4.2, 4.0, 1.45], { duration: 0.8 }),
    u(4.3, 3.95, [4.3, 5.3, 1.5], { duration: 0.9 }),
    u(4.32, 5.35, [5.2, 5.4, 1.4], { duration: 1.0 }),
    u(5.02, 5.42, [6.5, 5.38, 1.3], { duration: 0.9 }),
    u(5.55, 5.42, [7.3, 5.35, 1.2], { name: 'Ankleide', duration: 1.0 }),
    u(6.55, 5.4, [8.0, 5.4, 1.15], { duration: 1.0 }),
    u(5.65, 5.45, [4.35, 5.45, 1.4], { duration: 0.9 }),
    u(5.02, 5.45, [4.2, 5.9, 1.45], { duration: 0.8 }),
    u(4.3, 5.9, [4.1, 6.9, 1.45], { duration: 0.9 }),
    u(4.1, 6.85, [5.3, 7.8, 1.35], { duration: 0.9 }),
    u(4.85, 7.75, [6.3, 8.6, 1.2], { name: 'Kind 2', duration: 1.0 }),
    u(6.35, 8.15, [7.6, 8.4, 1.0], { duration: 1.1 }),
    u(5.3, 8.2, [4.25, 7.1, 1.4], { duration: 1.0 }),
    u(4.15, 6.85, [4.2, 5.9, 1.45], { duration: 0.8 }),
    u(4.15, 6.1, [3.0, 6.0, 1.45], { duration: 0.8 }),
    u(3.8, 5.95, [2.8, 6.3, 1.4], { duration: 0.9 }),
    u(3.3, 5.9, [2.0, 6.9, 1.3], { duration: 0.8 }),
    u(2.55, 6.35, [1.4, 7.4, 1.25], { duration: 1.0 }),
    u(2.2, 7.05, [1.1, 8.3, 1.05], { name: 'Kind 1', duration: 1.0 }),
    u(2.05, 7.85, [1.6, 9.4, 1.0], { duration: 1.0 }),
    u(2.45, 7.2, [3.6, 6.0, 1.45], { duration: 1.0 }),
    u(3.1, 5.95, [3.7, 5.8, 1.45], { duration: 0.8 }),
    u(3.8, 5.7, [4.35, 4.4, 1.5], { duration: 0.8 }),
    u(4.35, 4.8, [4.4, 3.2, 1.5], { duration: 0.9 }),
    u(4.38, 4.0, [4.38, 2.7, 1.5], { duration: 0.9 }),
    u(4.38, 3.1, [4.38, 2.0, 1.5], { duration: 0.8 }),

    // Treppe OG -> EG
    { name: 'Treppe', frame: 'house', at: [4.38, 2.7], height: 4.3, floor: 'stairs', interior: true, base: 'house', look: stairLook(4.38, 1.0, 1.8), fov: 66, duration: 1.0 },
    stair(4.38, 2.15, 4.08, [4.38, 1.0, 1.8], { duration: 1.0 }),
    stair(4.38, 1.55, 3.4, [3.2, 2.2, 1.8], { duration: 1.0 }),
    stair(4.38, 1.05, 2.95, [3.16, 2.4, 1.5], { duration: 1.0 }),
    stair(3.78, 0.88, 2.95, [3.16, 2.0, 1.6], { duration: 1.0 }),
    stair(3.16, 1.15, 2.95, [3.16, 2.75, 1.45], { duration: 1.0 }),
    stair(3.16, 1.85, 2.5, [3.16, 3.0, 1.45], { duration: 1.0 }),
    { frame: 'house', at: [3.16, 2.62], height: 1.6, floor: 'ground', interior: true, look: houseLook(3.35, 4.1, 'ground', 1.5), fov: 70, duration: 0.9 },

    // Küche, HWR, Wohnzimmer, Essen, Terrasse
    g(3.35, 3.85, [4.45, 4.1, 1.45], { duration: 1.0 }),
    g(3.8, 4.15, [5.5, 4.1, 1.35], { duration: 0.9 }),
    g(4.55, 4.12, [6.4, 4.1, 1.3], { name: 'Küche', duration: 1.1 }),
    g(6.05, 4.08, [6.8, 4.95, 1.15], { duration: 1.1 }),
    g(7.3, 3.98, [7.65, 2.9, 1.25], { duration: 1.0 }),
    g(7.64, 3.35, [7.64, 2.2, 1.4], { duration: 0.8 }),
    g(7.64, 2.68, [7.3, 0.65, 1.15], { duration: 0.8 }),
    g(7.35, 2.0, [7.3, 0.6, 0.95], { name: 'HWR', duration: 1.1 }),
    g(7.55, 2.2, [7.95, 3.2, 1.25], { duration: 0.9 }),
    g(7.68, 2.75, [7.9, 4.1, 1.25], { duration: 0.8 }),
    g(7.85, 3.95, [6.6, 4.05, 1.3], { duration: 0.9 }),
    g(6.55, 4.06, [5.05, 4.25, 1.35], { duration: 0.9 }),
    g(4.8, 4.12, [4.62, 5.2, 1.4], { duration: 0.9 }),
    g(4.56, 4.95, [4.95, 6.3, 1.35], { duration: 1.0 }),
    g(4.62, 5.85, [6.2, 6.8, 1.3], { duration: 1.0 }),
    ...livingToTerrace,
    ...exteriorFinale,
  ];

  const gable: FlightWaypoint[] = [
    {
      name: 'Anflug Straße',
      frame: 'site',
      at: [11.5, -6.5],
      height: 4.6,
      look: siteLook(2.0, 21.0, 4.2),
      fov: 52,
      duration: 3.2,
      ease: true,
    },
    { frame: 'site', at: [9.7, -0.8], height: 3.8, look: siteLook(2.5, 22.0, 3.8), duration: 2.6 },
    { name: 'Zufahrt', frame: 'site', at: [9.0, 7.5], height: 3.2, look: siteLook(2.5, 25.0, 3.3), duration: 2.8 },
    { frame: 'site', at: [9.2, 16.5], height: 3.0, look: siteLook(2.6, 26.0, 2.8), duration: 2.6 },
    { frame: 'site', at: [9.0, 24.0], height: 2.6, look: siteLook(2.51, 26.3, 2.4), duration: 2.2 },
    { frame: 'site', at: [5.2, 30.0], height: 2.5, look: siteLook(2.51, 26.4, 2.3), duration: 2.2 },
    { name: 'Eingang', frame: 'site', at: [2.51, 29.2], height: 2.0, look: houseLook(3.77, 0.3, 'ground', 1.65), duration: 1.8, ease: true },
    { frame: 'site', at: [2.51, 27.2], height: 1.95, look: houseLook(3.77, 0.5, 'ground', 1.6), duration: 1.5, ease: true },
    { frame: 'house', at: [3.77, -0.4], height: 1.6, look: houseLook(3.77, 2.2, 'ground', 1.55), duration: 1.2 },
    { name: 'Flur', frame: 'house', at: [3.77, 0.65], height: 1.6, floor: 'ground', interior: true, look: houseLook(3.75, 2.8, 'ground', 1.5), fov: 70, duration: 1.2 },

    // Bad EG
    g(3.3, 1.7, [2.3, 2.8, 1.4], { duration: 1.0 }),
    g(2.5, 2.7, [1.3, 2.5, 1.3], { duration: 0.9 }),
    g(2.02, 2.72, [1.0, 1.3, 1.2], { duration: 0.9 }),
    g(1.55, 2.45, [0.8, 1.0, 1.05], { name: 'Bad EG', duration: 1.0 }),
    g(1.5, 1.75, [0.75, 1.5, 0.95], { duration: 0.9 }),
    g(1.55, 2.4, [1.05, 3.0, 1.2], { duration: 0.9 }),
    g(2.02, 2.72, [2.7, 2.5, 1.35], { duration: 0.8 }),
    g(2.65, 2.6, [4.2, 2.2, 1.35], { duration: 0.9 }),

    // HWR
    g(4.3, 2.35, [5.8, 1.8, 1.3], { duration: 0.9 }),
    g(4.68, 2.35, [6.6, 1.1, 1.15], { duration: 0.9 }),
    g(5.25, 2.25, [7.1, 0.95, 1.0], { duration: 1.0 }),
    g(5.75, 1.95, [7.15, 0.85, 0.95], { name: 'HWR', duration: 0.9 }),
    g(5.3, 2.35, [4.3, 2.35, 1.3], { duration: 0.9 }),
    g(4.68, 2.35, [3.8, 2.8, 1.35], { duration: 0.8 }),
    g(4.05, 2.55, [3.4, 3.8, 1.4], { duration: 0.9 }),

    // Treppe EG -> OG (um 90° gedreht)
    g(3.45, 3.25, [2.8, 3.75, 1.4], { duration: 0.8 }),
    g(2.8, 3.6, [2.0, 3.71, 1.5], { duration: 0.8 }),
    { name: 'Treppe', frame: 'house', at: [2.55, 3.71], height: 1.6, floor: 'stairs', interior: true, base: 'house', look: stairLook(0.9, 3.71, 1.35), fov: 66, duration: 1.0 },
    stair(2.05, 3.71, 2.05, [0.9, 3.71, 1.45], { duration: 1.0 }),
    stair(1.55, 3.71, 2.73, [0.6, 4.4, 1.55], { duration: 1.0 }),
    stair(1.05, 3.85, 2.95, [1.55, 4.93, 2.5], { duration: 1.0 }),
    stair(1.0, 4.55, 2.95, [1.6, 4.93, 2.55], { duration: 1.0 }),
    stair(1.55, 4.93, 3.4, [2.2, 4.93, 3.0], { duration: 1.0 }),
    stair(2.05, 4.93, 4.08, [2.9, 4.9, 3.95], { duration: 1.0 }),

    // Obergeschoss: Flur, Bad, Schlafzimmer, Ankleide, Kind 2, Kind 1
    u(2.62, 4.9, [4.0, 4.9, 1.5], { duration: 1.0, fov: 70 }),
    u(3.7, 4.85, [4.0, 3.5, 1.5], { name: 'Flur OG', duration: 0.9 }),
    u(3.9, 4.2, [3.95, 3.0, 1.45], { duration: 0.8 }),
    u(3.95, 3.28, [3.6, 2.4, 1.4], { duration: 0.8 }),
    u(3.95, 2.72, [1.4, 1.25, 1.25], { name: 'Bad OG', duration: 1.0 }),
    u(3.65, 2.35, [0.85, 1.5, 1.0], { duration: 1.0 }),
    u(3.75, 2.05, [1.6, 0.65, 1.0], { duration: 0.9 }),
    u(3.9, 2.65, [3.95, 3.5, 1.4], { duration: 0.9 }),
    u(3.95, 3.28, [4.1, 4.2, 1.45], { duration: 0.8 }),
    u(4.1, 3.9, [4.6, 5.0, 1.45], { duration: 0.8 }),
    u(4.6, 3.65, [5.9, 2.7, 1.45], { duration: 0.8 }),
    u(4.98, 3.55, [6.2, 2.1, 1.4], { duration: 0.8 }),
    u(5.55, 3.35, [6.6, 1.35, 1.15], { name: 'Schlafzimmer', duration: 1.0 }),
    u(6.45, 3.05, [7.7, 1.35, 1.0], { duration: 1.0 }),
    u(5.65, 3.55, [4.3, 3.7, 1.45], { duration: 1.0 }),
    u(5.0, 3.62, [4.2, 4.1, 1.45], { duration: 0.8 }),
    u(4.25, 4.0, [4.35, 5.35, 1.5], { duration: 0.8 }),
    u(4.32, 5.38, [5.2, 5.42, 1.4], { duration: 0.9 }),
    u(5.02, 5.42, [6.5, 5.38, 1.3], { duration: 0.8 }),
    u(5.55, 5.42, [7.3, 5.35, 1.2], { name: 'Ankleide', duration: 0.9 }),
    u(6.55, 5.42, [8.0, 5.4, 1.15], { duration: 1.0 }),
    u(5.65, 5.45, [4.35, 5.45, 1.4], { duration: 0.9 }),
    u(5.02, 5.45, [4.2, 5.9, 1.45], { duration: 0.7 }),
    u(4.3, 5.95, [4.1, 6.9, 1.45], { duration: 0.8 }),
    u(4.1, 6.85, [5.3, 7.8, 1.35], { duration: 0.9 }),
    u(4.85, 7.75, [6.3, 8.6, 1.2], { name: 'Kind 2', duration: 1.0 }),
    u(6.35, 8.15, [7.6, 8.4, 1.0], { duration: 1.0 }),
    u(5.3, 8.2, [4.25, 7.1, 1.4], { duration: 1.0 }),
    u(4.15, 6.85, [4.2, 5.95, 1.45], { duration: 0.8 }),
    u(4.15, 6.1, [3.0, 6.15, 1.45], { duration: 0.8 }),
    u(3.8, 6.1, [2.7, 6.35, 1.4], { duration: 0.8 }),
    u(3.35, 6.1, [2.2, 6.9, 1.3], { duration: 0.8 }),
    u(2.7, 6.45, [1.4, 7.4, 1.25], { duration: 1.0 }),
    u(2.2, 7.05, [1.1, 8.3, 1.05], { name: 'Kind 1', duration: 1.0 }),
    u(2.05, 7.85, [1.6, 9.4, 1.0], { duration: 1.0 }),
    u(2.45, 7.2, [3.6, 6.1, 1.45], { duration: 1.0 }),
    u(3.05, 6.1, [3.5, 5.9, 1.45], { duration: 0.8 }),
    u(3.65, 5.8, [4.25, 5.0, 1.5], { duration: 0.8 }),
    u(4.25, 5.3, [3.8, 4.9, 1.5], { duration: 0.8 }),
    u(3.7, 4.9, [2.7, 4.9, 1.5], { duration: 0.8 }),
    u(3.15, 4.9, [2.5, 4.9, 1.5], { duration: 0.7 }),

    // Treppe OG -> EG
    { name: 'Treppe', frame: 'house', at: [2.62, 4.9], height: 4.3, floor: 'stairs', interior: true, base: 'house', look: stairLook(1.0, 4.93, 1.8), fov: 66, duration: 0.9 },
    stair(2.15, 4.93, 4.08, [0.9, 4.93, 1.8], { duration: 0.9 }),
    stair(1.6, 4.93, 3.4, [1.2, 4.0, 1.7], { duration: 0.9 }),
    stair(1.05, 4.6, 2.95, [1.5, 3.71, 2.0], { duration: 0.9 }),
    stair(0.98, 4.0, 2.95, [1.8, 3.71, 2.1], { duration: 0.9 }),
    stair(1.5, 3.71, 2.95, [2.55, 3.71, 2.15], { duration: 0.9 }),
    stair(2.0, 3.71, 2.28, [2.9, 3.71, 1.8], { duration: 0.9 }),
    { frame: 'house', at: [2.55, 3.71], height: 1.6, floor: 'ground', interior: true, look: houseLook(3.7, 4.1, 'ground', 1.5), duration: 0.9, fov: 70 },

    // Küche, Wohnzimmer, Essen, Terrasse
    g(3.2, 4.15, [4.8, 4.0, 1.45], { duration: 0.9 }),
    g(4.35, 4.18, [6.5, 3.75, 1.25], { name: 'Küche', duration: 1.0 }),
    g(4.5, 4.65, [6.5, 4.9, 1.15], { duration: 1.0 }),
    g(4.58, 5.3, [5.9, 6.5, 1.25], { duration: 1.0 }),
    g(4.65, 6.0, [6.4, 7.0, 1.25], { duration: 0.9 }),
    ...livingToTerrace,
    ...exteriorFinale,
  ];

  return {
    fade: 0.7,
    speed: 1.5,
    routes: {
      standard: { name: 'Rundflug · Firstseitig', loop: true, fov: 55, speed: 1.5, waypoints: standard },
      gable: { name: 'Rundflug · Giebelseitig', loop: true, fov: 55, speed: 1.5, waypoints: gable },
    },
  };
})();
