
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 140),
  new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? HAUS_THEME.garden.greenDark : HAUS_THEME.scene.grass).convertSRGBToLinear(), roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -1.5, 20);
ground.receiveShadow = true;
scene.add(ground);

const material = (color, roughness = .78, metalness = 0) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).convertSRGBToLinear(), roughness, metalness });
const plotGroup = new THREE.Group();
plotGroup.name = 'plot';
const plotGrassMaterial = material(HAUS_THEME.scene.grass, .95);
const neighborGrassMaterial = material(HAUS_THEME.scene.grass, .97);
const walkwayMaterial = material(HAUS_THEME.scene.walkway, .92);
const roadMaterial = material(HAUS_THEME.scene.road, .95);
const plotSideMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.scene.sideEarth).convertSRGBToLinear(),
  roughness: .95,
  side: THREE.DoubleSide
});
function addPlotQuad(points, meshMaterial) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.receiveShadow = true;
  plotGroup.add(mesh);
}
function plotWidthAt(z) {
  const progress = z / plot.length;
  return plot.widthAtStreet + (plot.widthAtRear - plot.widthAtStreet) * progress;
}
function plotSection(z) {
  const halfWidth = plotWidthAt(z) / 2;
  const y = plot.slope * z;
  return [[-halfWidth, y, z], [halfWidth, y, z]];
}
const plotFront = plotSection(0);
const plotRear = plotSection(plot.length);
const plotBottomY = -1.5;
addPlotQuad([
  plotFront[1],
  plotFront[0],
  plotRear[0],
  plotRear[1]
], plotGrassMaterial);
addPlotQuad([
  plotFront[0],
  plotRear[0],
  [plotRear[0][0], plotBottomY, plot.length],
  [plotFront[0][0], plotBottomY, 0]
], plotSideMaterial);
addPlotQuad([
  plotFront[1],
  plotRear[1],
  [plotRear[1][0], plotBottomY, plot.length],
  [plotFront[1][0], plotBottomY, 0]
], plotSideMaterial);
addPlotQuad([
  plotFront[0],
  plotFront[1],
  [plotFront[1][0], plotBottomY, 0],
  [plotFront[0][0], plotBottomY, 0]
], plotSideMaterial);
addPlotQuad([
  plotRear[0],
  plotRear[1],
  [plotRear[1][0], plotBottomY, plot.length],
  [plotRear[0][0], plotBottomY, plot.length]
], plotSideMaterial);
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
const frontRoadEndZ = -plot.frontRoadLength;
const frontRoadHalfWidth = plot.widthAtStreet / 2 + neighborConfig.propertyWidth;
addPlotQuad([
  [-frontRoadHalfWidth, .02, 0],
  [frontRoadHalfWidth, .02, 0],
  [frontRoadHalfWidth, plot.slope * frontRoadEndZ + .02, frontRoadEndZ],
  [-frontRoadHalfWidth, plot.slope * frontRoadEndZ + .02, frontRoadEndZ]
], roadMaterial);
siteGroup.add(plotGroup);
const edgeMaterial = new THREE.LineBasicMaterial({ color: new THREE.Color(HAUS_THEME.neutrals.black), transparent: true, opacity: .22 });
const tint = (c, a) => '#' + new THREE.Color(c).lerp(new THREE.Color(HAUS_THEME.walls.interior), a).getHexString();
const typeNames = { sofa: 'Sofa', pillow: 'Dekokissen', coffeeTable: 'Couchtisch', roundCoffeeTable: 'Runder Couchtisch', diningTable: 'Esstisch', desk: 'Schreibtisch', chair: 'Stuhl', stool: 'Barhocker', armchair: 'Sessel', pouf: 'Sitzpouf', rug: 'Teppich', bookshelf: 'Bücherregal', floorLamp: 'Stehlampe', plant: 'Zimmerpflanze', curtain: 'Vorhang', seatWindowFrame: 'Sitzfenster', mediaConsole: 'TV-Sideboard', tv: 'Fernseher', island: 'Kücheninsel', tallCabinet: 'Hochschrank', wallCabinet: 'Hängeschrank', baseCabinet: 'Unterschrank', cabinet: 'Schrank', wardrobe: 'Kleiderschrank', hiddenDoor: 'Versteckte Tür (HWR)', countertop: 'Arbeitsplatte', coffeeMachine: 'Kaffeemaschine', appliance: 'Gerät', oven: 'Backofen', microwave: 'Mikrowelle', cuttingBoard: 'Schneidebrett', washer: 'Waschmaschine', bed: 'Bett', shower: 'Dusche', bathtub: 'Badewanne', toilet: 'WC', vanity: 'Waschtisch', hob: 'Kochfeld' };
typeNames.tvFeatureWall = 'TV-Akzentwand';
const texCache = {};
function floorMaterial(color, w, d) {
  const oakVinyl = color === HAUS_THEME.oak.floor;
  if (!texCache[color]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d');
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
const wallMaterial = material(HAUS_THEME.walls.interior, .92);
const outerWallMaterial = material(HAUS_THEME.walls.exterior, .9);
const windowGlassMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(HAUS_THEME.scene.glass).convertSRGBToLinear(),
  transparent: true,
  opacity: .32,
  depthWrite: false,
  side: THREE.DoubleSide
});
const windowFrameMaterial = material(HAUS_THEME.neutrals.white, .36, .12);
const roofMaterial = material(config.roof.material);
const doorLeafMaterial = material(HAUS_THEME.neutrals.white, .72);
const doorPanelMaterial = material(HAUS_THEME.neutrals.linen, .8);
const doorHandleMaterial = material(HAUS_THEME.oak.surface, .38, .55);
const doorTrackMaterial = material(HAUS_THEME.neutrals.metal, .55, .25);
const F = config.factors;
let groundDoorActuators = [];
let upperDoorActuators = [];
let doorOpeningDegrees = 0;
const groundGroup = new THREE.Group();
const upperGroup = new THREE.Group();
const stairGroup = new THREE.Group();
const houseRoot = new THREE.Group();
const houseYaw = THREE.MathUtils.degToRad(plot.houseRotation);
const houseLocalCenter = new THREE.Vector3(plot.houseWidth / 2, 0, plot.houseLength / 2)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
houseRoot.position.set(
  plotWidthAt(houseStartZ + plot.houseLength) / 2 - plot.sideSetback,
  houseBaseY,
  houseCenterZ - houseLocalCenter.z
);
houseRoot.rotation.y = houseYaw;
const houseWorldYaw = siteGroup.rotation.y + houseRoot.rotation.y;
upperGroup.position.y = F.upper.y;
houseRoot.add(groundGroup, upperGroup, stairGroup);
siteGroup.add(houseRoot);
addPlotQuad([
  [plot.widthAtStreet / 2, .02, 0],
  [plot.widthAtStreet / 2 - plot.walkwayWidth, .02, 0],
  [plot.widthAtRear / 2 - plot.walkwayWidth, plot.slope * plot.length + .02, plot.length],
  [plot.widthAtRear / 2, plot.slope * plot.length + .02, plot.length]
], walkwayMaterial);
scene.add(siteGroup);
