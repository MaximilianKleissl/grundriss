import type { HouseTheme } from '@house3d/core/types';

export const HAUS_THEME = {
  highlight: "#565b47",
  walls: {
    exterior: "#e9e0d2",
    interior: "#f7f5f0",
    ceiling: "#f7f5f0",
    roof: "#b5543a",
  },
  oak: {
    surface: "#b08d65",
    floor: "#d9bf93",
    dark: "#8a6a4a",
  },
  neutrals: {
    white: "#f7f5f0",
    linen: "#d8cdbb",
    stone: "#aaa79b",
    tile: "#cfd8dc",
    metal: "#9aa3a5",
    dark: "#353b3d",
    black: "#1c2022",
  },
  textiles: {
    sage: "#c8d3cc",
    sageDark: "#9eaf9e",
    blue: "#8798aa",
  },
  bath: {
    water: "#bfe0ea",
  },
  garden: {
    green: "#556446",
    greenDark: "#4f6b44",
    greenLight: "#8e9f63",
    conifer: "#476552",
    coniferDark: "#385344",
    coniferLight: "#597762",
    soil: "#5b4b3b",
    sand: "#e7d3a3",
    pathLight: "#f2e7c9",
  },
  scene: {
    sky: "#dfe9f2",
    skyDark: "#1b2026",
    ambient: "#c9d5e0",
    groundTint: "#51483e",
    sun: "#fff5e8",
    warmLight: "#ffd6a0",
    led: "#ffe0a6",
    glass: "#8fb7c9",
    grass: "#899f6e",
    road: "#36393a",
    walkway: "#565246",
    sideEarth: "#8a7257",
  },
} satisfies HouseTheme;
