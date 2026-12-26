import * as THREE from 'three';
import { activeVariant, config } from '../runtime';
import { houseRoot } from '../scene';
import { surfaceMaterial } from '../materials';
import { HAUS_THEME } from '../theme';
import { box, getOutlines } from './primitives';
import { renderWall } from './walls';
import { renderWindowPlanMarks, renderWindows } from './windows';
// Cellar variant: foundation slab and exterior walls below ground.
export const cellarConfig = config.cellar;
export const cellarGroup = new THREE.Group();
cellarGroup.name = 'cellar';
cellarGroup.position.y = -cellarConfig.depth;
houseRoot.add(cellarGroup);
export function buildCellar() {
  cellarGroup.children.slice().forEach(child => cellarGroup.remove(child));
  const outlines = { ground: getOutlines('ground') };
  const cellarFloorMaterial = surfaceMaterial('concrete', HAUS_THEME.neutrals.stone, .94, 0, { repeat: [8, 8], bumpScale: .008 });
  box(cellarGroup,
  outlines.ground[0],
  outlines.ground[1],
  outlines.ground[2],
  outlines.ground[3],
  -cellarConfig.floorThickness,
  0,
  cellarFloorMaterial
);
const cellarOuterWalls = config.walls.ground
  .filter(wall => wall.outer)
  .map(wall => {
    const horizontal = wall.width > wall.depth;
    const openings = cellarConfig.windows
      .filter(window => (
        window.x + window.width >= wall.x &&
        window.x <= wall.x + wall.width &&
        window.y + window.depth >= wall.y &&
        window.y <= wall.y + wall.depth
      ))
      .map(window => ({
        start: horizontal ? window.x : window.y,
        width: horizontal ? window.width : window.depth,
        bottom: window.sill,
        top: window.sill + window.height,
      }));
    return { ...wall, height: cellarConfig.depth, openings };
  });
cellarOuterWalls.forEach((wall, i) => renderWall(cellarGroup, wall, 'KG', i));
config.walls.ground
  .filter(wall => !wall.outer)
  .forEach((wall, i) => renderWall(cellarGroup, { ...wall, height: cellarConfig.depth }, 'KG', i));
renderWindows(cellarGroup, cellarConfig.windows, 'KG');
}
buildCellar();
renderWindowPlanMarks(cellarGroup, cellarConfig.windows, getOutlines('ground'), .12);
cellarGroup.visible = activeVariant.cellar.enabled;
