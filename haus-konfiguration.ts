import { siteFeatures } from './konfiguration/aussenanlagen';
import { createEgFlurConfig } from './konfiguration/eg-flur';
import { createEgBadConfig } from './konfiguration/eg-bad';
import { createEgHwrConfig } from './konfiguration/eg-hwr';
import { createEgKuecheConfig } from './konfiguration/eg-kueche';
import { createEgWohnenEssenConfig } from './konfiguration/eg-wohnen-essen';
import { createEgTreppeConfig } from './konfiguration/eg-treppe';
import { createOgFlurConfig } from './konfiguration/og-flur';
import { createOgBadConfig } from './konfiguration/og-bad';
import { createOgSchlafzimmerConfig } from './konfiguration/og-schlafzimmer';
import { createOgKind1Config } from './konfiguration/og-kind1';
import { createOgKind2Config } from './konfiguration/og-kind2';
import { createOgAnkleideConfig } from './konfiguration/og-ankleide';
import { createDachConfig } from './konfiguration/dach';
import { createBeleuchtungConfig } from './konfiguration/beleuchtung';
import { createWaendeConfig } from './konfiguration/waende';
import { createGiebelConfig } from './konfiguration/plan-giebel';

// Assembles the pure configuration fragments into complete plan objects.
// Requires theme.js, konfiguration/masse.js, konfiguration/aussenanlagen.js and
// the configuration fragment factories.
export function mergeConfigFragment(target: any, fragment: any) {
  ['floors', 'furniture', 'labels', 'windows', 'doors'].forEach(section => {
    if (!fragment[section]) return;
    ['ground', 'upper'].forEach(floor => {
      const rows = fragment[section][floor];
      if (rows) target[section][floor].push(...rows);
    });
  });
  if (fragment.interiorViews) Object.assign(target.interiorViews, fragment.interiorViews);
  ['stairs', 'roof', 'ceiling', 'interiorLights', 'walls'].forEach(key => {
    if (fragment[key] !== undefined) target[key] = fragment[key];
  });
}

export function createHausKonfiguration(): any {
  // Filled by the room files in konfiguration/.
  const perFloor = () => ({ ground: [], upper: [] });
  const config: any = {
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
      ],
      floorPlan: [
        { id: "standard", label: "Standard-Grundriss", enabled: true },
        { id: "gable", label: "Eingang auf Giebelseite", enabled: false },
      ],
    },
    floors: perFloor(),
    furniture: perFloor(),
    labels: perFloor(),
    windows: perFloor(),
    doors: perFloor(),
    interiorViews: {},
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

export function createHausKonfigurationGiebel(base = createHausKonfiguration()) {
  return createGiebelConfig(base);
}
