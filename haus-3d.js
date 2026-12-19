const config = window.HAUS_KONFIGURATION;
const plot = config.plot;
const houseStartZ = plot.length - plot.rearSetback - config.siteFeatures.garage.depth - plot.houseLength;
const houseBaseY = plot.slope * (houseStartZ + plot.houseLength) + .4;
const houseCenterZ = houseStartZ + plot.houseLength / 2;
const plotCenterY = plot.slope * plot.length / 2;
const siteGroup = new THREE.Group();
siteGroup.rotation.y = THREE.MathUtils.degToRad(plot.rotation);
siteGroup.position.set(
  -plot.length * Math.sin(siteGroup.rotation.y) / 2,
  0,
  plot.length * (1 - Math.cos(siteGroup.rotation.y)) / 2
);
const siteAxesGroup = new THREE.Group();
siteAxesGroup.name = 'siteAxes';
siteGroup.add(siteAxesGroup);
const dark = matchMedia('(prefers-color-scheme:dark)').matches;
const scene = new THREE.Scene();
scene.background = new THREE.Color(dark ? 0x1b2026 : 0xdfe9f2).convertSRGBToLinear();

const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 200);
const sceneTarget = siteGroup.localToWorld(new THREE.Vector3(0, plotCenterY, plot.length / 2));
cam.position.set(sceneTarget.x + 23, sceneTarget.y + 20, sceneTarget.z - 24);
const ren = new THREE.WebGLRenderer({ antialias: true });
ren.shadowMap.enabled = true;
ren.shadowMap.type = THREE.PCFSoftShadowMap;
ren.outputEncoding = THREE.sRGBEncoding;
ren.toneMapping = THREE.ACESFilmicToneMapping;
ren.toneMappingExposure = .82;
ren.setSize(innerWidth, innerHeight);
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(ren.domElement);

const ctl = new THREE.OrbitControls(cam, ren.domElement);
ctl.target.copy(sceneTarget);
ctl.update();
const planCam = new THREE.OrthographicCamera(-6, 6, 6, -6, .1, 100);
planCam.up.set(0, 0, -1);
const housePlanTarget = siteGroup.localToWorld(new THREE.Vector3(0, houseBaseY, houseCenterZ));
planCam.position.set(housePlanTarget.x, housePlanTarget.y + 18, housePlanTarget.z);
planCam.lookAt(housePlanTarget);
const planCtl = new THREE.OrbitControls(planCam, ren.domElement);
planCtl.target.copy(housePlanTarget);
planCtl.enableRotate = false;
planCtl.enableDamping = false;
planCtl.screenSpacePanning = true;
planCtl.enabled = false;
planCtl.update();
function resizePlanCamera() {
  const aspect = innerWidth / innerHeight;
  const height = Math.max(10.8, plot.houseLength + 1, (plot.houseWidth + 1) / aspect);
  const width = height * aspect;
  planCam.left = -width / 2;
  planCam.right = width / 2;
  planCam.top = height / 2;
  planCam.bottom = -height / 2;
  planCam.updateProjectionMatrix();
}
resizePlanCamera();
const ambientLight = new THREE.HemisphereLight(0xc9d5e0, 0x51483e, .35);
scene.add(ambientLight);
const sun = new THREE.DirectionalLight(0xfff5e8, .55);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 12;
sun.shadow.camera.top = 16;
sun.shadow.camera.bottom = -12;
scene.add(sun);
const sunTarget = new THREE.Object3D();
sunTarget.position.copy(siteGroup.localToWorld(new THREE.Vector3(0, houseBaseY + 1.2, houseCenterZ)));
scene.add(sunTarget);
sun.target = sunTarget;

function updateLighting() {
  const azimuth = THREE.MathUtils.degToRad(Number(document.getElementById('sunAzimuth').value));
  const elevation = THREE.MathUtils.degToRad(Number(document.getElementById('sunElevation').value));
  const distance = 20;
  const horizontalDistance = Math.cos(elevation) * distance;
  sun.position.set(
    sunTarget.position.x + Math.sin(azimuth) * horizontalDistance,
    sunTarget.position.y + Math.sin(elevation) * distance,
    sunTarget.position.z + Math.cos(azimuth) * horizontalDistance
  );
  sun.intensity = Number(document.getElementById('sunStrength').value);
  ambientLight.intensity = Number(document.getElementById('ambientStrength').value);
  ren.toneMappingExposure = Number(document.getElementById('exposure').value);

  [
    ['sunAzimuth', 'sunAzimuthValue', 0],
    ['sunElevation', 'sunElevationValue', 0],
    ['sunStrength', 'sunStrengthValue', 2],
    ['ambientStrength', 'ambientStrengthValue', 2],
    ['exposure', 'exposureValue', 2]
  ].forEach(([inputId, valueId, decimals]) => {
    const value = Number(document.getElementById(inputId).value);
    document.getElementById(valueId).textContent = value.toFixed(decimals).replace('.', ',');
  });
}

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 80),
  new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? '#2c3a2c' : '#a9c79a').convertSRGBToLinear(), roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -1.5, plot.length / 2);
