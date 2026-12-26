import { siteFeatures } from './aussenanlagen';
import { createEgFlurConfig } from './eg-flur';
import { createEgBadConfig } from './eg-bad';
import { createEgHwrConfig } from './eg-hwr';
import { createEgKuecheConfig } from './eg-kueche';
import { createEgWohnenEssenConfig } from './eg-wohnen-essen';
import { createEgTreppeConfig } from './eg-treppe';
import { createOgFlurConfig } from './og-flur';
import { createOgBadConfig } from './og-bad';
import { createOgSchlafzimmerConfig } from './og-schlafzimmer';
import { createOgKind1Config } from './og-kind1';
import { createOgKind2Config } from './og-kind2';
import { createOgAnkleideConfig } from './og-ankleide';
import { createDachConfig } from './dach';
import { createBeleuchtungConfig } from './beleuchtung';
import { createWaendeConfig } from './waende';
import { createGiebelConfig } from './plan-giebel';
import type { CeilingConfig, ConfigFragment, ConfigFragmentPatch, FloorRow, FloorRows, FurnitureRow, HouseConfig, InteriorLightRow, InteriorView, LabelRow, RoofConfig, StairsConfig, WallConfig, WindowRow, DoorRow } from './types';

// Assembles the pure configuration fragments into complete plan objects.
// Requires theme.ts, masse.ts, aussenanlagen.ts and
// the configuration fragment factories.
export function mergeConfigFragment(target: HouseConfig, fragment: ConfigFragmentPatch) {
  (['floors', 'furniture', 'labels', 'windows', 'doors'] as const).forEach(section => {
    const fragmentSection = fragment[section];
    if (!fragmentSection) return;
    (['ground', 'upper'] as const).forEach(floor => {
      const rows = fragmentSection[floor];
      if (rows && rows.length) {
        (target[section][floor] as Array<FloorRow | FurnitureRow | LabelRow | WindowRow | DoorRow>).push(...rows);
      }
    });
  });
  if (fragment.interiorViews) Object.assign(target.interiorViews, fragment.interiorViews);
  if (fragment.stairs !== undefined) target.stairs = fragment.stairs;
  if (fragment.roof !== undefined) target.roof = fragment.roof;
  if (fragment.ceiling !== undefined) target.ceiling = fragment.ceiling;
  if (fragment.interiorLights !== undefined) target.interiorLights = fragment.interiorLights;
  if (fragment.walls !== undefined) target.walls = fragment.walls;
}

export function createHausKonfiguration(): HouseConfig {
  // Filled by the room fragment files.
  const perFloor = <T>(): FloorRows<T> => ({ ground: [], upper: [] });
  const config: HouseConfig = {
    factors: {
      // Floor-local metres (origin = outer top-left corner); s: plan units per
      // metre for the furniture builders' detail geometry.
      ground: { s: 130.2, y: 0 },
      upper: { s: 126.6, y: 2.7 },
    },
    solarSite: { latitude: 52.38, longitude: 12.92, timeOffsetHours: 0, plotBearing: 62 },
    // Boundaries and natural grade from the official site plan (260084.DWG),
    // simplified to a symmetric trapezoid (about 605 m²).
    plot: {
      length: 29.1,
      widthAtStreet: 21.4,
      widthAtRear: 20.2,
      sideSetback: 4,
      rearSetback: 0,
      walkwayWidth: 3.5,
      frontRoadLength: 6,
      slope: 0.074,
      rotation: 45,
      houseRotation: 180,
      houseWidth: 8.5,
      houseLength: 10.07,
    },
    siteFeatures,
    cellar: siteFeatures.cellar,
    variants: {
      cellar: [
        { id: "without-cellar", label: "Ohne Keller", enabled: false, exposedHeight: 0 },
        { id: "with-cellar", label: "Mit Keller", enabled: true, exposedHeight: 0.2 },
      ],
      kitchenIsland: [
        { id: "standard", label: "Kücheninsel", enabled: false },
        { id: "with-seat", label: "Kücheninsel mit Sitzplatz", enabled: true },
      ],
      houseOffset: [
        { id: "standard", label: "Standard", enabled: false, offset: 0, entryDecor: false },
        { id: "terrace-shift", label: "Haus 50 cm zur Terrasse", enabled: true, offset: -0.5, entryDecor: true },
      ],
      livingRoom: [
        { id: "standard", label: "TV-Wand", enabled: false },
        { id: "l-couch", label: "L-Couch statt TV", enabled: true },
        { id: "fireplace", label: "Kamin", enabled: false },
      ],
      floorPlan: [
        { id: "standard", label: "Standard-Grundriss", enabled: true },
        { id: "gable", label: "Eingang auf Giebelseite", enabled: false },
      ],
    },
    floors: perFloor<FloorRow>(),
    furniture: perFloor<FurnitureRow>(),
    labels: perFloor<LabelRow>(),
    windows: perFloor<WindowRow>(),
    doors: perFloor<DoorRow>(),
    interiorViews: {} as Record<string, InteriorView>,
    stairs: undefined as unknown as StairsConfig,
    roof: undefined as unknown as RoofConfig,
    ceiling: undefined as unknown as CeilingConfig,
    interiorLights: perFloor<InteriorLightRow>(),
    walls: { ground: [], upperOuter: [], upperInner: [] } as WallConfig,
  };
  [
    createEgFlurConfig(),
    createEgBadConfig(),
    createEgHwrConfig(),
    createEgKuecheConfig(),
    createEgWohnenEssenConfig(),
    createEgTreppeConfig(),
    createOgFlurConfig(),
    createOgBadConfig(),
    createOgSchlafzimmerConfig(),
    createOgKind1Config(),
    createOgKind2Config(),
    createOgAnkleideConfig(),
  ].forEach(fragment => mergeConfigFragment(config, fragment));
  mergeConfigFragment(config, createDachConfig());
  mergeConfigFragment(config, createBeleuchtungConfig());
  config.walls = createWaendeConfig(config.stairs, config.windows);
  return config;
}

export function createHausKonfigurationGiebel(base: HouseConfig = createHausKonfiguration()): HouseConfig {
  return createGiebelConfig(base);
}
