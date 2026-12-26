import { createConfigFragment } from './fragment';
import { groundInnerBottomY, groundInnerLeftX, groundInnerRightX, groundLivingTopY, oakVinyl, outerWallThickness, terraceDiningDoorStart, terraceDiningOpeningWidth, terraceDoorWidth } from './masse';
import { HAUS_THEME } from './theme';
export function createEgWohnenEssenConfig() {
  const config = createConfigFragment('ground');
  config.floors.ground.push(
  { x: groundInnerLeftX, y: groundLivingTopY, width: 7.78, depth: 4.12, color: oakVinyl },
);
config.furniture.ground.push(
  { name: "Sitzfenster Wohnzimmer", x: 1.46, y: 9.06, width: 1.69, depth: 0.6, height: 0.48, color: HAUS_THEME.oak.surface, accentColor: HAUS_THEME.neutrals.linen, type: "seatWindowFrame", windowSill: 0.4, windowHead: 2, variant: { category: "livingRoom", id: "standard" } },
  { name: "Wohnteppich", x: 0.94, y: 6.24, width: 2.61, depth: 2.69, height: 0.04, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.neutrals.stone, type: "rug", variant: { category: "livingRoom", id: "standard" } },
  { name: "Wohnteppich (L-Couch)", x: 0.94, y: 6.24, width: 2.61, depth: 2.69, height: 0.04, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.neutrals.stone, type: "rug", variant: { category: "livingRoom", id: "l-couch" } },
  { name: "TV-Akzentwand mit Eichenlamellen", x: groundInnerLeftX + 0.04 - (groundInnerBottomY - groundLivingTopY) / 2, y: (groundLivingTopY + groundInnerBottomY) / 2 - 0.04, width: groundInnerBottomY - groundLivingTopY, depth: 0.08, baseHeight: 0.02, height: 2.5, color: HAUS_THEME.oak.dark, accentColor: HAUS_THEME.oak.surface, type: "tvFeatureWall", rotation: 270, variant: { category: "livingRoom", id: "standard" } },
  { name: "TV-Sideboard", x: -0.45, y: 7.43, width: 2, depth: 0.38, height: 0.46, color: HAUS_THEME.oak.surface, type: "mediaConsole", rotation: 270, variant: { category: "livingRoom", id: "standard" } },
  { name: "55-Zoll-Fernseher", x: -0.14, y: 7.61, width: 1.23, depth: 0.06, baseHeight: 0.72, height: 1.45, color: HAUS_THEME.neutrals.black, type: "tv", rotation: 270, variant: { category: "livingRoom", id: "standard" } },
  { name: "Dreisitzer-Sofa", x: 2.37, y: 7.19, width: 2.4, depth: 0.95, height: 0.8, color: HAUS_THEME.neutrals.linen, type: "sofa", rotation: 270, variant: { category: "livingRoom", id: "standard" } },
  { name: "L-Couch Wohnzimmer", x: 0.56, y: 5.76, width: 2.45, depth: 3.35, height: 0.8, color: HAUS_THEME.highlight, accentColor: HAUS_THEME.neutrals.stone, type: "cornerSofa", variant: { category: "livingRoom", id: "l-couch" } },
  { name: "TV über Anrichte (L-Couch)", x: 3.6, y: 9.62, width: 1.23, depth: 0.06, baseHeight: 0.88, height: 1.61, color: HAUS_THEME.neutrals.black, type: "tv", variant: { category: "livingRoom", id: "l-couch" } },
  { name: "Runder Couchtisch", x: 1.92, y: 7.26, width: 0.81, depth: 0.81, height: 0.42, color: HAUS_THEME.oak.surface, type: "roundCoffeeTable", variant: { category: "livingRoom", id: "standard" } },
  { name: "Runder Couchtisch (L-Couch)", x: 1.92, y: 7.26, width: 0.81, depth: 0.81, height: 0.42, color: HAUS_THEME.oak.surface, type: "roundCoffeeTable", variant: { category: "livingRoom", id: "l-couch" } },
  { name: "Zimmerpflanze (Wohnzimmer)", x: 0.4, y: 9.12, width: 0.52, depth: 0.52, height: 1.5, color: HAUS_THEME.oak.surface, type: "plant" },
  { name: "Anrichte", x: 3.39, y: 9.26, width: 1.65, depth: 0.45, height: 0.8, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, variant: { category: "livingRoom", id: "standard" } },
  { name: "Anrichte (L-Couch)", x: 3.39, y: 9.26, width: 1.65, depth: 0.45, height: 0.8, color: HAUS_THEME.oak.surface, type: "cabinet", rotation: 180, variant: { category: "livingRoom", id: "l-couch" } },
  { name: "Kamin", x: 3.675, y: 9.06, width: 1.15, depth: 0.64, height: 2.48, color: HAUS_THEME.neutrals.dark, type: "fireplace", variant: { category: "livingRoom", id: "fireplace" } },
  { name: "Kaminteppich", x: 1.55, y: 6.86, width: 3.65, depth: 2.12, height: 0.04, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.walls.roof, type: "rug", variant: { category: "livingRoom", id: "fireplace" } },
  { name: "L-Couch Wohnzimmer (Kamin)", x: 0.56, y: 5.76, width: 2.45, depth: 3.35, height: 0.8, color: HAUS_THEME.highlight, accentColor: HAUS_THEME.neutrals.stone, type: "cornerSofa", variant: { category: "livingRoom", id: "fireplace" } },
  { name: "Dekokissen (Kamin, links)", x: 0.72, y: 7.02, width: 0.44, depth: 0.16, baseHeight: 0.48, height: 0.84, color: HAUS_THEME.walls.roof, type: "pillow", rotation: 90, variant: { category: "livingRoom", id: "fireplace" } },
  { name: "Dekokissen (Kamin, rechts)", x: 2.32, y: 6.12, width: 0.44, depth: 0.16, baseHeight: 0.48, height: 0.84, color: HAUS_THEME.textiles.sage, type: "pillow", variant: { category: "livingRoom", id: "fireplace" } },
  { name: "Couchtisch (Kamin)", x: 1.92, y: 7.26, width: 0.81, depth: 0.81, height: 0.42, color: HAUS_THEME.oak.surface, type: "roundCoffeeTable", variant: { category: "livingRoom", id: "fireplace" } },
  { name: "Essplatzteppich", x: 5.12, y: 6.47, width: 2.23, depth: 2.96, height: 0.04, color: HAUS_THEME.neutrals.linen, accentColor: HAUS_THEME.neutrals.stone, type: "rug" },
  { name: "Esstisch", x: 5.66, y: 7.05, width: 1, depth: 1.8, height: 0.75, color: HAUS_THEME.oak.surface, type: "diningTable" },
  { name: "Zimmerpflanze (Essbereich)", x: 7.47, y: 9.01, width: 0.52, depth: 0.52, height: 1.5, color: HAUS_THEME.oak.surface, type: "plant" },
  { name: "Vorhang links", x: 1.46, y: 9.53, width: 1.69, depth: 0.17, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain" },
  { name: "Vorhang rechts", x: 5.28, y: 9.53, width: 1.69, depth: 0.17, height: 2.35, color: HAUS_THEME.neutrals.white, type: "curtain" },
  { name: "Stuhl (Essplatz Kopf unten)", x: 6, y: 6.69, width: 0.32, depth: 0.31, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair" },
  { name: "Stuhl (Essplatz Kopf oben)", x: 6, y: 8.9, width: 0.32, depth: 0.31, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair", rotation: 180 },
  { name: "Stuhl (Essplatz links 1)", x: 5.28, y: 7.35, width: 0.32, depth: 0.31, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair", rotation: 270 },
  { name: "Stuhl (Essplatz links 2)", x: 5.28, y: 8.25, width: 0.32, depth: 0.31, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair", rotation: 270 },
  { name: "Stuhl (Essplatz rechts 1)", x: 6.73, y: 7.35, width: 0.32, depth: 0.31, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair", rotation: 90 },
  { name: "Stuhl (Essplatz rechts 2)", x: 6.73, y: 8.25, width: 0.32, depth: 0.31, height: 0.85, color: HAUS_THEME.neutrals.linen, type: "chair", rotation: 90 },
);
config.labels.ground.push(
  { text: "Wohnen / Essen", x: 4.24, y: 7.59, sub: "7,78 × 4,13 m · 32,1 m²", rect: [groundInnerLeftX, groundLivingTopY, groundInnerRightX, groundInnerBottomY] },
);
config.windows.ground.push(
  { x: 1.46, y: groundInnerBottomY, width: 1.69, depth: 0.36, sill: 0.4, height: 1.6, fixed: true },
  { x: 5.28, y: groundInnerBottomY, width: 1.69, depth: 0.36, sill: 0.4, height: 1.6, fixed: true },
  { x: groundInnerRightX, y: terraceDiningDoorStart + terraceDoorWidth, width: 0.36, depth: terraceDiningOpeningWidth - terraceDoorWidth, sill: 0, height: 2.2, fixed: false },
);
config.doors.ground.push(
  { axis: "vertical", fixed: groundInnerRightX + outerWallThickness / 2, start: terraceDiningDoorStart, width: terraceDoorWidth, height: 2.2, hinge: "start", swing: 1, glazed: true, terraceAccess: true },
);
config.interiorViews.wohnen = { floor: "ground", x: 3.09, y: 8.74, yaw: -90 };
  return config;
}