ground.receiveShadow = true;
scene.add(ground);

const material = (color, roughness = .78, metalness = 0) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).convertSRGBToLinear(), roughness, metalness });
const plotGroup = new THREE.Group();
plotGroup.name = 'plot';
const plotGrassMaterial = material('#899f6e', .95);
const walkwayMaterial = material('#565246', .92);
const roadMaterial = material('#36393a', .95);
const plotSideMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#8a7257').convertSRGBToLinear(),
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
const frontRoadEndZ = -plot.frontRoadLength;
addPlotQuad([
  [-plot.widthAtStreet / 2, .02, 0],
  [plot.widthAtStreet / 2, .02, 0],
  [plot.widthAtStreet / 2, plot.slope * frontRoadEndZ + .02, frontRoadEndZ],
  [-plot.widthAtStreet / 2, plot.slope * frontRoadEndZ + .02, frontRoadEndZ]
], roadMaterial);
siteGroup.add(plotGroup);
const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .22 });
const tint = (c, a) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), a).getHexString();
const typeNames = { sofa: 'Sofa', pillow: 'Dekokissen', coffeeTable: 'Couchtisch', roundCoffeeTable: 'Runder Couchtisch', diningTable: 'Esstisch', desk: 'Schreibtisch', chair: 'Stuhl', stool: 'Barhocker', armchair: 'Sessel', pouf: 'Sitzpouf', rug: 'Teppich', bookshelf: 'Bücherregal', floorLamp: 'Stehlampe', plant: 'Zimmerpflanze', curtain: 'Vorhang', seatWindowFrame: 'Sitzfenster', mediaConsole: 'TV-Sideboard', tv: 'Fernseher', island: 'Kücheninsel', tallCabinet: 'Hochschrank', wallCabinet: 'Hängeschrank', baseCabinet: 'Unterschrank', cabinet: 'Schrank', wardrobe: 'Kleiderschrank', hiddenDoor: 'Versteckte Tür (HWR)', countertop: 'Arbeitsplatte', coffeeMachine: 'Kaffeemaschine', appliance: 'Gerät', oven: 'Backofen', microwave: 'Mikrowelle', cuttingBoard: 'Schneidebrett', washer: 'Waschmaschine', bed: 'Bett', shower: 'Dusche', bathtub: 'Badewanne', toilet: 'WC', vanity: 'Waschtisch', hob: 'Kochfeld' };
typeNames.tvFeatureWall = 'TV-Akzentwand';
const texCache = {};
function floorMaterial(color, w, d) {
  const oakVinyl = color === '#d9bf93';
  if (!texCache[color]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d');
    if (oakVinyl) {
      let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let r = 0; r < 6; r++) {
        const h = 256 / 6, off = rnd() * 256;
        for (let k = -2; k < 2; k++) {
          g.fillStyle = `hsl(${30 + rnd() * 6},${40 + rnd() * 10}%,${60 + rnd() * 10}%)`;
          g.fillRect(off + k * 170, r * h, 170, h);
          g.fillStyle = 'rgba(60,40,20,.35)'; g.fillRect(off + k * 170, r * h, 2, h);
        }
        g.fillStyle = 'rgba(60,40,20,.3)'; g.fillRect(0, r * h, 256, 2);
      }
    } else {
      g.fillStyle = color; g.fillRect(0, 0, 256, 256); g.fillStyle = '#98a4a9';
      g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 256); g.fillRect(0, 126, 256, 3); g.fillRect(126, 0, 3, 256);
    }
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    texCache[color] = t;
  }
  const t = texCache[color].clone(); t.needsUpdate = true; t.repeat.set(w / 1.2, d / 1.2);
  return new THREE.MeshStandardMaterial({ map: t, roughness: oakVinyl ? .55 : .35 });
}
const wallMaterial = material('#ffffff', .92);
const outerWallMaterial = material('#d8cfbb', .9);
const windowGlassMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color('#8fb7c9').convertSRGBToLinear(),
  transparent: true,
  opacity: .32,
  depthWrite: false,
  side: THREE.DoubleSide
});
const windowFrameMaterial = material('#f8f6ef', .36, .12);
const roofMaterial = material(config.roof.material);
const doorLeafMaterial = material('#eee9df', .72);
const doorPanelMaterial = material('#ddd6ca', .8);
const doorHandleMaterial = material('#92754f', .38, .55);
const doorTrackMaterial = material('#777d7c', .55, .25);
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

const foundationMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#a9a69e').convertSRGBToLinear(),
  roughness: .9,
  side: THREE.DoubleSide
});
const foundationBottomAtLocalZ0 = plot.slope * houseRoot.position.z - houseBaseY - .02;
const foundationBottomAtLocalZEnd = plot.slope * (
  houseRoot.position.z + Math.cos(houseRoot.rotation.y) * plot.houseLength
) - houseBaseY - .02;
const foundationVertices = [
  [0, -.1, 0],
  [plot.houseWidth, -.1, 0],
  [plot.houseWidth, -.1, plot.houseLength],
  [0, -.1, plot.houseLength],
  [0, foundationBottomAtLocalZ0, 0],
  [plot.houseWidth, foundationBottomAtLocalZ0, 0],
  [plot.houseWidth, foundationBottomAtLocalZEnd, plot.houseLength],
  [0, foundationBottomAtLocalZEnd, plot.houseLength]
];
const foundationGeometry = new THREE.BufferGeometry();
foundationGeometry.setAttribute('position', new THREE.Float32BufferAttribute(foundationVertices.flat(), 3));
foundationGeometry.setIndex([
  0, 1, 2, 0, 2, 3,
  4, 6, 5, 4, 7, 6,
  0, 4, 5, 0, 5, 1,
  1, 5, 6, 1, 6, 2,
  2, 6, 7, 2, 7, 3,
  3, 7, 4, 3, 4, 0
]);
foundationGeometry.computeVertexNormals();
const foundation = new THREE.Mesh(foundationGeometry, foundationMaterial);
foundation.receiveShadow = true;
foundation.castShadow = true;
houseRoot.add(foundation);

function housePlanPoint(x, y) {
  const point = new THREE.Vector3(
    (x - F.ground.ox) / F.ground.s,
    0,
    (y - F.ground.oy) / F.ground.s
  ).applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
  point.x += houseRoot.position.x;
  point.z += houseRoot.position.z;
  return point;
}

