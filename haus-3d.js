const config = window.HAUS_KONFIGURATION;
const plot = config.plot;
const neighborConfig = config.siteFeatures.neighbors;
if (
  !config.variants.garage.length ||
  !config.variants.cellar.length ||
  !config.variants.kitchenIsland ||
  !config.variants.kitchenIsland.length
) {
  throw new Error('Garage-, Keller- und Kücheninselvarianten müssen konfiguriert sein.');
}
let activeVariant = {
  garage: config.variants.garage[0],
  cellar: config.variants.cellar[0],
  kitchenIsland: config.variants.kitchenIsland[0],
};
const houseStartZ =
  plot.length - plot.rearSetback - config.siteFeatures.garage.depth -
  plot.houseLength + activeVariant.garage.houseShiftZ;
const houseBaseY =
  plot.slope * (houseStartZ + plot.houseLength) + .4 +
  activeVariant.cellar.exposedHeight;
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
const planDown = new THREE.Vector3(0, 0, 1)
  .applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    siteGroup.rotation.y + THREE.MathUtils.degToRad(plot.houseRotation)
  );
planCam.up.copy(planDown).negate();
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
sun.shadow.camera.left = -40;
sun.shadow.camera.right = 40;
sun.shadow.camera.top = 40;
sun.shadow.camera.bottom = -40;
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
const sunTarget = new THREE.Object3D();
sunTarget.position.copy(siteGroup.localToWorld(new THREE.Vector3(0, houseBaseY + 1.2, houseCenterZ)));
scene.add(sunTarget);
sun.target = sunTarget;

const solarYear = 2025;
const dayNumber = (month, day) =>
  Math.floor((Date.UTC(solarYear, month, day) - Date.UTC(solarYear, 0, 1)) / 86400000) + 1;
const lastSundayInMarch = 31 - new Date(Date.UTC(solarYear, 2, 31)).getUTCDay();
const lastSundayInOctober = 31 - new Date(Date.UTC(solarYear, 9, 31)).getUTCDay();
const daylightSavingStart = dayNumber(2, lastSundayInMarch);
const daylightSavingEnd = dayNumber(9, lastSundayInOctober);

function calculateSunPosition(dayOfYear, localTimeHours) {
  const latitude = THREE.MathUtils.degToRad(config.solarSite.latitude);
  const longitude = config.solarSite.longitude;
  const solarTimeHours = localTimeHours + config.solarSite.timeOffsetHours;
  const timezoneOffsetHours =
    dayOfYear >= daylightSavingStart && dayOfYear < daylightSavingEnd ? 2 : 1;
  const gamma = 2 * Math.PI / 365 *
    (dayOfYear - 1 + (solarTimeHours - 12) / 24);
  const equationOfTimeMinutes = 229.18 * (
    .000075 +
    .001868 * Math.cos(gamma) -
    .032077 * Math.sin(gamma) -
    .014615 * Math.cos(2 * gamma) -
    .040849 * Math.sin(2 * gamma)
  );
  const declination =
    .006918 -
    .399912 * Math.cos(gamma) +
    .070257 * Math.sin(gamma) -
    .006758 * Math.cos(2 * gamma) +
    .000907 * Math.sin(2 * gamma) -
    .002697 * Math.cos(3 * gamma) +
    .00148 * Math.sin(3 * gamma);
  const solarTimeMinutes = solarTimeHours * 60 + equationOfTimeMinutes +
    4 * (longitude - timezoneOffsetHours * 15);
  const hourAngle = THREE.MathUtils.degToRad(180 - solarTimeMinutes / 4);
  const elevation = Math.asin(THREE.MathUtils.clamp(
    Math.sin(latitude) * Math.sin(declination) +
    Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle),
    -1,
    1
  ));
  const east = -Math.cos(declination) * Math.sin(hourAngle);
  const north = Math.cos(latitude) * Math.sin(declination) -
    Math.sin(latitude) * Math.cos(declination) * Math.cos(hourAngle);
  const azimuth = (Math.atan2(east, north) + 2 * Math.PI) % (2 * Math.PI);
  return { azimuth, elevation };
}

