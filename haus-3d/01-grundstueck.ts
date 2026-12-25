import * as THREE from 'three';
import { config, dark, houseBaseY, houseCenterZ, houseStartZ, neighborConfig, plot, scene, siteGroup, terrainAt } from '../haus-3d';
import { HAUS_THEME } from '../theme';
export const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 140),
  new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? HAUS_THEME.garden.greenDark : HAUS_THEME.scene.grass).convertSRGBToLinear(), roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -1.5, 20);
ground.receiveShadow = true;
scene.add(ground);

export const material = (color, roughness = .78, metalness = 0) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).convertSRGBToLinear(), roughness, metalness });
export const plotGroup = new THREE.Group();
plotGroup.name = 'plot';
export const plotGrassMaterial = material(HAUS_THEME.scene.grass, .95);
export const neighborGrassMaterial = material(HAUS_THEME.scene.grass, .97);
export const walkwayMaterial = material(HAUS_THEME.scene.walkway, .92);
export const roadMaterial = material(HAUS_THEME.scene.road, .95);
export const plotSideMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.scene.sideEarth).convertSRGBToLinear(),
  roughness: .95,
  side: THREE.DoubleSide
});
export function addPlotQuad(points, meshMaterial) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.receiveShadow = true;
  plotGroup.add(mesh);
}
export function plotWidthAt(z) {
  const progress = z / plot.length;
  return plot.widthAtStreet + (plot.widthAtRear - plot.widthAtStreet) * progress;
}
export function plotSection(z) {
  const halfWidth = plotWidthAt(z) / 2;
  const y = plot.slope * z;
  return [[-halfWidth, y, z], [halfWidth, y, z]];
}
export const plotBottomY = -1.5;
// Own land follows the terrain function (haus-3d/terrain.js); neighbouring
// land, the road and the boundary walls keep the natural plot.slope.
export function addTerrainPatch(xRangeAt, zStart, zEnd, meshMaterial, zSegments, xSegments, lift = 0) {
  const positions: number[] = [];
  const indices: number[] = [];
  const stride = xSegments + 1;
  for (let j = 0; j <= zSegments; j++) {
    const z = zStart + (zEnd - zStart) * j / zSegments;
    const [x0, x1] = xRangeAt(z);
    for (let i = 0; i <= xSegments; i++) {
      const x = x0 + (x1 - x0) * i / xSegments;
      positions.push(x, terrainAt(x, z) + lift, z);
    }
  }
  for (let j = 0; j < zSegments; j++) {
    for (let i = 0; i < xSegments; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.receiveShadow = true;
  plotGroup.add(mesh);
}
export function addTerrainSkirt(pointAt, segments, meshMaterial) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const [x, y, z] = pointAt(i / segments);
    positions.push(x, y, z, x, plotBottomY, z);
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 3, a, a + 3, a + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.receiveShadow = true;
  plotGroup.add(mesh);
}
addTerrainPatch(
  z => { const half = plotWidthAt(z) / 2; return [-half, half]; },
  0, plot.length, plotGrassMaterial, 72, 96
);
addTerrainSkirt(t => {
  const half = plotWidthAt(0) / 2;
  const x = -half + 2 * half * t;
  return [x, terrainAt(x, 0), 0];
}, 24, plotSideMaterial);
addTerrainSkirt(t => {
  const z = plot.length * t;
  const x = -plotWidthAt(z) / 2;
  return [x, terrainAt(x, z), z];
}, 48, plotSideMaterial);
addTerrainSkirt(t => {
  const z = plot.length * t;
  const x = plotWidthAt(z) / 2;
  return [x, terrainAt(x, z), z];
}, 48, plotSideMaterial);
addTerrainSkirt(t => {
  const half = plotWidthAt(plot.length) / 2;
  const x = -half + 2 * half * t;
  return [x, terrainAt(x, plot.length), plot.length];
}, 24, plotSideMaterial);
[-1, 1].forEach(side => {
  const frontInnerX = side * plot.widthAtStreet / 2;
  const rearInnerX = side * plot.widthAtRear / 2;
  const frontOuterX = frontInnerX + side * neighborConfig.propertyWidth;
  const rearOuterX = rearInnerX + side * neighborConfig.propertyWidth;
  const neighborPoints = side > 0
    ? [
      [frontOuterX, .02, 0],
      [frontInnerX, .02, 0],
      [rearInnerX, plot.slope * plot.length + .02, plot.length],
      [rearOuterX, plot.slope * plot.length + .02, plot.length],
    ]
    : [
      [frontInnerX, .02, 0],
      [frontOuterX, .02, 0],
      [rearOuterX, plot.slope * plot.length + .02, plot.length],
      [rearInnerX, plot.slope * plot.length + .02, plot.length],
    ];
  addPlotQuad(neighborPoints, neighborGrassMaterial);
});
export const frontRoadEndZ = -plot.frontRoadLength;
export const frontRoadHalfWidth = plot.widthAtStreet / 2 + neighborConfig.propertyWidth;
addPlotQuad([
  [-frontRoadHalfWidth, .02, 0],
  [frontRoadHalfWidth, .02, 0],
  [frontRoadHalfWidth, plot.slope * frontRoadEndZ + .02, frontRoadEndZ],
  [-frontRoadHalfWidth, plot.slope * frontRoadEndZ + .02, frontRoadEndZ]
], roadMaterial);
siteGroup.add(plotGroup);
export const edgeMaterial = new THREE.LineBasicMaterial({ color: new THREE.Color(HAUS_THEME.neutrals.black), transparent: true, opacity: .22 });
export const tint = (c, a) => '#' + new THREE.Color(c).lerp(new THREE.Color(HAUS_THEME.walls.interior), a).getHexString();
export const texCache = {};
export function floorMaterial(color, w, d) {
  const oakVinyl = color === HAUS_THEME.oak.floor;
  if (!texCache[color]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d')!;
    if (oakVinyl) {
      g.fillStyle = color; g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(70,45,20,.28)';
      for (let r = 0; r <= 6; r++) g.fillRect(0, Math.min(254, r * 256 / 6), 256, 2);
      g.fillStyle = 'rgba(255,255,255,.12)';
      for (let r = 0; r <= 6; r++) g.fillRect(0, Math.min(254, r * 256 / 6 + 2), 256, 2);
      g.fillStyle = 'rgba(70,45,20,.22)';
      for (let r = 0; r < 6; r++) {
        const offset = (r % 2 ? 128 : 0);
        g.fillRect(offset, r * 256 / 6, 2, 256 / 6);
        g.fillRect((offset + 128) % 256, r * 256 / 6, 2, 256 / 6);
      }
    } else {
      g.fillStyle = color; g.fillRect(0, 0, 256, 256); g.fillStyle = HAUS_THEME.neutrals.metal;
      g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 256); g.fillRect(0, 126, 256, 3); g.fillRect(126, 0, 3, 256);
    }
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    texCache[color] = t;
  }
  const t = texCache[color].clone(); t.needsUpdate = true; t.repeat.set(w / 1.2, d / 1.2);
  return new THREE.MeshStandardMaterial({ map: t, roughness: oakVinyl ? .55 : .35 });
}
export const wallMaterial = material(HAUS_THEME.walls.interior, .92);
export const outerWallMaterial = material(HAUS_THEME.walls.exterior, .9);
export const windowGlassMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(HAUS_THEME.scene.glass).convertSRGBToLinear(),
  transparent: true,
  opacity: .32,
  depthWrite: false,
  side: THREE.DoubleSide
});
export const windowFrameMaterial = material(HAUS_THEME.neutrals.black, .62, .08);
export const roofMaterial = material(config.roof.material);
export const doorLeafMaterial = material(HAUS_THEME.neutrals.white, .72);
export const doorWoodMaterial = material(HAUS_THEME.oak.surface, .64, .02);
export const doorWoodTrimMaterial = material(HAUS_THEME.oak.dark, .7, .02);
export const doorPanelMaterial = material(HAUS_THEME.neutrals.linen, .8);
export const doorHandleMaterial = material(HAUS_THEME.oak.surface, .38, .55);
export const doorTrackMaterial = material(HAUS_THEME.neutrals.metal, .55, .25);
export const F = config.factors;
export const groundGroup = new THREE.Group();
export const upperGroup = new THREE.Group();
export const stairGroup = new THREE.Group();
export const houseRoot = new THREE.Group();
export const houseYaw = THREE.MathUtils.degToRad(plot.houseRotation);
export const houseLocalCenter = new THREE.Vector3(plot.houseWidth / 2, 0, plot.houseLength / 2)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
houseRoot.position.set(
  plotWidthAt(houseStartZ + plot.houseLength) / 2 - plot.sideSetback,
  houseBaseY,
  houseCenterZ - houseLocalCenter.z
);
houseRoot.rotation.y = houseYaw;
export const houseWorldYaw = siteGroup.rotation.y + houseRoot.rotation.y;
upperGroup.position.y = F.upper.y;
houseRoot.add(groundGroup, upperGroup, stairGroup);
siteGroup.add(houseRoot);
addTerrainPatch(
  z => [plotWidthAt(z) / 2 - plot.walkwayWidth, plotWidthAt(z) / 2],
  0, plot.length, walkwayMaterial, 72, 16, .04
);
scene.add(siteGroup);