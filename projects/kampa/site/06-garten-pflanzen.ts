import * as THREE from 'three';
import { config, neighborConfig, plot } from '../config/runtime';
import { kampaConfig } from '../config/runtime';
import { siteGroup, terrainAt } from '@house3d/core/scene';
import { material, plotWidthAt, surfaceMaterial } from './01-grundstueck';
import { HAUS_THEME } from '../config/theme';
import type { SiteFeatures } from '../config/types';
import { addSiteBox } from './02-fundament-nachbarfenster';

export const gardenConfig = kampaConfig().siteFeatures.garden;
export const gardenGroup = new THREE.Group();
gardenGroup.name = 'garden';
siteGroup.add(gardenGroup);
export const gardenSphereGeometry = new THREE.SphereGeometry(1, 10, 8);
export const shrubMaterials = [
  surfaceMaterial('foliage', HAUS_THEME.garden.green, .94, 0, { repeat: [2, 2], bumpScale: .004 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.greenLight, .94, 0, { repeat: [2, 2], bumpScale: .004 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.greenDark, .94, 0, { repeat: [2, 2], bumpScale: .004 }),
];
export const coniferMaterials = [
  surfaceMaterial('foliage', HAUS_THEME.garden.conifer, .93, 0, { repeat: [2, 2], bumpScale: .004 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.coniferDark, .94, 0, { repeat: [2, 2], bumpScale: .004 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.coniferLight, .92, 0, { repeat: [2, 2], bumpScale: .004 }),
];
export const barkMaterial = surfaceMaterial('bark', HAUS_THEME.oak.dark, .96, 0, { repeat: [2, 1], bumpScale: .012 });
export const gardenEdgeMaterial = surfaceMaterial('stone', HAUS_THEME.neutrals.stone, .92, 0, { repeat: [2, 1], bumpScale: .008 });
export const gardenSoilMaterial = surfaceMaterial('soil', HAUS_THEME.garden.soil, .98, 0, { repeat: [2, 2], bumpScale: .008 });
export const grassMaterials = [
  surfaceMaterial('foliage', HAUS_THEME.garden.green, .92, 0, { bumpScale: .003 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.greenLight, .92, 0, { bumpScale: .003 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.green, .92, 0, { bumpScale: .003 }),
];
export const grassBladeGeometry = new THREE.ConeGeometry(.075, .58, 5);
export const flowerStemMaterial = material(HAUS_THEME.garden.greenDark, .9);
export const flowerMaterials = [
  material(HAUS_THEME.neutrals.linen, .78),
  material(HAUS_THEME.garden.sand, .78),
  material(HAUS_THEME.scene.glass, .78),
];
type GardenTree = SiteFeatures['garden']['conifers'][number];
export function addGardenSphere(parent: THREE.Object3D, x: number, y: number, z: number, scale: readonly [number, number, number], meshMaterial: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(gardenSphereGeometry, meshMaterial);
  mesh.position.set(x, y, z);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addConifer(tree: GardenTree, index: number): THREE.Group {
  const z = tree.streetDistance;
  const x = -plotWidthAt(z) / 2 + tree.southBoundaryDistance;
  const height = tree.height;
  const crownRadius = tree.crownDiameter / 2;
  const trunkRadius = tree.trunkCircumference / (2 * Math.PI);
  const conifer = new THREE.Group();
  conifer.name = `conifer${index + 1}`;
  conifer.position.set(x, terrainAt(x, z) + .02, z);
  gardenGroup.add(conifer);

  const trunkHeight = height * .86;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkRadius * .55, trunkRadius, trunkHeight + .2, 10),
    barkMaterial
  );
  trunk.position.y = (trunkHeight - .2) / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  conifer.add(trunk);

  const crownBottom = height * .16;
  const crownHeight = height - crownBottom;
  const tierCount = 7;
  const tierHeight = crownHeight * .36;
  const tierSpan = crownHeight - tierHeight;
  for (let tier = 0; tier < tierCount; tier++) {
    const progress = tier / (tierCount - 1);
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(crownRadius * (1 - progress * .82), tierHeight, 10),
      coniferMaterials[tier % coniferMaterials.length]
    );
    mesh.position.y = crownBottom + tierSpan * progress + tierHeight / 2;
    mesh.rotation.y = tier * .9 + index;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    conifer.add(mesh);
  }
  return conifer;
}
gardenConfig.conifers.forEach((tree, index) => addConifer(tree, index));

export function addShrub(x: number, z: number, scale = 1, baseHeight = .02, parent: THREE.Object3D = gardenGroup): void {
  const shrub = new THREE.Group();
  shrub.position.set(x, terrainAt(x, z) + baseHeight, z);
  parent.add(shrub);
  addGardenSphere(shrub, 0, .28 * scale, 0, [.42 * scale, .34 * scale, .4 * scale], shrubMaterials[0]);
  addGardenSphere(shrub, -.22 * scale, .23 * scale, .04 * scale, [.29 * scale, .25 * scale, .3 * scale], shrubMaterials[1]);
  addGardenSphere(shrub, .2 * scale, .24 * scale, -.06 * scale, [.31 * scale, .27 * scale, .29 * scale], shrubMaterials[2]);
}

export const flowerStemGeometry = new THREE.CylinderGeometry(.012, .018, .34, 5);
export function addFlowerCluster(x: number, z: number, baseHeight = .02, scale = 1): void {
  const flowers = new THREE.Group();
  flowers.position.set(x, terrainAt(x, z) + baseHeight, z);
  gardenGroup.add(flowers);
  for (let bloom = 0; bloom < 3; bloom++) {
    const xOffset = (bloom - 1) * .11 * scale;
    const zOffset = (bloom % 2) * .08 * scale;
    const stem = new THREE.Mesh(flowerStemGeometry, flowerStemMaterial);
    stem.position.set(xOffset, .17 * scale, zOffset);
    stem.scale.setScalar(scale);
    flowers.add(stem);
    addGardenSphere(
      flowers,
      xOffset,
      .36 * scale,
      zOffset,
      [.075 * scale, .065 * scale, .075 * scale],
      flowerMaterials[bloom % flowerMaterials.length]
    );
  }
}

export function addOrnamentalGrass(x: number, z: number, baseHeight = .2, scale = 1): void {
  const grass = new THREE.Group();
  grass.position.set(x, terrainAt(x, z) + baseHeight, z);
  gardenGroup.add(grass);
  for (let blade = 0; blade < 7; blade++) {
    const angle = blade * Math.PI * 2 / 7;
    const leaf = new THREE.Mesh(
      grassBladeGeometry,
      grassMaterials[blade % grassMaterials.length]
    );
    leaf.position.set(
      Math.cos(angle) * .13 * scale,
      .27 * scale,
      Math.sin(angle) * .13 * scale
    );
    leaf.rotation.set(Math.sin(angle) * .25, 0, Math.cos(angle) * .25);
    leaf.scale.setScalar(scale);
    leaf.castShadow = true;
    grass.add(leaf);
  }
}

export const fenceConfig = kampaConfig().siteFeatures.fence;
export const fencePostSize = .12;
export const fenceBoardCount = 9;
export const fenceBoardGap = .03;
export const fenceBoardHeight =
  (fenceConfig.height - fenceBoardGap * (fenceBoardCount - 1)) / fenceBoardCount;
export const fenceWoodMaterial = surfaceMaterial('wood', fenceConfig.color, .88, 0, { repeat: [.25, 1], bumpScale: .004 });
export const fencePostMaterial = surfaceMaterial('wood', HAUS_THEME.oak.dark, .9, 0, { repeat: [.25, 1], bumpScale: .004 });

export function addTimberFence(name: string, startX: number, startZ: number, endX: number, endZ: number, boardOffset = 0): THREE.Group {
  const fence = new THREE.Group();
  fence.name = name;
  gardenGroup.add(fence);
  const dx = endX - startX;
  const dz = endZ - startZ;
  const span = Math.hypot(dx, dz);
  if (span <= 0) return fence;
  const ux = dx / span;
  const uz = dz / span;
  const nx = -uz;
  const nz = ux;
  const angle = -Math.atan2(dz, dx);
  const baseAt = (along: number, offset = 0): number =>
    terrainAt(
      startX + ux * along + nx * offset,
      startZ + uz * along + nz * offset
    ) + .02;
  const addBox = (along: number, width: number, height: number, depth: number, meshMaterial: THREE.Material, y: number, offset = 0): THREE.Mesh => {
    const mesh = addSiteBox(fence, width, height, depth, meshMaterial, 0, y, 0);
    mesh.position.set(
      startX + ux * along + nx * offset,
      y,
      startZ + uz * along + nz * offset
    );
    mesh.rotation.y = angle;
    return mesh;
  };

  const postCount = Math.ceil(span / fenceConfig.postSpacing);
  const postStep = (span - fencePostSize) / postCount;
  const postHeight = fenceConfig.height + .06;
  for (let index = 0; index <= postCount; index++) {
    const along = fencePostSize / 2 + index * postStep;
    addBox(
      along,
      fencePostSize,
      postHeight,
      fencePostSize,
      fencePostMaterial,
      baseAt(along) + postHeight / 2
    );
  }

  const boardSegments = Math.max(1, Math.ceil(span / 1.9));
  const boardSegmentLength = span / boardSegments;
  for (let index = 0; index < fenceBoardCount; index++) {
    const boardY = index * (fenceBoardHeight + fenceBoardGap) + fenceBoardHeight / 2;
    for (let segment = 0; segment < boardSegments; segment++) {
      const along = (segment + .5) * boardSegmentLength;
      addBox(
        along,
        boardSegmentLength,
        fenceBoardHeight,
        .035,
        fenceWoodMaterial,
        baseAt(along, boardOffset) + boardY,
        boardOffset
      );
    }
  }
  return fence;
}

export const fenceZ = plot.length - .08;
addTimberFence(
  'rearFence',
  -plotWidthAt(plot.length) / 2,
  fenceZ,
  plotWidthAt(plot.length) / 2 - plot.walkwayWidth,
  fenceZ,
  .04
);
export const terraceFenceStartZ = Math.max(
  ...neighborConfig.houses.terraceSide.annexes.map(annex => annex.z1)
);
addTimberFence(
  'terraceSideBoundaryFence',
  -plotWidthAt(terraceFenceStartZ) / 2,
  terraceFenceStartZ,
  -plotWidthAt(plot.length) / 2,
  plot.length
);

export const rearHedgeConfig = gardenConfig.rearHedge;
export const rearHedgeGroup = new THREE.Group();
rearHedgeGroup.name = 'rearHedge';
gardenGroup.add(rearHedgeGroup);
export const rearHedgeZ = plot.length + rearHedgeConfig.zOffset;
export const rearHedgeCenterX = rearHedgeConfig.startX + rearHedgeConfig.width / 2;
export const rearHedgeBaseY = terrainAt(rearHedgeCenterX, rearHedgeZ) + .02;
export const rearHedgeCoreMaterial = surfaceMaterial('foliage', HAUS_THEME.garden.greenDark, .96, 0, { repeat: [2, 2], bumpScale: .004 });
export const rearHedgeMaterials = [
  surfaceMaterial('foliage', HAUS_THEME.garden.greenDark, .96, 0, { repeat: [2, 2], bumpScale: .004 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.green, .96, 0, { repeat: [2, 2], bumpScale: .004 }),
  surfaceMaterial('foliage', HAUS_THEME.garden.greenDark, .96, 0, { repeat: [2, 2], bumpScale: .004 }),
];
addSiteBox(
  rearHedgeGroup,
  rearHedgeConfig.width,
  rearHedgeConfig.height * .8,
  rearHedgeConfig.depth * .88,
  rearHedgeCoreMaterial,
  rearHedgeCenterX,
  rearHedgeBaseY + rearHedgeConfig.height * .4,
  rearHedgeZ
);
export const rearHedgeModuleCount = Math.ceil(rearHedgeConfig.width / .65);
export const rearHedgeModuleWidth = rearHedgeConfig.width / rearHedgeModuleCount;
for (let index = 0; index < rearHedgeModuleCount; index++) {
  const x = rearHedgeConfig.startX + (index + .5) * rearHedgeModuleWidth;
  addGardenSphere(
    rearHedgeGroup,
    x,
    rearHedgeBaseY + rearHedgeConfig.height / 2,
    rearHedgeZ,
    [
      rearHedgeModuleWidth * .72,
      rearHedgeConfig.height / 2,
      rearHedgeConfig.depth * .58,
    ],
    rearHedgeMaterials[index % rearHedgeMaterials.length]
  );
}
