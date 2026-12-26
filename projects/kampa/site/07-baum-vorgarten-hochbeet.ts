import * as THREE from 'three';
import { addFlowerCluster, addOrnamentalGrass, addShrub, gardenConfig, gardenEdgeMaterial, gardenGroup, gardenSoilMaterial } from './06-garten-pflanzen';
import { plot } from '../config/runtime';
import { terrainAt, terrainGrade, terrainSlope, terrainY } from '@house3d/core/scene';
import { addSiteBox } from './02-fundament-nachbarfenster';
import { houseRoot, houseYaw, material, plotWidthAt, surfaceMaterial } from './01-grundstueck';
import { terraceAnchor, terraceConfig } from './05-eingang-terrasse';
export const frontBorderConfig = gardenConfig.frontBorder;
export const frontBorder = new THREE.Group();
frontBorder.position.set(
  frontBorderConfig.x,
  terrainY(frontBorderConfig.z) + .02,
  frontBorderConfig.z
);
frontBorder.rotation.x = -Math.atan(terrainGrade(frontBorderConfig.x, frontBorderConfig.z - frontBorderConfig.length / 2, frontBorderConfig.z + frontBorderConfig.length / 2));
gardenGroup.add(frontBorder);
addSiteBox(
  frontBorder,
  frontBorderConfig.width,
  .14,
  frontBorderConfig.length,
  gardenEdgeMaterial,
  0,
  .07,
  0
);
addSiteBox(
  frontBorder,
  frontBorderConfig.width - .12,
  .045,
  frontBorderConfig.length - .12,
  gardenSoilMaterial,
  0,
  .14,
  0
);

for (let index = 0; index < gardenConfig.hedge.count; index++) {
  addShrub(
    gardenConfig.hedge.x,
    gardenConfig.hedge.startZ + index * gardenConfig.hedge.spacing,
    .88,
    .18
  );
}
export const streetHedge = gardenConfig.streetHedge;
export const streetHedgeStartX = -plot.widthAtStreet / 2 + streetHedge.inset;
export const streetHedgeEndX = plot.widthAtStreet / 2 - streetHedge.inset;
export const streetHedgeGroup = new THREE.Group();
streetHedgeGroup.name = 'streetHedge';
gardenGroup.add(streetHedgeGroup);
export const streetOpeningX =
  plotWidthAt(houseRoot.position.z + 1.75) / 2 - plot.walkwayWidth;
export const streetOpeningHalfWidth =
  streetHedge.openingWidth / 2 + streetHedge.scale * .52;
for (let x = streetHedgeStartX; x <= streetHedgeEndX; x += streetHedge.spacing) {
  if (Math.abs(x - streetOpeningX) <= streetOpeningHalfWidth) continue;
  addShrub(x, streetHedge.z, streetHedge.scale, streetHedge.baseHeight, streetHedgeGroup);
}
for (let index = 0; index < frontBorderConfig.flowerCount; index++) {
  const z = frontBorderConfig.z - frontBorderConfig.length / 2 + .75 +
    index * (frontBorderConfig.length - 1.5) / (frontBorderConfig.flowerCount - 1);
  addFlowerCluster(frontBorderConfig.x + .42, z, .18, .9);
}