function updateLighting() {
  const dayOfYear = Number(document.getElementById('seasonDay').value);
  const localTimeHours = Number(document.getElementById('dayTime').value);
  const { azimuth, elevation } = calculateSunPosition(dayOfYear, localTimeHours);
  const distance = 20;
  const horizontalDistance = Math.cos(elevation) * distance;
  sun.position.set(
    sunTarget.position.x + Math.sin(azimuth) * horizontalDistance,
    sunTarget.position.y + Math.sin(elevation) * distance,
    sunTarget.position.z + Math.cos(azimuth) * horizontalDistance
  );
  sun.intensity = Number(document.getElementById('sunStrength').value) *
    THREE.MathUtils.clamp(Math.sin(elevation) * 1.5, 0, 1);
  ambientLight.intensity = Number(document.getElementById('ambientStrength').value);
  ren.toneMappingExposure = Number(document.getElementById('exposure').value);

  const selectedDate = new Date(Date.UTC(solarYear, 0, dayOfYear));
  const date = `${String(selectedDate.getUTCDate()).padStart(2, '0')}.` +
    `${String(selectedDate.getUTCMonth() + 1).padStart(2, '0')}.`;
  const selectedTimeMinutes = Math.round(localTimeHours * 60);
  const time = `${String(Math.floor(selectedTimeMinutes / 60)).padStart(2, '0')}:` +
    `${String(selectedTimeMinutes % 60).padStart(2, '0')}`;
  document.getElementById('seasonDateValue').textContent = date;
  document.getElementById('dayTimeValue').textContent = time;

  [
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
const neighborGrassMaterial = material('#81926e', .97);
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
foundation.name = 'foundation';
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

const neighborPropertiesGroup = new THREE.Group();
neighborPropertiesGroup.name = 'neighborProperties';
siteGroup.add(neighborPropertiesGroup);
const neighborWindowFrameMaterial = material('#f4f1e9', .4, .08);
const neighborDoorMaterial = material('#76614d', .76);

function addNeighborWindow(parent, x, y, z, width, height, side = 0) {
  if (side === 0) {
    addSiteBox(
      parent,
      width + .12,
      height + .12,
      .07,
      neighborWindowFrameMaterial,
      x,
      y,
      z
    );
    addSiteBox(
      parent,
      width,
      height,
      .035,
      windowGlassMaterial,
      x,
      y,
      z - .055
    );
    addSiteBox(
      parent,
      .035,
      height,
      .04,
      neighborWindowFrameMaterial,
      x,
      y,
      z - .08
    );
  } else {
    const innerWallX = -side * neighborConfig.houseWidth / 2;
    const frameX = innerWallX - side * .04;
    addSiteBox(
      parent,
      .07,
      height + .12,
      width + .12,
      neighborWindowFrameMaterial,
      frameX,
      y,
      z
    );
    addSiteBox(
      parent,
      .035,
      height,
      width,
      windowGlassMaterial,
      frameX - side * .035,
      y,
      z
    );
    addSiteBox(
      parent,
      .04,
      height,
      .035,
      neighborWindowFrameMaterial,
      frameX - side * .06,
      y,
      z
    );
  }
}

function addNeighborHouse(side, appearance) {
  const frontZ = neighborConfig.streetSetback;
  const houseWidth = neighborConfig.houseWidth;
  const houseLength = neighborConfig.houseLength;
  const eavesHeight = neighborConfig.eavesHeight + neighborConfig.heightIncrease;
  const roofRise = neighborConfig.roofRise;
  const secondStoryWindowY =
    neighborConfig.eavesHeight + neighborConfig.heightIncrease / 2 + .05;
  const wallMaterial = material(appearance.wallColor, .9);
  wallMaterial.side = THREE.DoubleSide;
  const roofMaterial = material(appearance.roofColor, .86);
  const boundaryX = side * plotWidthAt(frontZ + houseLength / 2) / 2;
  const house = new THREE.Group();
  house.name = side < 0 ? 'neighborHouseLeft' : 'neighborHouseRight';
  house.position.set(
    boundaryX + side * houseWidth / 2,
    plot.slope * frontZ + .02,
    frontZ
  );
  house.rotation.x = -Math.atan(plot.slope);
  neighborPropertiesGroup.add(house);

  addSiteBox(
    house,
    houseWidth,
    eavesHeight,
    houseLength,
    wallMaterial,
    0,
    eavesHeight / 2,
    houseLength / 2
  );

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-houseWidth / 2, eavesHeight);
  gableShape.lineTo(houseWidth / 2, eavesHeight);
  gableShape.lineTo(0, eavesHeight + roofRise);
  gableShape.closePath();
  const gableGeometry = new THREE.ShapeGeometry(gableShape);
  [0, houseLength].forEach(z => {
    const gable = new THREE.Mesh(gableGeometry, wallMaterial);
    gable.position.z = z;
    gable.castShadow = true;
    gable.receiveShadow = true;
    house.add(gable);
  });

  const roofHalfWidth = houseWidth / 2;
  const roofSlopeLength = Math.hypot(roofHalfWidth, roofRise);
  [-1, 1].forEach(roofSide => {
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(roofSlopeLength, .18, houseLength),
      roofMaterial
    );
    roof.position.set(
      roofSide * roofHalfWidth / 2,
      eavesHeight + roofRise / 2,
      houseLength / 2
    );
    roof.rotation.z = -roofSide * Math.atan(roofRise / roofHalfWidth);
    roof.castShadow = true;
    roof.receiveShadow = true;
    house.add(roof);
  });

  addSiteBox(house, 1.05, 2.15, .08, neighborDoorMaterial, 0, 1.075, -.045);
  [1.55, secondStoryWindowY].forEach(y => {
    [-2.25, 2.25].forEach(x => {
      addNeighborWindow(house, x, y, -.045, 1.15, 1.25);
    });
  });
  [-1.15, 1.15].forEach(x => {
    addNeighborWindow(
      house,
      x,
      eavesHeight + .62,
      -.045,
      .72,
      .72
    );
  });
  [1.65, secondStoryWindowY].forEach(y => {
    [2.8, 7.1].forEach(z => {
      addNeighborWindow(
        house,
        0,
        y,
        z,
        1.35,
        1.35,
        side
      );
    });
  });
}