function addSiteBox(parent, width, height, depth, meshMaterial, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    meshMaterial
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const garageConfig = config.siteFeatures.garage;
const garageAccessDoor = config.doors.ground.find(door => door.garageAccess);
if (!garageAccessDoor) throw new Error('Die Garagentür zum HWR ist nicht konfiguriert.');
const garageAnchor = housePlanPoint(
  garageAccessDoor.start + garageAccessDoor.width / 2,
  F.ground.oy
);
const garageGroup = new THREE.Group();
garageGroup.name = 'garage';
garageGroup.position.set(garageAnchor.x, houseBaseY, houseRoot.position.z);
garageGroup.rotation.x = -Math.atan(plot.slope);
const garageWallMaterial = material('#e4dfd5', .88);
const garageRoofMaterial = material('#777a78', .82);
const garageFloorMaterial = material('#85847f', .92);
const garageDoorMaterial = material('#d7d6d1', .75);
const garageTrackMaterial = material('#777b7a', .72, .12);
const garageAccessWidth = garageConfig.accessDoorWidth / F.ground.s;
const garageAccessHeight = garageConfig.accessDoorHeight;
const garageDoorWidth = Math.min(garageConfig.doorWidth, garageConfig.depth - .4);
const garageDoorHeight = Math.min(2.15, garageConfig.height - .25);
addSiteBox(
  garageGroup,
  garageConfig.width,
  .28,
  garageConfig.depth,
  foundationMaterial,
  0,
  -.26,
  garageConfig.depth / 2
);
addSiteBox(
  garageGroup,
  garageConfig.width,
  .12,
  garageConfig.depth,
  garageFloorMaterial,
  0,
  -.06,
  garageConfig.depth / 2
);
addSiteBox(
  garageGroup,
  .16,
  garageConfig.height,
  garageConfig.depth,
  garageWallMaterial,
  -garageConfig.width / 2 + .08,
  garageConfig.height / 2,
  garageConfig.depth / 2
);
const garageAccessSideWidth = (garageConfig.width - garageAccessWidth) / 2;
[-1, 1].forEach(side => {
  addSiteBox(
    garageGroup,
    garageAccessSideWidth,
    garageConfig.height,
    .16,
    garageWallMaterial,
    side * (garageAccessWidth / 2 + garageAccessSideWidth / 2),
    garageConfig.height / 2,
    .08
  );
});
addSiteBox(
  garageGroup,
  garageAccessWidth,
  garageConfig.height - garageAccessHeight,
  .16,
  garageWallMaterial,
  0,
  garageAccessHeight + (garageConfig.height - garageAccessHeight) / 2,
  .08
);
const garageDoorSideDepth = (garageConfig.depth - garageDoorWidth) / 2;
[-1, 1].forEach(side => {
  addSiteBox(
    garageGroup,
    .16,
    garageConfig.height,
    garageDoorSideDepth,
    garageWallMaterial,
    garageConfig.width / 2 - .08,
    garageConfig.height / 2,
    garageConfig.depth / 2 +
      side * (garageDoorWidth / 2 + garageDoorSideDepth / 2)
  );
});
addSiteBox(
  garageGroup,
  .16,
  garageConfig.height - garageDoorHeight,
  garageDoorWidth,
  garageWallMaterial,
  garageConfig.width / 2 - .08,
  garageDoorHeight + (garageConfig.height - garageDoorHeight) / 2,
  garageConfig.depth / 2
);
addSiteBox(
  garageGroup,
  .035,
  garageDoorHeight - .03,
  garageDoorWidth - .05,
  garageDoorMaterial,
  garageConfig.width / 2 + .015,
  garageDoorHeight / 2,
  garageConfig.depth / 2
);
for (let panel = 1; panel < 4; panel++) {
  addSiteBox(
    garageGroup,
    .012,
    .018,
    garageDoorWidth - .08,
    garageTrackMaterial,
    garageConfig.width / 2 + .04,
    garageDoorHeight * panel / 4,
    garageConfig.depth / 2
  );
}
[-1, 1].forEach(side => {
  addSiteBox(
    garageGroup,
    .035,
    garageDoorHeight,
    .025,
    garageTrackMaterial,
    garageConfig.width / 2 + .03,
    garageDoorHeight / 2,
    garageConfig.depth / 2 + side * (garageDoorWidth / 2 - .0175)
  );
});
addSiteBox(
  garageGroup,
  garageConfig.width,
  garageConfig.height,
  .16,
  garageWallMaterial,
  0,
  garageConfig.height / 2,
  garageConfig.depth - .08
);
const garageRoof = addSiteBox(
  garageGroup,
  garageConfig.width + .12,
  .16,
  garageConfig.depth,
  garageRoofMaterial,
  0,
  garageConfig.height + .08,
  garageConfig.depth / 2
);
garageRoof.name = 'garageRoof';
siteGroup.add(garageGroup);

const garageOuterX = garageAnchor.x + garageConfig.width / 2;
const drivewayCenterZ = houseRoot.position.z + garageConfig.depth / 2;
const drivewayEndX = plotWidthAt(drivewayCenterZ) / 2 - plot.walkwayWidth;
const drivewayLength = Math.max(0, drivewayEndX - garageOuterX);
if (drivewayLength > .05) {
  const drivewayGroup = new THREE.Group();
  drivewayGroup.name = 'garageDriveway';
  const drivewayStartY = houseBaseY + Math.sin(Math.atan(plot.slope)) * garageConfig.depth / 2;
  const drivewayEndY = plot.slope * drivewayCenterZ + .02;
  drivewayGroup.position.set(
    garageOuterX,
    (drivewayStartY + drivewayEndY) / 2 - .06,
    drivewayCenterZ
  );
  drivewayGroup.rotation.z = Math.atan((drivewayEndY - drivewayStartY) / drivewayLength);
  addSiteBox(
    drivewayGroup,
    drivewayLength,
    .12,
    garageDoorWidth,
    material('#777570', .9),
    drivewayLength / 2,
    0,
    0
  );
  siteGroup.add(drivewayGroup);
}

const entranceDoor = config.doors.ground.find(door => door.entrance);
if (!entranceDoor) throw new Error('Die Haustür ist nicht konfiguriert.');
const entrancePoint = housePlanPoint(
  F.ground.ox,
  entranceDoor.start + entranceDoor.width / 2
);
const entranceGroup = new THREE.Group();
entranceGroup.name = 'entrance';
entranceGroup.position.set(entrancePoint.x, houseBaseY, entrancePoint.z);
entranceGroup.rotation.y = houseYaw;
const stepCount = 3;
const stepDepth = .26;
const stepWidth = 1.5;
const entranceGroundY = plot.slope * entrancePoint.z + .02;
const stepRise = Math.max(0, (houseBaseY - entranceGroundY) / stepCount);
const stepMaterial = material('#85847f', .88);
const stepTreadMaterial = material('#c5c1b6', .78);
const stepTreadThickness = .045;
for (let step = 0; step < stepCount; step++) {
  const stepX = -(step + .5) * stepDepth;
  addSiteBox(
    entranceGroup,
    stepDepth,
    stepRise,
    stepWidth,
    stepMaterial,
    stepX,
    -(step + .5) * stepRise,
    0
  );
  addSiteBox(
    entranceGroup,
    stepDepth + .03,
    stepTreadThickness,
    stepWidth + .1,
    stepTreadMaterial,
    stepX - .015,
    -step * stepRise - stepTreadThickness / 2 + .005,
    0
  );
}
const canopyMaterial = material('#353b3d', .48, .18);
const canopyWoodMaterial = material('#9a7652', .72);
addSiteBox(entranceGroup, 1.05, .08, 1.55, canopyMaterial, -.48, 2.38, 0);
addSiteBox(entranceGroup, .9, .025, 1.4, canopyWoodMaterial, -.48, 2.325, 0);
[-.62, .62].forEach(z => {
  const brace = addSiteBox(entranceGroup, .9, .035, .035, canopyMaterial, -.43, 2.18, z);
  brace.rotation.z = Math.atan2(.32, -.8);
});
siteGroup.add(entranceGroup);

const terraceConfig = config.siteFeatures.terrace;
const terraceAccessDoors = config.doors.ground.filter(door => door.terraceAccess);
if (terraceAccessDoors.length !== 2) {
  throw new Error('Für die Terrasse müssen genau zwei Zugänge konfiguriert sein.');
}
const terraceAccessPoints = terraceAccessDoors.map(door => housePlanPoint(
  door.fixed + F.ground.s * .18,
  door.start + door.width / 2
));
const terraceAnchor = new THREE.Vector3(
  terraceAccessPoints[0].x,
  0,
  terraceAccessPoints.reduce((total, point) => total + point.z, 0) / terraceAccessPoints.length
);
const terraceGroup = new THREE.Group();
terraceGroup.name = 'terrace';
terraceGroup.position.set(terraceAnchor.x, houseBaseY, terraceAnchor.z);
terraceGroup.rotation.y = houseYaw;
const terraceBaseMaterial = material('#967044', .82);
const terraceBoardMaterials = [
  material('#ad8050', .72),
  material('#b58a59', .72),
  material('#a77b4c', .72),
];
addSiteBox(
  terraceGroup,
  terraceConfig.width,
  .14,
  terraceConfig.length,
  terraceBaseMaterial,
  terraceConfig.width / 2,
  -.07,
  0
);
const terraceBoardDepth = .12;
for (let z = -terraceConfig.length / 2 + terraceBoardDepth / 2;
  z < terraceConfig.length / 2;
  z += .14) {
  const boardIndex = Math.round((z + terraceConfig.length / 2) / .14);
  addSiteBox(
    terraceGroup,
    terraceConfig.width - .04,
    .025,
    terraceBoardDepth,
    terraceBoardMaterials[boardIndex % terraceBoardMaterials.length],
    terraceConfig.width / 2,
    .0125,
    z
  );
}
const terraceDeckBottom = houseBaseY - .14;
[.14, terraceConfig.width - .14].forEach(x => {
  [-terraceConfig.length / 2 + .14, terraceConfig.length / 2 - .14].forEach(z => {
    const siteZ = terraceAnchor.z - Math.sin(houseYaw) * x + Math.cos(houseYaw) * z;
    const groundY = plot.slope * siteZ + .02;
    const postHeight = terraceDeckBottom - groundY;
    if (postHeight > .05) {
      addSiteBox(
        terraceGroup,
        .14,
        postHeight,
        .14,
        garageFloorMaterial,
        x,
        (groundY + terraceDeckBottom) / 2 - houseBaseY,
        z
      );
    }
  });
});
siteGroup.add(terraceGroup);