export const terraceBedConfig = gardenConfig.terraceBed;
export const terraceOutward = new THREE.Vector3(1, 0, 0)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
export const terraceBedOffset = terraceConfig.width + terraceBedConfig.offset + terraceBedConfig.width / 2;
export const terraceBedX = terraceAnchor.x + terraceOutward.x * terraceBedOffset;
export const terraceBedZ = terraceAnchor.z + terraceOutward.z * terraceBedOffset;
export const terraceBed = new THREE.Group();
terraceBed.position.set(terraceBedX, terrainY(terraceBedZ) + .02, terraceBedZ);
terraceBed.rotation.x = -Math.atan(terrainGrade(terraceBedX, terraceBedZ - terraceBedConfig.length / 2, terraceBedZ + terraceBedConfig.length / 2));
gardenGroup.add(terraceBed);
addSiteBox(
  terraceBed,
  terraceBedConfig.width,
  .14,
  terraceBedConfig.length,
  gardenEdgeMaterial,
  0,
  .07,
  0
);
addSiteBox(
  terraceBed,
  terraceBedConfig.width - .12,
  .045,
  terraceBedConfig.length - .12,
  gardenSoilMaterial,
  0,
  .14,
  0
);
for (let index = 0; index < terraceBedConfig.grassCount; index++) {
  const z = -terraceBedConfig.length / 2 + .55 +
    index * (terraceBedConfig.length - 1.1) / (terraceBedConfig.grassCount - 1);
  const x = terraceBedX + (index % 2 ? .25 : -.25);
  addOrnamentalGrass(x, terraceBedZ + z, .2, index % 2 ? .85 : .95);
}
for (let index = 0; index < terraceBedConfig.flowerCount; index++) {
  const z = -terraceBedConfig.length / 2 + .75 +
    index * (terraceBedConfig.length - 1.5) / (terraceBedConfig.flowerCount - 1);
  addFlowerCluster(
    terraceBedX + (index % 2 ? -.23 : .23),
    terraceBedZ + z,
    .2,
    .85
  );
}

export const flagstoneMaterials = [
  surfaceMaterial('stone', '#a8a296', .94, 0, { bumpScale: .01 }),
  surfaceMaterial('stone', '#969287', .95, 0, { bumpScale: .01 }),
  surfaceMaterial('stone', '#b3ada0', .94, 0, { bumpScale: .01 }),
];
export const flagstoneGeometry = new THREE.CylinderGeometry(1, .9, .055, 7);
export const flagstoneGroup = new THREE.Group();
flagstoneGroup.name = 'flagstonePaths';
gardenGroup.add(flagstoneGroup);
export const flagstonePaths = [
  [
    [-6.05, 12.35], [-5.85, 11.65], [-5.5, 10.95], [-5.0, 10.35],
    [-4.35, 9.85], [-3.7, 9.25], [-3.2, 8.45], [-2.9, 7.55],
    [-2.7, 6.65], [-2.6, 5.75], [-2.55, 4.85],
  ],
  [
    [-5.5, 10.95], [-5.9, 10.2], [-5.75, 9.4], [-5.1, 8.75],
    [-4.9, 7.95], [-4.65, 7.1], [-4.5, 6.2], [-4.8, 5.35],
    [-5.45, 4.65], [-6.15, 4.15],
  ],
];
export let flagstoneIndex = 0;
flagstonePaths.forEach(path => {
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, z0] = path[i];
    const [x1, z1] = path[i + 1];
    const length = Math.hypot(x1 - x0, z1 - z0);
    const count = Math.max(1, Math.round(length / .68));
    for (let k = 0; k < count; k++) {
      const t = (k + .5) / count;
      const x = x0 + (x1 - x0) * t + Math.sin(flagstoneIndex * 2.4) * .05;
      const z = z0 + (z1 - z0) * t + Math.cos(flagstoneIndex * 1.7) * .05;
      const size = .25 + (flagstoneIndex % 3) * .028;
      const stone = new THREE.Mesh(
        flagstoneGeometry,
        flagstoneMaterials[flagstoneIndex % flagstoneMaterials.length]
      );
      stone.position.set(x, terrainAt(x, z) + .02 + .025, z);
      stone.scale.set(size, 1, size * .82);
      stone.rotation.order = 'YXZ';
      stone.rotation.y = flagstoneIndex * .93;
      stone.rotation.x = -Math.atan(terrainSlope(x, z));
      stone.castShadow = true;
      stone.receiveShadow = true;
      flagstoneGroup.add(stone);
      flagstoneIndex++;
    }
  }
});