addNeighborHouse(-1, neighborConfig.houses.terraceSide);
addNeighborHouse(1, neighborConfig.houses.drivewaySide);
const terraceSideWallStartZ = neighborConfig.streetSetback + neighborConfig.houseLength;
const terraceSideWallEndZ = plot.length;
const terraceSideWallStartX = -plotWidthAt(terraceSideWallStartZ) / 2;
const terraceSideWallEndX = -plotWidthAt(terraceSideWallEndZ) / 2;
const terraceSideWallMaterial = material('#938f86', .92);
terraceSideWallMaterial.side = THREE.DoubleSide;
function addBoundaryWall(parent, startX, startZ, endX, endZ, height, thickness, meshMaterial, name) {
  const dx = endX - startX;
  const dz = endZ - startZ;
  const length = Math.hypot(dx, dz);
  const halfNormalX = dz / length * thickness / 2;
  const halfNormalZ = -dx / length * thickness / 2;
  const startY = plot.slope * startZ + .02;
  const endY = plot.slope * endZ + .02;
  const vertices = [
    [startX + halfNormalX, startY, startZ + halfNormalZ],
    [endX + halfNormalX, endY, endZ + halfNormalZ],
    [endX + halfNormalX, endY + height, endZ + halfNormalZ],
    [startX + halfNormalX, startY + height, startZ + halfNormalZ],
    [startX - halfNormalX, startY, startZ - halfNormalZ],
    [endX - halfNormalX, endY, endZ - halfNormalZ],
    [endX - halfNormalX, endY + height, endZ - halfNormalZ],
    [startX - halfNormalX, startY + height, startZ - halfNormalZ],
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices.flat(), 3)
  );
  geometry.setIndex([
    0, 1, 2, 0, 2, 3,
    4, 6, 5, 4, 7, 6,
    0, 3, 7, 0, 7, 4,
    1, 5, 6, 1, 6, 2,
    3, 2, 6, 3, 6, 7,
    0, 4, 5, 0, 5, 1,
  ]);
  geometry.computeVertexNormals();
  const wall = new THREE.Mesh(geometry, meshMaterial);
  wall.name = name;
  wall.castShadow = true;
  wall.receiveShadow = true;
  parent.add(wall);
}
addBoundaryWall(
  neighborPropertiesGroup,
  terraceSideWallStartX,
  terraceSideWallStartZ,
  terraceSideWallEndX,
  terraceSideWallEndZ,
  neighborConfig.rearBoundaryWallHeight,
  neighborConfig.rearBoundaryWallThickness,
  terraceSideWallMaterial,
  'terraceSideRearBoundaryWall'
);
const drivewaySideWallStartX = plotWidthAt(terraceSideWallStartZ) / 2;
const drivewaySideWallEndX = plotWidthAt(terraceSideWallEndZ) / 2;
addBoundaryWall(
  neighborPropertiesGroup,
  drivewaySideWallStartX,
  terraceSideWallStartZ,
  drivewaySideWallEndX,
  terraceSideWallEndZ,
  neighborConfig.drivewaySideBoundaryWallHeight,
  neighborConfig.rearBoundaryWallThickness,
  terraceSideWallMaterial,
  'drivewaySideRearBoundaryWall'
);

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
let garageDrivewayGroup = null;
let garageDrivewaySurface = null;
if (drivewayLength > .05) {
  garageDrivewayGroup = new THREE.Group();
  garageDrivewayGroup.name = 'garageDriveway';
  const drivewayStartY = houseBaseY;
  const drivewayEndY = plot.slope * drivewayCenterZ + .02;
  garageDrivewayGroup.position.set(
    garageOuterX,
    (drivewayStartY + drivewayEndY) / 2 - .06,
    drivewayCenterZ
  );
  garageDrivewayGroup.rotation.z = Math.atan((drivewayEndY - drivewayStartY) / drivewayLength);
  garageDrivewaySurface = addSiteBox(
    garageDrivewayGroup,
    drivewayLength,
    .12,
    garageDoorWidth,
    material('#777570', .9),
    drivewayLength / 2,
    0,
    0
  );
  siteGroup.add(garageDrivewayGroup);
}
garageGroup.visible = activeVariant.garage.enabled;
if (garageDrivewayGroup) garageDrivewayGroup.visible = activeVariant.garage.enabled;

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
const entranceStepMeshes = [];
for (let step = 0; step < stepCount; step++) {
  const stepX = -(step + .5) * stepDepth;
  const stepMesh = addSiteBox(
    entranceGroup,
    stepDepth,
    stepRise,
    stepWidth,
    stepMaterial,
    stepX,
    -(step + .5) * stepRise,
    0
  );
  const treadMesh = addSiteBox(
    entranceGroup,
    stepDepth + .03,
    stepTreadThickness,
    stepWidth + .1,
    stepTreadMaterial,
    stepX - .015,
    -step * stepRise - stepTreadThickness / 2 + .005,
    0
  );
  entranceStepMeshes.push({ stepMesh, treadMesh, index: step });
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
const terracePosts = [];
[.14, terraceConfig.width - .14].forEach(x => {
  [-terraceConfig.length / 2 + .14, terraceConfig.length / 2 - .14].forEach(z => {
    const siteZ = terraceAnchor.z - Math.sin(houseYaw) * x + Math.cos(houseYaw) * z;
    const groundY = plot.slope * siteZ + .02;
    const postHeight = terraceDeckBottom - groundY;
    if (postHeight > .05) {
      const post = addSiteBox(
        terraceGroup,
        .14,
        postHeight,
        .14,
        garageFloorMaterial,
        x,
        (groundY + terraceDeckBottom) / 2 - houseBaseY,
        z
      );
      terracePosts.push({ mesh: post, x, z, initialHeight: postHeight });
    }
  });
});
siteGroup.add(terraceGroup);

const gardenConfig = config.siteFeatures.garden;
const gardenGroup = new THREE.Group();
gardenGroup.name = 'garden';
siteGroup.add(gardenGroup);
const gardenSphereGeometry = new THREE.SphereGeometry(1, 10, 8);
const shrubMaterials = [
  material('#668052', .94),
  material('#789260', .94),
  material('#58734a', .94),
];
const treeLeafMaterials = [
  material('#607c4c', .92),
  material('#718b58', .92),
  material('#526e43', .92),
];
const barkMaterial = material('#76583e', .96);
const mulchMaterial = material('#594a3b', .98);
const gardenEdgeMaterial = material('#aaa69b', .9);
const gardenSoilMaterial = material('#5b4b3b', .98);
const grassMaterials = [
  material('#728b54', .92),
  material('#8c9a5b', .92),
  material('#657d4b', .92),
];
const grassBladeGeometry = new THREE.ConeGeometry(.075, .58, 5);
const flowerStemMaterial = material('#667d4a', .9);
const flowerMaterials = [
  material('#d8c8d8', .78),
  material('#e4d7b8', .78),
  material('#c7d4d7', .78),
];
function addGardenSphere(parent, x, y, z, scale, meshMaterial) {
  const mesh = new THREE.Mesh(gardenSphereGeometry, meshMaterial);
  mesh.position.set(x, y, z);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addShrub(x, z, scale = 1, baseHeight = .02, parent = gardenGroup) {
  const shrub = new THREE.Group();
  shrub.position.set(x, plot.slope * z + baseHeight, z);
  parent.add(shrub);
  addGardenSphere(shrub, 0, .28 * scale, 0, [.42 * scale, .34 * scale, .4 * scale], shrubMaterials[0]);
  addGardenSphere(shrub, -.22 * scale, .23 * scale, .04 * scale, [.29 * scale, .25 * scale, .3 * scale], shrubMaterials[1]);
  addGardenSphere(shrub, .2 * scale, .24 * scale, -.06 * scale, [.31 * scale, .27 * scale, .29 * scale], shrubMaterials[2]);
}

const flowerStemGeometry = new THREE.CylinderGeometry(.012, .018, .34, 5);
function addFlowerCluster(x, z, baseHeight = .02, scale = 1) {
  const flowers = new THREE.Group();
  flowers.position.set(x, plot.slope * z + baseHeight, z);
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

function addOrnamentalGrass(x, z, baseHeight = .2, scale = 1) {
  const grass = new THREE.Group();
  grass.position.set(x, plot.slope * z + baseHeight, z);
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

const treeConfig = gardenConfig.tree;
const treeGroup = new THREE.Group();
treeGroup.position.set(treeConfig.x, plot.slope * treeConfig.z + .02, treeConfig.z);
gardenGroup.add(treeGroup);
const treeBase = new THREE.Group();
treeBase.rotation.x = -Math.atan(plot.slope);
treeGroup.add(treeBase);
const treeMulch = new THREE.Mesh(
  new THREE.CylinderGeometry(1.45, 1.45, .06, 24),
  mulchMaterial
);
treeMulch.position.y = .03;
treeMulch.receiveShadow = true;
treeBase.add(treeMulch);
const gardenStoneGeometry = new THREE.DodecahedronGeometry(1, 0);
const gardenStoneMaterial = material('#aaa79b', .94);
[
  [-1.22, .13, -.15, [.28, .17, .24]],
  [.98, .13, -.78, [.32, .19, .23]],
  [.62, .13, 1.18, [.24, .16, .2]],
].forEach(([x, y, z, scale]) => {
  const stone = new THREE.Mesh(gardenStoneGeometry, gardenStoneMaterial);
  stone.position.set(x, y, z);
  stone.scale.set(scale[0], scale[1], scale[2]);
  stone.rotation.set(.18, x, -.12);
  stone.castShadow = true;
  treeBase.add(stone);
});
const treeTrunk = new THREE.Mesh(
  new THREE.CylinderGeometry(.1, .17, 1.55, 8),
  barkMaterial
);
treeTrunk.position.y = .78;
treeTrunk.castShadow = true;
treeGroup.add(treeTrunk);
[
  [0, 2.15, 0, [1.05, 1.05, 1.0], 0],
  [-.63, 1.95, .18, [.72, .76, .72], 1],
  [.58, 2.05, -.12, [.78, .82, .76], 2],
  [.05, 2.75, .08, [.7, .74, .7], 1],
].forEach(([x, y, z, scale, materialIndex]) => {
  addGardenSphere(treeGroup, x, y, z, scale, treeLeafMaterials[materialIndex]);
});
[
  [1.22, 0],
  [-1.22, 0],
  [0, 1.22],
  [0, -1.22],
  [.86, .86],
  [-.86, -.86],
].forEach(([x, z]) => {
  addFlowerCluster(treeConfig.x + x, treeConfig.z + z, .08, .72);
});

const frontBorderConfig = gardenConfig.frontBorder;
const frontBorder = new THREE.Group();
frontBorder.position.set(
  frontBorderConfig.x,
  plot.slope * frontBorderConfig.z + .02,
  frontBorderConfig.z
);
frontBorder.rotation.x = -Math.atan(plot.slope);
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
const streetHedge = gardenConfig.streetHedge;
const streetHedgeStartX = -plot.widthAtStreet / 2 + streetHedge.inset;
const streetHedgeEndX = plot.widthAtStreet / 2 - streetHedge.inset;
const streetHedgeGroup = new THREE.Group();
streetHedgeGroup.name = 'streetHedge';
gardenGroup.add(streetHedgeGroup);
const drivewayOpeningHalfWidth =
  streetHedge.drivewayOpeningWidth / 2 + streetHedge.scale * .52;
for (let x = streetHedgeStartX; x <= streetHedgeEndX; x += streetHedge.spacing) {
  if (Math.abs(x - drivewayEndX) <= drivewayOpeningHalfWidth) continue;
  addShrub(x, streetHedge.z, streetHedge.scale, streetHedge.baseHeight, streetHedgeGroup);
}
for (let index = 0; index < frontBorderConfig.flowerCount; index++) {
  const z = frontBorderConfig.z - frontBorderConfig.length / 2 + .75 +
    index * (frontBorderConfig.length - 1.5) / (frontBorderConfig.flowerCount - 1);
  addFlowerCluster(frontBorderConfig.x + .42, z, .18, .9);
}

const terraceBedConfig = gardenConfig.terraceBed;
const terraceOutward = new THREE.Vector3(1, 0, 0)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
const terraceBedOffset = terraceConfig.width + terraceBedConfig.offset + terraceBedConfig.width / 2;
const terraceBedX = terraceAnchor.x + terraceOutward.x * terraceBedOffset;
const terraceBedZ = terraceAnchor.z + terraceOutward.z * terraceBedOffset;
const terraceBed = new THREE.Group();
terraceBed.position.set(terraceBedX, plot.slope * terraceBedZ + .02, terraceBedZ);
terraceBed.rotation.x = -Math.atan(plot.slope);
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

const benchConfig = gardenConfig.bench;
const gardenBench = new THREE.Group();
gardenBench.name = 'gardenBench';
gardenBench.position.set(
  benchConfig.x,
  plot.slope * benchConfig.z + .02,
  benchConfig.z
);
gardenBench.rotation.x = -Math.atan(plot.slope);
gardenGroup.add(gardenBench);
const benchWoodMaterial = material('#896644', .76);
const benchFrameMaterial = material('#414849', .48, .22);
[-.13, .13].forEach(x => {
  [-.62, .62].forEach(z => {
    addSiteBox(gardenBench, .07, .43, .07, benchFrameMaterial, x, .23, z);
  });
  addSiteBox(gardenBench, .25, .06, 1.5, benchWoodMaterial, x, .46, 0);
});
[-.62, .62].forEach(z => {
  addSiteBox(gardenBench, .06, .7, .06, benchFrameMaterial, .28, .81, z);
});
[.66, .88, 1.1].forEach(y => {
  addSiteBox(gardenBench, .055, .13, 1.5, benchWoodMaterial, .28, y, 0);
});

const pathLightBodyMaterial = material('#3e4848', .42, .3);
const pathLightLensMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#f2e7c9').convertSRGBToLinear(),
  emissive: new THREE.Color('#d7b76b').convertSRGBToLinear(),
  emissiveIntensity: .38,
  roughness: .38,
});
gardenConfig.pathLights.forEach(z => {
  const light = new THREE.Group();
  light.name = 'gardenPathLight';
  light.position.set(
    plotWidthAt(z) / 2 - plot.walkwayWidth - .3,
    plot.slope * z + .02,
    z
  );
  light.rotation.x = -Math.atan(plot.slope);
  gardenGroup.add(light);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(.1, .12, .07, 12),
    pathLightBodyMaterial
  );
  base.position.y = .035;
  light.add(base);
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(.035, .05, .53, 10),
    pathLightBodyMaterial
  );
  post.position.y = .33;
  light.add(post);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(.055, .07, .09, 12),
    pathLightLensMaterial
  );
  lens.position.y = .64;
  light.add(lens);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(.075, .07, .035, 12),
    pathLightBodyMaterial
  );
  cap.position.y = .702;
  light.add(cap);
});
