const config = window.HAUS_KONFIGURATION;
const plot = config.plot;
const houseStartX = plot.roadDepth + (plot.length - plot.roadDepth - plot.houseLength) / 2;
const houseBaseY = plot.slope * (houseStartX + plot.houseLength) + .15;
const houseCenterX = houseStartX + plot.houseLength / 2;
const plotCenterY = plot.slope * plot.length / 2;
const siteGroup = new THREE.Group();
siteGroup.rotation.y = THREE.MathUtils.degToRad(plot.rotation);
siteGroup.position.set(
  plot.length * (1 - Math.cos(siteGroup.rotation.y)) / 2,
  0,
  plot.length * Math.sin(siteGroup.rotation.y) / 2
);
const siteAxesGroup = new THREE.Group();
siteAxesGroup.name = 'siteAxes';
siteGroup.add(siteAxesGroup);
const dark = matchMedia('(prefers-color-scheme:dark)').matches;
const scene = new THREE.Scene();
scene.background = new THREE.Color(dark ? 0x1b2026 : 0xdfe9f2).convertSRGBToLinear();

const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 200);
const sceneTarget = siteGroup.localToWorld(new THREE.Vector3(plot.length / 2, plotCenterY, 0));
cam.position.set(sceneTarget.x + 23, sceneTarget.y + 20, sceneTarget.z + 24);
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
const housePlanTarget = siteGroup.localToWorld(new THREE.Vector3(houseCenterX, houseBaseY, 0));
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
  const height = Math.max(10.8, (plot.houseLength + 1) / aspect, plot.houseWidth + 1);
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
sunTarget.position.copy(siteGroup.localToWorld(new THREE.Vector3(houseCenterX, houseBaseY + 1.2, 0)));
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
ground.position.set(plot.length / 2, -1.5, 0);
ground.receiveShadow = true;
scene.add(ground);

const material = (color, roughness = .78, metalness = 0) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).convertSRGBToLinear(), roughness, metalness });
const plotGroup = new THREE.Group();
plotGroup.name = 'plot';
const plotGrassMaterial = material('#899f6e', .95);
const roadMaterial = material('#44484a', .98);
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
function plotWidthAt(x) {
  const progress = x / plot.length;
  return plot.widthAtStreet + (plot.widthAtRear - plot.widthAtStreet) * progress;
}
function plotSection(x, elevationOffset = 0) {
  const halfWidth = plotWidthAt(x) / 2;
  const y = plot.slope * x + elevationOffset;
  return [[x, y, -halfWidth], [x, y, halfWidth]];
}
const plotFront = plotSection(0);
const plotRear = plotSection(plot.length);
const plotStreetEnd = plotSection(plot.roadDepth, .025);
const plotBottomY = -1.5;
addPlotQuad([
  plotFront[0],
  plotFront[1],
  plotRear[1],
  plotRear[0]
], plotGrassMaterial);
addPlotQuad([
  plotFront[0],
  plotFront[1],
  plotStreetEnd[1],
  plotStreetEnd[0]
], roadMaterial);
addPlotQuad([
  plotFront[0],
  plotRear[0],
  [plot.length, plotBottomY, plotRear[0][2]],
  [0, plotBottomY, plotFront[0][2]]
], plotSideMaterial);
addPlotQuad([
  plotFront[1],
  plotRear[1],
  [plot.length, plotBottomY, plotRear[1][2]],
  [0, plotBottomY, plotFront[1][2]]
], plotSideMaterial);
addPlotQuad([
  plotFront[0],
  plotFront[1],
  [0, plotBottomY, plotFront[1][2]],
  [0, plotBottomY, plotFront[0][2]]
], plotSideMaterial);
addPlotQuad([
  plotRear[0],
  plotRear[1],
  [plot.length, plotBottomY, plotRear[1][2]],
  [plot.length, plotBottomY, plotRear[0][2]]
], plotSideMaterial);
siteGroup.add(plotGroup);
const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .22 });
const tint = (c, a) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), a).getHexString();
const typeNames = { sofa: 'Sofa', pillow: 'Dekokissen', coffeeTable: 'Couchtisch', roundCoffeeTable: 'Runder Couchtisch', diningTable: 'Esstisch', desk: 'Schreibtisch', chair: 'Stuhl', stool: 'Barhocker', armchair: 'Sessel', pouf: 'Sitzpouf', rug: 'Teppich', bookshelf: 'Bücherregal', floorLamp: 'Stehlampe', plant: 'Zimmerpflanze', curtain: 'Vorhang', seatWindowFrame: 'Sitzfenster', mediaConsole: 'TV-Sideboard', tv: 'Fernseher', island: 'Kücheninsel', tallCabinet: 'Hochschrank', wallCabinet: 'Hängeschrank', baseCabinet: 'Unterschrank', cabinet: 'Schrank', wardrobe: 'Kleiderschrank', hiddenDoor: 'Versteckte Tür (HWR)', countertop: 'Arbeitsplatte', coffeeMachine: 'Kaffeemaschine', appliance: 'Gerät', oven: 'Backofen', microwave: 'Mikrowelle', cuttingBoard: 'Schneidebrett', washer: 'Waschmaschine', bed: 'Bett', shower: 'Dusche', bathtub: 'Badewanne', toilet: 'WC', vanity: 'Waschtisch', hob: 'Kochfeld' };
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
const houseYaw = Math.PI / 2 + THREE.MathUtils.degToRad(plot.houseRotation);
const houseLocalCenter = new THREE.Vector3(plot.houseWidth / 2, 0, plot.houseLength / 2)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
houseRoot.position.set(
  houseStartX + plot.houseLength / 2 - houseLocalCenter.x,
  houseBaseY,
  -houseLocalCenter.z
);
houseRoot.rotation.y = houseYaw;
const houseWorldYaw = siteGroup.rotation.y + houseRoot.rotation.y;
upperGroup.position.y = F.upper.y;
houseRoot.add(groundGroup, upperGroup, stairGroup);
siteGroup.add(houseRoot);
scene.add(siteGroup);

const foundationMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#a9a69e').convertSRGBToLinear(),
  roughness: .9,
  side: THREE.DoubleSide
});
const foundationBottomAtLocalZ0 = plot.slope * houseRoot.position.x - houseBaseY - .02;
const foundationBottomAtLocalZEnd = plot.slope * (
  houseRoot.position.x + Math.sin(houseRoot.rotation.y) * plot.houseLength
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

function box(group, factor, x0, y0, x1, y1, bottom, top, meshMaterial) {
  const width = (x1 - x0) / factor.s;
  const depth = (y1 - y0) / factor.s;
  const height = top - bottom;
  if (height < .001) return;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), meshMaterial);
  mesh.position.set(
    (x0 - factor.ox) / factor.s + width / 2,
    bottom + height / 2,
    (y0 - factor.oy) / factor.s + depth / 2
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

let knee = 2.2;
let roofTan = Math.tan(Math.PI / 7.2);
const upperRoofHeight = x => knee + Math.min(x, 8.5 - x) * roofTan;

function renderWall(group, factor, spec) {
  const { x, y, width, depth } = spec;
  const horizontal = width > depth;
  const start = horizontal ? x : y;
  const end = start + (horizontal ? width : depth);
  const openings = spec.openings || [];
  let points = [start, end];
  openings.forEach(opening => points.push(opening.start, opening.start + opening.width));
  if (spec.upper) {
    for (let position = start + 30; position < end; position += 30) points.push(position);
  }
  points = [...new Set(points)].sort((a, b) => a - b);

  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    const center = (from + to) / 2;
    const opening = openings.find(item => center > item.start && center < item.start + item.width);
    let height = 2.5;
    if (spec.upper) {
      const xm = horizontal
        ? (center - factor.ox) / factor.s
        : (x + width / 2 - factor.ox) / factor.s;
      height = spec.outer ? upperRoofHeight(xm) : Math.min(2.5, upperRoofHeight(xm));
    }
    const segment = (bottom, top) => horizontal
      ? box(group, factor, from, y, to, y + depth, bottom, top, spec.outer ? outerWallMaterial : wallMaterial)
      : box(group, factor, x, from, x + width, to, bottom, top, spec.outer ? outerWallMaterial : wallMaterial);
    if (opening) {
      segment(0, Math.min(opening.bottom, height));
      if (height > opening.top) segment(opening.top, height);
    } else {
      segment(0, height);
    }
  }
}

function textSprite(text, sub, w, h, scale, color = '#1d2328') {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d'); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8;
  const lines = sub ? [[text, 'bold 52px system-ui,sans-serif', h * .42], [sub, '36px system-ui,sans-serif', h * .8]] : [[text, 'bold 56px system-ui,sans-serif', h * .66]];
  lines.forEach(([t, f, y]) => { c.font = f; c.strokeStyle = 'rgba(255,255,255,.92)'; c.strokeText(t, w / 2, y); c.fillStyle = color; c.fillText(t, w / 2, y); });
  const map = new THREE.CanvasTexture(canvas); map.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true }));
  s.scale.set(scale, scale * h / w, 1); s.renderOrder = 9; return s;
}
function makeLabel(text, factor, x, y, sub) {
  const s = textSprite(text, sub, 512, 160, 2.6);
  s.position.set((x - factor.ox) / factor.s, 1.4, (y - factor.oy) / factor.s); s.userData.label = true; return s;
}

const axisOrigin = new THREE.Vector3(0, .08, -plot.widthAtStreet / 2 - 1.2);
const coordinateAxes = new THREE.AxesHelper(2.5);
coordinateAxes.position.copy(axisOrigin);
siteAxesGroup.add(coordinateAxes);
[
  ['X+', new THREE.Vector3(2.9, .15, 0), '#d44b3f'],
  ['Y+', new THREE.Vector3(0, 2.9, 0), '#32834c'],
  ['Z+', new THREE.Vector3(0, .15, 2.9), '#3278b7']
].forEach(([text, offset, color]) => {
  const label = textSprite(text, null, 512, 160, 1.5, color);
  label.position.copy(axisOrigin).add(offset);
  siteAxesGroup.add(label);
});

const streetStart = new THREE.Vector3(0, .06, 0);
const streetRise = new THREE.Vector3(plot.roadDepth, plot.slope * plot.roadDepth, 0);
siteAxesGroup.add(new THREE.ArrowHelper(
  streetRise.clone().normalize(),
  streetStart,
  streetRise.length(),
  0xffc857,
  .42,
  .22
));
const streetGradeLabel = textSprite('+7% bergauf', null, 512, 160, 1.8, '#765500');
streetGradeLabel.position.set(
  plot.roadDepth / 2,
  plot.slope * plot.roadDepth / 2 + .75,
  0
);
siteAxesGroup.add(streetGradeLabel);
const streetStartLabel = textSprite('0,00 m', null, 512, 160, 1.25, '#765500');
streetStartLabel.position.set(0, .28, 1.2);
siteAxesGroup.add(streetStartLabel);
const streetEndLabel = textSprite('+0,25 m', null, 512, 160, 1.25, '#765500');
streetEndLabel.position.set(plot.roadDepth, plot.slope * plot.roadDepth + .28, 1.2);
siteAxesGroup.add(streetEndLabel);

const gradeStart = new THREE.Vector3(0, .06, -plot.widthAtStreet / 2 - .45);
const gradeEnd = new THREE.Vector3(
  plot.length,
  plot.slope * plot.length + .06,
  -plot.widthAtRear / 2 - .45
);
const gradeVector = gradeEnd.clone().sub(gradeStart);
siteAxesGroup.add(new THREE.ArrowHelper(
  gradeVector.clone().normalize(),
  gradeStart,
  gradeVector.length(),
  0xe65c48,
  .7,
  .32
));
const gradeLabel = textSprite('X+ bergauf · 7% · +2,04 m', null, 512, 160, 2.2, '#a5362b');
gradeLabel.position.copy(gradeStart).addScaledVector(gradeVector, .5);
gradeLabel.position.y += .5;
gradeLabel.position.z -= 1.1;
siteAxesGroup.add(gradeLabel);

const dimMaterial = new THREE.LineBasicMaterial({ color: 0xd9480f, depthTest: false });
const doorSymbolMaterial = new THREE.MeshBasicMaterial({
  color: 0x1f2429,
  depthTest: false,
  depthWrite: false
});
const windowPlanMaterial = new THREE.MeshBasicMaterial({
  color: 0x121517,
  depthTest: false,
  depthWrite: false
});
const wardrobeLedMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color('#ffe0a6').convertSRGBToLinear()
});
const outlines = { ground: [28, 112, 1135, 1422], upper: [143, 154, 1219, 1428] };
const fmt = v => v.toFixed(2).replace('.', ',');
function dimLine(group, factor, x0, y0, x1, y1, z) {
  const p = (x, y) => new THREE.Vector3((x - factor.ox) / factor.s, z, (y - factor.oy) / factor.s);
  const a = p(x0, y0), b = p(x1, y1), dir = b.clone().sub(a).normalize();
  const n = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(.1);
  const line = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(
    [a, b, a.clone().add(n), a.clone().sub(n), b.clone().add(n), b.clone().sub(n)]), dimMaterial);
  line.renderOrder = 8; line.userData.dim = true; group.add(line);
  const s = textSprite(fmt(a.distanceTo(b)) + ' m', '', 256, 64, .85, '#b3360b');
  s.position.copy(a.clone().add(b).multiplyScalar(.5)); s.position.y += .08; s.userData.dim = true; group.add(s);
}
function renderDimensions(group, factor, labels, o) {
  labels.filter(l => l.rect).forEach(({ rect: [x0, y0, x1, y1] }) => {
    dimLine(group, factor, x0, y0 + 12, x1, y0 + 12, .03);
    dimLine(group, factor, x0 + 12, y0, x0 + 12, y1, .03);
  });
  dimLine(group, factor, o[0], o[1] - 35, o[2], o[1] - 35, 0);
  dimLine(group, factor, o[0] - 35, o[1], o[0] - 35, o[3], 0);
}

function renderFloors(group, factor, rows, thickness) {
  rows.forEach(row => box(
    group, factor, row.x, row.y, row.x + row.width, row.y + row.depth,
    -thickness, 0, floorMaterial(row.color, row.width / factor.s, row.depth / factor.s)
  ));
}

function closestFloorColor(floors, x, y) {
  let closestColor = floors[0].color;
  let closestDistance = Infinity;
  floors.forEach(floor => {
    const dx = Math.max(floor.x - x, 0, x - (floor.x + floor.width));
    const dy = Math.max(floor.y - y, 0, y - (floor.y + floor.depth));
    const distance = dx * dx + dy * dy;
    if (distance < closestDistance) {
      closestDistance = distance;
      closestColor = floor.color;
    }
  });
  return closestColor;
}

function renderWallFloors(group, factor, walls, floors, thickness) {
  walls.forEach(wall => {
    if (wall.width > wall.depth) {
      const middleY = wall.y + wall.depth / 2;
      const colorBefore = closestFloorColor(floors, wall.x + wall.width / 2, wall.y - 1);
      const colorAfter = closestFloorColor(floors, wall.x + wall.width / 2, wall.y + wall.depth + 1);
      box(group, factor, wall.x, wall.y, wall.x + wall.width, middleY, -thickness, 0, material(colorBefore));
      box(group, factor, wall.x, middleY, wall.x + wall.width, wall.y + wall.depth, -thickness, 0, material(colorAfter));
    } else {
      const middleX = wall.x + wall.width / 2;
      const colorBefore = closestFloorColor(floors, wall.x - 1, wall.y + wall.depth / 2);
      const colorAfter = closestFloorColor(floors, wall.x + wall.width + 1, wall.y + wall.depth / 2);
      box(group, factor, wall.x, wall.y, middleX, wall.y + wall.depth, -thickness, 0, material(colorBefore));
      box(group, factor, middleX, wall.y, wall.x + wall.width, wall.y + wall.depth, -thickness, 0, material(colorAfter));
    }
  });
}

function renderFurniture(parentGroup, factor, rows) {
  let group = parentGroup;
  const furnitureMaterial = (color, roughness = .72, metalness = 0) => material(color, roughness, metalness);
  const cylinder = (x, y, width, depth, bottom, top, radiusTop, radiusBottom, color) => {
    const height = top - bottom;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 24),
      furnitureMaterial(color)
    );
    mesh.position.set(
      (x + width / 2 - factor.ox) / factor.s,
      bottom + height / 2,
      (y + depth / 2 - factor.oy) / factor.s
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const frontCylinder = (row, bottom, top, radius, color) => {
    const height = top - bottom;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 24),
      furnitureMaterial(color, .34, .18)
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(
      (row.x + row.width / 2 - factor.ox) / factor.s,
      bottom + height / 2,
      (row.y + row.depth - factor.oy) / factor.s + .012
    );
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  rows.forEach(row => {
    const { x, y, width, depth, height, color, accentColor, type = 'box' } = row;
    group = new THREE.Group(); parentGroup.add(group);
    const swap = row.rotation === 90 || row.rotation === 270;
    group.userData.info = `${row.name || typeNames[type] || 'Möbel'}: ${fmt((swap ? depth : width) / factor.s)} × ${fmt((swap ? width : depth) / factor.s)} m, Höhe ${fmt(height - (row.baseHeight || 0))} m`;
    const base = row.baseHeight || 0;
    const rotation = [90, 180, 270].includes(row.rotation) ? row.rotation : 0;
    const put = (...args) => { const mesh = rawPut(...args); if (mesh) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), edgeMaterial)); return mesh; };
    const rawPut = (px, py, w, d, bottom, top, shade = color) => {
      if (!rotation) {
        return box(group, factor, px, py, px + w, py + d, bottom, top, furnitureMaterial(shade));
      }

      const centerX = x + width / 2;
      const centerY = y + depth / 2;
      const offsetX = px + w / 2 - centerX;
      const offsetY = py + d / 2 - centerY;
      const [rx, ry, rw, rd] = rotation === 90 ? [-offsetY, offsetX, d, w] : rotation === 270 ? [offsetY, -offsetX, d, w] : [-offsetX, -offsetY, w, d];
      return box(group, factor, centerX + rx - rw / 2, centerY + ry - rd / 2, centerX + rx + rw / 2, centerY + ry + rd / 2, bottom, top, furnitureMaterial(shade));
    };

    if (type === 'seatWindowFrame') {
      const frameDepth = Math.min(10, depth * .15);
      const frameY = y + depth - frameDepth;
      const frameHeight = row.windowHead;
      const sillHeight = row.windowSill;
      const cushionColor = accentColor || '#e7ddd0';

      rawPut(x, y + 8, 14, depth - 8, .05, .46);
      rawPut(x + width - 14, y + 8, 14, depth - 8, .05, .46);
      rawPut(x + 14, y + 8, width - 28, 12, .05, .46);
      rawPut(x + 5, y + 5, width - 10, depth - 10, .46, .56, cushionColor);
      rawPut(x, frameY, frameDepth, frameDepth, .56, frameHeight + .14);
      rawPut(x + width - frameDepth, frameY, frameDepth, frameDepth, .56, frameHeight + .14);
      rawPut(x, frameY, width, frameDepth, frameHeight, frameHeight + .14);
      rawPut(x + frameDepth, frameY, width - 2 * frameDepth, frameDepth, sillHeight - .04, sillHeight + .04);
      return;
    }

    if (type === 'sofa') {
      const arm = Math.min(22, width * .08);
      const backDepth = Math.min(34, depth * .24);
      const frontInset = 12;
      const cushionGap = 4;
      const usableWidth = width - arm * 2;
      const cushionWidth = (usableWidth - cushionGap * 2) / 3;
      const cushionDepth = depth - frontInset - backDepth - cushionGap;

      rawPut(x + 6, y + 5, width - 12, depth - 10, .15, .34, '#8e8a84');
      [[x + 14, y + 12], [x + width - 26, y + 12],
        [x + 14, y + depth - 24], [x + width - 26, y + depth - 24]]
        .forEach(([legX, legY]) => rawPut(legX, legY, 12, 12, .04, .18, '#76624c'));

      rawPut(x, y + 5, arm, depth - 10, .28, height - .04, color);
      rawPut(x + width - arm, y + 5, arm, depth - 10, .28, height - .04, color);
      rawPut(x + arm, y + depth - backDepth, usableWidth, backDepth, .3, height, color);

      for (let index = 0; index < 3; index++) {
        const cushionX = x + arm + index * (cushionWidth + cushionGap);
        rawPut(cushionX, y + frontInset, cushionWidth, cushionDepth, .32, .52, '#d0cbc3');
        rawPut(cushionX, y + depth - backDepth + 4, cushionWidth, backDepth - 8, .42, height - .08, '#d0cbc3');
      }
      return;
    }

    if (type === 'rug') {
      const base = .005;
      const border = 8;
      const stripe = 4;
      rawPut(x, y, width, depth, base, base + height, color);
      const rugAccent = accentColor || tint(color, .12);
      rawPut(x + border, y + border, width - border * 2, stripe, base + height, base + height + .006, rugAccent);
      rawPut(x + border, y + depth - border - stripe, width - border * 2, stripe, base + height, base + height + .006, rugAccent);
      rawPut(x + border, y + border, stripe, depth - border * 2, base + height, base + height + .006, rugAccent);
      rawPut(x + width - border - stripe, y + border, stripe, depth - border * 2, base + height, base + height + .006, rugAccent);
      return;
    }

    if (type === 'armchair') {
      const arm = Math.min(13, width * .12, depth * .14);
      put(x + arm, y + 8, width - arm * 2, depth - 22, .1, .32, '#8a7868');
      put(x + arm + 5, y + 12, width - arm * 2 - 10, depth - 34, .32, .5, color);
      put(x + arm, y + depth - 24, width - arm * 2, 18, .28, height, color);
      put(x, y + 14, arm, depth - 22, .15, height, color);
      put(x + width - arm, y + 14, arm, depth - 22, .15, height, color);
      return;
    }

    if (type === 'pouf') {
      const radius = Math.min(width, depth) / factor.s * .46;
      cylinder(x, y, width, depth, .04, height * .65, radius * .92, radius, color);
      cylinder(x + 4, y + 4, width - 8, depth - 8, height * .65, height, radius * .88, radius * .92, accentColor || tint(color, .12));
      return;
    }

    if (type === 'roundCoffeeTable') {
      const radius = Math.min(width, depth) / factor.s * .46;
      cylinder(x, y, width, depth, height - .06, height, radius, radius, color);
      cylinder(x + width * .4, y + depth * .4, width * .2, depth * .2, .08, height - .06, .045, .055, '#76624c');
      cylinder(x + width * .28, y + depth * .28, width * .44, depth * .44, .04, .09, .2, .2, '#76624c');
      return;
    }

    if (type === 'bookshelf') {
      const back = Math.min(7, width * .12);
      const side = Math.min(7, depth * .08);
      put(x, y, back, depth, .04, height, color);
      put(x, y, width, side, .04, height, tint(color, .08));
      put(x, y + depth - side, width, side, .04, height, tint(color, .08));
      for (let shelf = 1; shelf <= 3; shelf++) {
        const level = height * shelf / 4;
        put(x + back, y + side, width - back, depth - side * 2, level, level + .045, '#b08d65');
        const bookCount = 4;
        const bookDepth = (depth - side * 2) / bookCount;
        ['#8c9e8e', '#c08f73', '#d2bd9e', '#71879a'].forEach((bookColor, index) => {
          put(x + back, y + side + index * bookDepth + 2, width - back - 3, bookDepth - 4,
            level + .05, Math.min(height, level + .35), bookColor);
        });
      }
      return;
    }

    if (type === 'floorLamp') {
      const centerX = x + width / 2;
      const centerY = y + depth / 2;
      cylinder(x + width * .2, y + depth * .2, width * .6, depth * .6, .02, .07, .13, .16, '#83745f');
      cylinder(centerX - 2, centerY - 2, 4, 4, .06, height - .3, .022, .022, '#796a54');
      cylinder(x, y, width, depth, height - .34, height, .14, .23, color);
      return;
    }

    if (type === 'plant') {
      const centerX = (x + width / 2 - factor.ox) / factor.s;
      const centerZ = (y + depth / 2 - factor.oy) / factor.s;
      cylinder(x + width * .1, y + depth * .1, width * .8, depth * .8, .02, .28, .13, .16, '#b08d65');
      const stemHeight = height * .55;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(.015, .02, stemHeight, 8),
        furnitureMaterial('#637c60')
      );
      stem.position.set(centerX, .28 + stemHeight / 2, centerZ);
      group.add(stem);
      [
        [-.16, .55, -.08, -.5], [.14, .72, .08, .45],
        [-.12, .91, .1, .55], [.16, 1.08, -.06, -.45],
        [-.04, 1.27, .02, .1]
      ].forEach(([offsetX, leafY, offsetZ, rotation]) => {
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(1, 10, 8),
          furnitureMaterial(leafY > 1 ? '#799171' : '#668267')
        );
        leaf.position.set(centerX + offsetX, Math.min(leafY, height - .08), centerZ + offsetZ);
        leaf.scale.set(.12, .25, .1);
        leaf.rotation.z = rotation;
        leaf.castShadow = true;
        group.add(leaf);
      });
      return;
    }

    if (type === 'curtain') {
      const panelWidth = Math.max(14, width * .16);
      put(x, y, panelWidth, depth, 0, height - .08, color);
      put(x + width - panelWidth, y, panelWidth, depth, 0, height - .08, color);
      put(x - 3, y + depth / 2 - 2, width + 6, 4, height - .08, height, '#9a866a');
      return;
    }

    if (type === 'tv') {
      put(x, y, width, depth, base, height, '#171b1e');
      rawPut(x + 4, y + depth - 2, width - 8, 1, base + .05, height - .05, '#323a3e');
      return;
    }

    if (type === 'pillow') {
      put(x, y, width, depth, base, height - .04, color);
      put(x + 4, y + 4, width - 8, depth - 8, height - .04, height, tint(color, .1));
      return;
    }

    if (type === 'coffeeTable' || type === 'diningTable' || type === 'desk') {
      const topThickness = type === 'diningTable' ? .07 : .055;
      const legWidth = type === 'diningTable' ? 8 : type === 'desk' ? 7 : 6;
      const insetX = Math.min(14, width * .15);
      const insetY = Math.min(14, depth * .12);
      put(x, y, width, depth, height - topThickness, height, color);
      [[x + insetX, y + insetY], [x + width - insetX - legWidth, y + insetY],
        [x + insetX, y + depth - insetY - legWidth], [x + width - insetX - legWidth, y + depth - insetY - legWidth]]
        .forEach(([legX, legY]) => put(legX, legY, legWidth, legWidth, .04, height - topThickness, '#514b45'));
      if (type === 'desk') {
        put(x + 9, y + depth - 10, width * .36, 7, .48, .64, '#b08d65');
        put(x + width * .18, y + depth - 2, 12, 2, .54, .57, '#77736d');
      }
      if (type === 'diningTable') {
        const chairWidth = 24;
        const chairDepth = 28;
        const chairPositions = [
          [x - chairWidth - 8, y + depth * .2],
          [x - chairWidth - 8, y + depth * .68],
          [x + width + 8, y + depth * .2],
          [x + width + 8, y + depth * .68]
        ];
        chairPositions.forEach(([chairX, chairY]) => {
          put(chairX + 3, chairY + 3, chairWidth - 6, chairDepth - 6, .05, .43, '#514b45');
          put(chairX, chairY, chairWidth, chairDepth, .43, .5, '#d7d1c7');
          put(chairX + (chairX < x ? 0 : chairWidth - 5), chairY, 5, chairDepth, .5, .86, '#7b766e');
        });
      }
      return;
    }

    if (type === 'chair') {
      const legWidth = 4;
      [[x + 4, y + 4], [x + width - legWidth - 4, y + 4],
        [x + 4, y + depth - legWidth - 4], [x + width - legWidth - 4, y + depth - legWidth - 4]]
        .forEach(([legX, legY]) => put(legX, legY, legWidth, legWidth, .04, .45, '#514b45'));
      put(x + 3, y + 3, width - 6, depth - 6, .45, .52, color);
      put(x + 3, y + 3, width - 6, 5, .51, height, '#77736d');
      return;
    }

    if (type === 'island') {
      put(x + 5, y + 5, width - 10, depth - 10, .05, height - .08, '#d1ccc3');
      put(x, y, width, depth, height - .08, height, '#f4f1eb');
      const moduleWidths = row.moduleWidths || Array(3).fill(width / 3);
      let moduleX = x;
      moduleWidths.forEach(moduleWidth => {
        put(moduleX + 3, y + depth - 9, moduleWidth - 6, 4, .45, .68, '#e6e1d8');
        put(moduleX + moduleWidth / 2 - 5, y + depth - 4, 10, 3, .56, .59, '#8b877f');
        moduleX += moduleWidth;
      });
      return;
    }

    if (type === 'hallNiche') {
      const benchDepth = Math.min(.46 * factor.s, depth);
      const benchY = y + depth - benchDepth;
      const benchHeight = .42;
      put(x + 2, benchY, width - 4, benchDepth, 0, benchHeight, '#c8c1b6');

      const drawerGap = 4;
      const drawerWidth = (width - drawerGap * 4) / 3;
      for (let drawer = 0; drawer < 3; drawer++) {
        const drawerX = x + drawerGap + drawer * (drawerWidth + drawerGap);
        put(drawerX, benchY - 2, drawerWidth, 4, .06, .37, '#d7d0c6');
      }
      rawPut(x + 5, benchY + 4, width - 10, benchDepth - 8, benchHeight, .52, '#d8c4a8');

      const panelY = y + depth - 7;
      put(x, panelY, width, 7, .52, 2.05, '#71513a');
      const slatCount = 22;
      const slatWidth = 4;
      const slatStep = (width - slatWidth) / (slatCount - 1);
      for (let slat = 0; slat < slatCount; slat++) {
        rawPut(
          x + slat * slatStep,
          panelY - 3,
          slatWidth,
          4,
          .52,
          2.05,
          slat % 2 ? '#a77a4f' : '#b18459'
        );
      }

      const hookCount = 5;
      for (let hook = 0; hook < hookCount; hook++) {
        const hookX = x + (hook + 1) * width / (hookCount + 1);
        put(hookX - 3, panelY - 2, 6, 3, 1.64, 1.73, '#252525');
        put(hookX - 1, panelY - 13, 2, 12, 1.65, 1.69, '#252525');
        put(hookX - 1, panelY - 13, 2, 3, 1.68, 1.77, '#252525');
      }

      const shelfDepth = .24 * factor.s;
      const shelfY = y + depth - shelfDepth;
      put(x, shelfY, width, shelfDepth, 2.05, 2.15, '#ad7b4d');
      box(group, factor, x + 8, shelfY - 2, x + width - 8, shelfY, 2.02, 2.04, wardrobeLedMaterial);
      return;
    }

    if (['tallCabinet', 'wallCabinet', 'baseCabinet', 'cabinet', 'wardrobe', 'mediaConsole'].includes(type)) {
      const bottom = type === 'wallCabinet' ? base : 0;
      put(x, y, width, depth, bottom, height, color);
      const frontY = y + depth - Math.max(3, depth * .06);
      const panelCount = Math.max(1, Math.round(width / 90));
      const panelWidth = width / panelCount;
      for (let i = 0; i < panelCount; i++) {
        const panelX = x + i * panelWidth;
        put(panelX + 3, frontY, panelWidth - 6, Math.max(3, depth * .06), bottom + .05, height - .05, tint(color, .16));
        if (panelCount > 1) {
          put(panelX + panelWidth - 8, frontY + 1, 3, Math.max(2, depth * .06 - 2), bottom + .65, Math.min(height - .15, bottom + 1.05), '#716b61');
        }
      }
      if (type === 'baseCabinet') {
        put(x, y, width, depth, .08, .15, '#766f65');
      }
      return;
    }

    if (type === 'hiddenDoor') {
      put(x, y, width, depth, 0, height, color);
      return;
    }

    if (type === 'countertop') {
      put(x, y, width, depth, height - .045, height, '#f4f1eb');
      return;
    }

    if (type === 'sink') {
      put(x, y, width, depth, height - .025, height, '#aebfc2');
      put(x + 5, y + 5, width - 10, depth - 10, height - .02, height + .003, '#738d93');
      put(x + 9, y + 9, width - 18, depth - 18, height + .004, height + .009, '#b8cbd0');
      return;
    }

    if (type === 'faucet') {
      cylinder(x + width * .35, y, width * .3, depth * .3, base, height, .018, .018, '#68777b');
      put(x + width * .2, y + depth * .25, width * .65, depth * .25, height - .06, height - .035, '#68777b');
      return;
    }

    if (type === 'coffeeMachine' || type === 'appliance') {
      put(x, y, width, depth, base, height, color);
      put(x + 4, y + depth - 4, width - 8, 3, base + .12, Math.min(height - .08, base + .25), '#323b3e');
      put(x + width * .28, y + depth - 5, width * .44, 3, base + .32, Math.min(height - .06, base + .39), '#d4e5e8');
      return;
    }

    if (type === 'applianceDetail') {
      put(x, y, width, depth, base, height, color);
      return;
    }

    if (type === 'oven') {
      put(x, y, width, depth, base, height, color);
      rawPut(x + 5, y + depth - 1, width - 10, 2, base + .08, height - .08, '#202629');
      rawPut(x + 9, y + depth, width - 18, 1, base + .16, height - .2, '#353e41');
      rawPut(x + 12, y + depth + 1, width * .4, 2, height - .12, height - .08, '#bdc6c3');
      rawPut(x + width * .62, y + depth + 1, width * .25, 2, height - .1, height - .06, '#b8d0d2');
      return;
    }

    if (type === 'microwave') {
      put(x, y, width, depth, base, height, color);
      rawPut(x + 4, y + depth - 1, width * .67, 2, base + .06, height - .06, '#202629');
      rawPut(x + 8, y + depth, width * .55, 1, base + .11, height - .11, '#394447');
      rawPut(x + width * .74, y + depth - 1, width * .19, 2, base + .05, height - .05, '#4d5555');
      rawPut(x + width * .76, y + depth + 1, width * .15, 2, height - .12, height - .08, '#b8d0d2');
      rawPut(x + width * .78, y + depth + 1, width * .1, 2, base + .13, base + .17, '#d6d8d2');
      return;
    }

    if (type === 'cuttingBoard') {
      put(x, y, width, depth, height - .025, height, color);
      put(x + width * .72, y + depth * .25, width * .07, depth * .48, height + .005, height + .009, '#ece4d7');
      return;
    }

    if (type === 'washer') {
      put(x, y, width, depth, 0, height, color);
      put(x + 3, y + depth - 6, width - 6, 4, height - .15, height - .04, '#d3d9d9');
      put(x + width * .12, y + depth - 7, width * .18, 3, height - .1, height - .065, '#58666b');
      frontCylinder(row, .13, .56, Math.min(width, depth) / factor.s * .31, '#566368');
      frontCylinder(row, .16, .51, Math.min(width, depth) / factor.s * .24, '#c5d5d8');
      return;
    }

    if (type === 'bed') {
      put(x + 3, y + 3, width - 6, depth - 6, .08, .24, '#8b7661');
      put(x, y, width, depth, .24, height - .06, '#f4f1eb');
      const headDepth = Math.min(28, depth * .18);
      put(x - 2, y - 2, width + 4, headDepth, height - .12, height + .12, '#a99a88');
      put(x + width * .08, y + headDepth, width * .38, depth * .16, height - .05, height + .03, '#fffdf8');
      put(x + width * .54, y + headDepth, width * .38, depth * .16, height - .05, height + .03, '#fffdf8');
      put(x + 6, y + depth * .42, width - 12, depth * .48, height - .04, height + .015, color);
      return;
    }

    if (type === 'shower') {
      put(x, y, width, depth, 0, .06, '#dcecf1');
      put(x + width * .62, y + depth * .3, 6, 6, .06, .075, '#8f9a9d');
      box(group, factor, x + width - 2, y + 4, x + width, y + depth, .06, 2, windowGlassMaterial);
      box(group, factor, x + 4, y + depth - 2, x + width * .62, y + depth, .06, 2, windowGlassMaterial);
      put(x + 8, y + 3, 4, 4, 1, 2.05, '#9da9aa');
      put(x + 4, y + 3, 14, 6, 1.95, 2.02, '#9da9aa');
      return;
    }

    if (type === 'hob') {
      put(x, y, width, depth, height, height + .012, '#1d2124');
      [[.3, .3], [.7, .3], [.3, .7], [.7, .7]].forEach(([fx, fy]) => cylinder(x + width * fx - 4, y + depth * fy - 4, 8, 8, height + .012, height + .02, .06, .06, '#3a4044'));
      return;
    }

    if (type === 'stool') {
      cylinder(x, y, width, depth, .64, .7, .17, .17, color);
      cylinder(x + width / 2 - 2, y + depth / 2 - 2, 4, 4, .05, .64, .02, .02, '#6b6f72');
      cylinder(x, y, width, depth, .02, .05, .14, .14, '#6b6f72');
      return;
    }

    if (type === 'bathtub') {
      const rim = 8;
      put(x + rim, y + rim, width - rim * 2, depth - rim * 2, .06, .22, '#f5f4ef');
      put(x + rim, y + rim, width - rim * 2, depth - rim * 2, .22, .24, '#cfe8ed');
      put(x, y, rim, depth, .06, height - .04, color);
      put(x + width - rim, y, rim, depth, .06, height - .04, color);
      put(x + rim, y, width - rim * 2, rim, .06, height - .04, color);
      put(x + rim, y + depth - rim, width - rim * 2, rim, .06, height - .04, color);
      put(x, y, width, rim, height - .06, height, '#fffdf8');
      put(x, y + depth - rim, width, rim, height - .06, height, '#fffdf8');
      put(x, y + rim, rim, depth - rim * 2, height - .06, height, '#fffdf8');
      put(x + width - rim, y + rim, rim, depth - rim * 2, height - .06, height, '#fffdf8');
      return;
    }

    if (type === 'toilet') {
      const cx = x + width * .5;
      const cy = y + depth * .6;
      put(cx - width * .32, y + depth * .04, width * .64, depth * .26, .04, .85, '#f8f8f4');
      cylinder(cx - width * .32, cy - depth * .2, width * .64, depth * .48, .34, .47, width / factor.s * .24, width / factor.s * .3, '#f4f5f2');
      cylinder(cx - width * .34, cy - depth * .2, width * .68, depth * .5, .47, .51, width / factor.s * .31, width / factor.s * .31, '#dfe4e2');
      return;
    }

    if (type === 'vanity') {
      put(x, y, width, depth, 0, height - .08, '#b9aa97');
      put(x - 3, y - 3, width + 6, depth + 6, height - .08, height, '#f1eee8');
      put(x, y + depth - 5, width, 3, .16, height - .16, '#8e877d');
      const basinW = width * .55;
      const basinD = depth * .42;
      put(x + (width - basinW) / 2, y + (depth - basinD) / 2, basinW, basinD, height, height + .025, '#c4d4d7');
      return;
    }

    put(x, y, width, depth, base, height, color);
  });
}

function renderWindows(group, factor, windows) {
  windows.forEach(window => {
    const { x, y, width, depth, sill, height } = window;
    const horizontal = width >= depth;
    const frameWidth = 4;
    const glassDepth = 2;
    const head = sill + height;

    if (horizontal) {
      const centerY = y + depth / 2;
      box(group, factor, x + frameWidth, centerY - glassDepth / 2, x + width - frameWidth, centerY + glassDepth / 2, sill + .05, head - .05, windowGlassMaterial);
      box(group, factor, x, y, x + frameWidth, y + depth, sill, head, windowFrameMaterial);
      box(group, factor, x + width - frameWidth, y, x + width, y + depth, sill, head, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, sill, sill + .05, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, head - .05, head, windowFrameMaterial);
      if (width > 150) box(group, factor, x + width / 2 - 2, y, x + width / 2 + 2, y + depth, sill, head, windowFrameMaterial);
    } else {
      const centerX = x + width / 2;
      box(group, factor, centerX - glassDepth / 2, y + frameWidth, centerX + glassDepth / 2, y + depth - frameWidth, sill + .05, head - .05, windowGlassMaterial);
      box(group, factor, x, y, x + width, y + frameWidth, sill, head, windowFrameMaterial);
      box(group, factor, x, y + depth - frameWidth, x + width, y + depth, sill, head, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, sill, sill + .05, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, head - .05, head, windowFrameMaterial);
      if (depth > 150) box(group, factor, x, y + depth / 2 - 2, x + width, y + depth / 2 + 2, sill, head, windowFrameMaterial);
    }
  });
}

function renderWindowPlanMarks(group, factor, windows, planOutline, elevation) {
  const marks = new THREE.Group();
  marks.name = 'windowPlanMarks';
  marks.visible = false;
  const planMidX = (planOutline[0] + planOutline[2]) / 2;
  const planMidY = (planOutline[1] + planOutline[3]) / 2;
  const labelScale = 1.1;
  const labelWidth = labelScale * factor.s;
  const labelHeight = labelScale * 160 / 512 * factor.s;

  const addStroke = (x, y, length, horizontal) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(horizontal ? length / factor.s : .025, .012, horizontal ? .025 : length / factor.s),
      windowPlanMaterial
    );
    mesh.position.set((x - factor.ox) / factor.s, elevation, (y - factor.oy) / factor.s);
    mesh.renderOrder = 10;
    marks.add(mesh);
  };

  windows.forEach(window => {
    const horizontal = window.width >= window.depth;
    const centerX = window.x + window.width / 2;
    const centerY = window.y + window.depth / 2;
    const span = horizontal ? window.width : window.depth;
    if (horizontal) {
      addStroke(centerX, window.y + 15, span, true);
      addStroke(centerX, window.y + window.depth - 15, span, true);
    } else {
      addStroke(window.x + 15, centerY, span, false);
      addStroke(window.x + window.width - 15, centerY, span, false);
    }

    const heightText = Number.isFinite(window.height) ? `${fmt(window.height)} m` : '?';
    const label = textSprite(
      `B ${fmt(span / factor.s)} m`,
      `H ${heightText}`,
      512,
      160,
      labelScale,
      '#b3360b'
    );
    const outside = horizontal
      ? (centerY < planMidY ? -1 : 1)
      : (centerX < planMidX ? -1 : 1);
    const labelX = horizontal
      ? centerX
      : centerX + outside * (window.width / 2 + labelWidth / 2 + 14);
    const labelY = horizontal
      ? centerY + outside * (window.depth / 2 + labelHeight / 2 + 14)
      : centerY;
    label.position.set(
      (labelX - factor.ox) / factor.s,
      elevation,
      (labelY - factor.oy) / factor.s
    );
    label.userData.dim = true;
    marks.add(label);
  });
  group.add(marks);
}

function renderDoorSymbols(group, factor, doors, elevation) {
  const symbols = new THREE.Group();
  symbols.name = 'doorSymbols';
  symbols.visible = false;
  const toWorld = ([x, z]) => new THREE.Vector3(
    (x - factor.ox) / factor.s,
    elevation,
    (z - factor.oy) / factor.s
  );
  const addLine = points => {
    for (let index = 0; index < points.length - 1; index++) {
      const start = toWorld(points[index]);
      const end = toWorld(points[index + 1]);
      const dx = end.x - start.x;
      const dz = end.z - start.z;
      const length = Math.hypot(dx, dz);
      const thickness = .04;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(length + thickness / 2, .008, thickness),
        doorSymbolMaterial
      );
      mesh.position.set((start.x + end.x) / 2, elevation, (start.z + end.z) / 2);
      mesh.rotation.y = -Math.atan2(dz, dx);
      mesh.renderOrder = 10;
      symbols.add(mesh);
    }
  };

  doors.forEach(door => {
    const horizontal = door.axis === 'horizontal';
    const { start, width } = door;
    if (door.sliding) {
      const middle = start + width / 2;
      if (horizontal) {
        addLine([[start, door.fixed - 2], [middle, door.fixed - 2]]);
        addLine([[middle, door.fixed + 2], [start + width, door.fixed + 2]]);
        addLine([[middle, door.fixed - 2], [middle, door.fixed + 2]]);
      } else {
        addLine([[door.fixed - 2, start], [door.fixed - 2, middle]]);
        addLine([[door.fixed + 2, middle], [door.fixed + 2, start + width]]);
        addLine([[door.fixed - 2, middle], [door.fixed + 2, middle]]);
      }
      return;
    }

    const hingeAtStart = door.hinge !== 'end';
    const hinge = horizontal
      ? [hingeAtStart ? start : start + width, door.fixed]
      : [door.fixed, hingeAtStart ? start : start + width];
    const closedAngle = horizontal
      ? (hingeAtStart ? 0 : Math.PI)
      : (hingeAtStart ? Math.PI / 2 : -Math.PI / 2);
    const openAngle = horizontal
      ? (door.swing > 0 ? Math.PI / 2 : -Math.PI / 2)
      : (door.swing > 0 ? 0 : Math.PI);
    const radius = width;
    addLine([hinge, [
      hinge[0] + Math.cos(openAngle) * radius,
      hinge[1] + Math.sin(openAngle) * radius
    ]]);

    const delta = Math.atan2(
      Math.sin(openAngle - closedAngle),
      Math.cos(openAngle - closedAngle)
    );
    const arc = [];
    for (let step = 0; step <= 12; step++) {
      const angle = closedAngle + delta * step / 12;
      arc.push([
        hinge[0] + Math.cos(angle) * radius,
        hinge[1] + Math.sin(angle) * radius
      ]);
    }
    addLine(arc);
  });

  group.add(symbols);
}

function renderDoors(parentGroup, factor, doors) {
  const doorLeaves = new THREE.Group();
  doorLeaves.name = 'doorLeaves';
  parentGroup.add(doorLeaves);
  const actuators = [];
  const addMesh = (parent, geometry, meshMaterial, position) => {
    const mesh = new THREE.Mesh(geometry, meshMaterial);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = meshMaterial !== windowGlassMaterial;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const toWorldX = x => (x - factor.ox) / factor.s;
  const toWorldZ = z => (z - factor.oy) / factor.s;

  doors.forEach(door => {
    const horizontal = door.axis === 'horizontal';
    const openingWidth = door.width / factor.s;
    const doorHeight = door.height || (door.sliding ? 2.2 : 2.05);

    if (door.sliding) {
      const panelWidth = openingWidth / 2;
      const frameWidth = .035;
      const track = new THREE.Group();
      track.position.set(toWorldX(door.start), 0, toWorldZ(door.fixed));
      doorLeaves.add(track);

      const createPanel = (centerX, trackOffset) => {
        const panel = new THREE.Group();
        panel.position.set(centerX, 0, trackOffset);
        track.add(panel);
        addMesh(panel, new THREE.BoxGeometry(panelWidth - frameWidth * 2, doorHeight - frameWidth * 2, .012),
          windowGlassMaterial, [0, doorHeight / 2, 0]);
        const railDepth = .04;
        const railZ = .008;
        addMesh(panel, new THREE.BoxGeometry(frameWidth, doorHeight, railDepth),
          windowFrameMaterial, [-panelWidth / 2 + frameWidth / 2, doorHeight / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(frameWidth, doorHeight, railDepth),
          windowFrameMaterial, [panelWidth / 2 - frameWidth / 2, doorHeight / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(panelWidth, frameWidth, railDepth),
          windowFrameMaterial, [0, frameWidth / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(panelWidth, frameWidth, railDepth),
          windowFrameMaterial, [0, doorHeight - frameWidth / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(panelWidth, .025, railDepth),
          windowFrameMaterial, [0, doorHeight * .55, railZ]);
        return panel;
      };

      createPanel(panelWidth / 2, .012);
      const movingPanel = createPanel(panelWidth * 1.5, -.012);
      addMesh(track, new THREE.BoxGeometry(openingWidth, .025, .08),
        doorTrackMaterial, [openingWidth / 2, .025, 0]);
      actuators.push(amount => {
        movingPanel.position.x = panelWidth * 1.5 - panelWidth * amount;
      });
      return;
    }

    const hingeAtStart = door.hinge !== 'end';
    const hingeSign = hingeAtStart ? 1 : -1;
    const hingeX = horizontal
      ? (hingeAtStart ? door.start : door.start + door.width)
      : door.fixed;
    const hingeZ = horizontal
      ? door.fixed
      : (hingeAtStart ? door.start : door.start + door.width);
    const pivot = new THREE.Group();
    pivot.position.set(toWorldX(hingeX), 0, toWorldZ(hingeZ));
    doorLeaves.add(pivot);

    const thickness = .045;
    const leafCenterX = hingeSign * openingWidth / 2;
    addMesh(pivot, new THREE.BoxGeometry(openingWidth, doorHeight, thickness),
      doorLeafMaterial, [leafCenterX, doorHeight / 2, 0]);

    [-1, 1].forEach(face => {
      [0.52, 1.32].forEach(panelY => {
        addMesh(pivot, new THREE.BoxGeometry(openingWidth * .66, .46, .008),
          doorPanelMaterial, [leafCenterX, panelY, face * (thickness / 2 + .004)]);
      });
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), doorHandleMaterial);
      knob.position.set(hingeSign * (openingWidth - .085), .96, face * (thickness / 2 + .02));
      pivot.add(knob);
    });

    const baseAngle = horizontal ? 0 : -Math.PI / 2;
    const openingSign = horizontal ? -door.swing * hingeSign : door.swing * hingeSign;
    actuators.push(amount => {
      pivot.rotation.y = baseAngle + openingSign * amount * Math.PI / 2;
    });
  });

  return actuators;
}

function renderStairs() {
  const stairMaterial = material('#b98952');
  const riserMaterial = material('#f7f6f1');
  const treadThickness = config.stairs.treadThickness;
  const count = config.stairs.steps;
  const { leftStartX, runWidth, rightStartX, endX } = config.stairs;
  const riserDepth = 3;
  const y0 = 418;
  const y1 = 210;
  const dy = (y0 - y1) / count;
  for (let i = 0; i < count; i++) {
    const top = y0 - dy * (i + 1);
    const treadHeight = config.stairs.height * (i + 1) / count;
    const previousHeight = config.stairs.height * i / count;
    box(stairGroup, F.ground, leftStartX, top, leftStartX + runWidth, top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    box(stairGroup, F.ground, leftStartX, top + dy - riserDepth, leftStartX + runWidth, top + dy,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
  box(stairGroup, F.ground, leftStartX, 158, endX, y1, config.stairs.height - treadThickness, config.stairs.height, stairMaterial);
  for (let i = 0; i < count; i++) {
    const top = y1 + dy * i;
    const treadHeight = config.stairs.height + config.stairs.height * (i + 1) / count;
    const previousHeight = config.stairs.height + config.stairs.height * i / count;
    box(stairGroup, F.ground, rightStartX, top, endX, top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    box(stairGroup, F.ground, rightStartX, top, endX, top + riserDepth,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
}

renderFloors(groundGroup, F.ground, config.floors.ground, .1);
renderWallFloors(groundGroup, F.ground, config.walls.ground, config.floors.ground, .1);
renderFurniture(groundGroup, F.ground, config.furniture.ground);
config.labels.ground.forEach(item => groundGroup.add(makeLabel(item.text, F.ground, item.x, item.y, item.sub)));
config.walls.ground.forEach(spec => renderWall(groundGroup, F.ground, spec));
renderWindows(groundGroup, F.ground, config.windows.ground);
renderWindowPlanMarks(groundGroup, F.ground, config.windows.ground, outlines.ground, .12);
renderDimensions(groundGroup, F.ground, config.labels.ground, outlines.ground);
renderDoorSymbols(groundGroup, F.ground, config.doors.ground, .12);
groundDoorActuators = renderDoors(groundGroup, F.ground, config.doors.ground);
renderStairs();

function buildUpper() {
  upperGroup.children.slice().forEach(child => upperGroup.remove(child));
  renderFloors(upperGroup, F.upper, config.floors.upper, .2);
  renderWallFloors(upperGroup, F.upper, [...config.walls.upperOuter, ...config.walls.upperInner], config.floors.upper, .2);
  renderFurniture(upperGroup, F.upper, config.furniture.upper);
  config.labels.upper.forEach(item => upperGroup.add(makeLabel(item.text, F.upper, item.x, item.y, item.sub)));
  config.walls.upperOuter.forEach(spec => renderWall(upperGroup, F.upper, spec));
  config.walls.upperInner.forEach(spec => renderWall(upperGroup, F.upper, spec));
  renderWindows(upperGroup, F.upper, config.windows.upper);
  renderWindowPlanMarks(upperGroup, F.upper, config.windows.upper, outlines.upper, .22);
  renderDimensions(upperGroup, F.upper, config.labels.upper, outlines.upper);
  renderDoorSymbols(upperGroup, F.upper, config.doors.upper, .22);
  upperDoorActuators = renderDoors(upperGroup, F.upper, config.doors.upper);
  applyDoorOpening();

  const ceilingConfig = config.ceiling;
  const ceiling = box(
    upperGroup,
    F.upper,
    ceilingConfig.x,
    ceilingConfig.y,
    ceilingConfig.x + ceilingConfig.width,
    ceilingConfig.y + ceilingConfig.depth,
    knee - ceilingConfig.thickness,
    knee,
    wallMaterial
  );
  ceiling.name = 'ceiling';
  ceiling.visible = state.roof;

  const roofConfig = config.roof;
  const angle = Math.atan(roofTan);
  const length = (roofConfig.width / 2 + roofConfig.overhang) / Math.cos(angle);
  const centerY = knee + (roofConfig.width / 2 - roofConfig.overhang) * roofTan / 2 + roofConfig.ridgeHeightOffset;
  const centerX = (roofConfig.width / 2 - roofConfig.overhang) / 2;
  const roof = new THREE.Group();
  roof.name = 'roof';
  [[centerX, angle], [roofConfig.width - centerX, -angle]].forEach(([x, rotation]) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(length, roofConfig.thickness, roofConfig.lengthZ),
      roofMaterial
    );
    mesh.position.set(x, centerY, plot.houseLength / 2);
    mesh.rotation.z = rotation;
    roof.add(mesh);
  });
  roof.visible = state.roof;
  upperGroup.add(roof);
  applyLabels();
}

const state = { dim: true, roof: true, lab: true, mode: 'A', firstPerson: false, plan: false, zoom: 1 };
let firstPersonYaw = 0;
let firstPersonPitch = 0;
const pressedKeys = new Set();
const firstPersonBaseFov = 75;
let pinchDistance = null;

function applyLabels() {
  [groundGroup, upperGroup].forEach(group => group.traverse(object => {
    if (object.userData.label) object.visible = state.lab;
    if (object.userData.dim) object.visible = state.dim;
  }));
}

function applyDoorOpening() {
  const amount = doorOpeningDegrees / 90;
  [...groundDoorActuators, ...upperDoorActuators].forEach(update => update(amount));
}

function setDoorOpening(degrees) {
  doorOpeningDegrees = THREE.MathUtils.clamp(degrees, 0, 90);
  document.getElementById('doorOpeningValue').textContent = String(doorOpeningDegrees);
  document.getElementById('doorOpening').value = String(doorOpeningDegrees);
  applyDoorOpening();
}

function view() {
  plotGroup.visible = !state.plan;
  siteAxesGroup.visible = !state.plan && !state.firstPerson;
  ground.visible = !state.plan;
  groundGroup.visible = state.mode !== 'O';
  upperGroup.visible = state.mode !== 'E' && !(state.plan && state.mode === 'A');
  [groundGroup, upperGroup].forEach(group => {
    const doorSymbols = group.getObjectByName('doorSymbols');
    if (doorSymbols) doorSymbols.visible = state.plan;
    const windowPlanMarks = group.getObjectByName('windowPlanMarks');
    if (windowPlanMarks) windowPlanMarks.visible = state.plan;
    const doorLeaves = group.getObjectByName('doorLeaves');
    if (doorLeaves) doorLeaves.visible = !state.plan;
  });
  document.getElementById('doorOpeningControl').hidden = state.plan;
  const roof = upperGroup.getObjectByName('roof');
  const ceiling = upperGroup.getObjectByName('ceiling');
  if (roof) roof.visible = state.roof && state.mode !== 'E' && !state.plan;
  if (ceiling) ceiling.visible = state.roof && state.mode !== 'E' && !state.plan;
  ['A', 'E', 'O'].forEach(key => {
    const activeFloor = state.mode === key || (state.plan && state.mode === 'A' && key === 'E');
    document.getElementById('b' + key).classList.toggle('on', activeFloor);
  });
  document.getElementById('bA').hidden = state.plan;
  document.getElementById('bR').hidden = state.plan;
  document.getElementById('b3D').classList.toggle('on', !state.plan);
  document.getElementById('b2D').classList.toggle('on', state.plan);
  document.getElementById('bR').classList.toggle('on', state.roof);
  document.getElementById('bL').classList.toggle('on', state.lab);
  document.getElementById('bD').classList.toggle('on', state.dim);
  document.getElementById('bM').classList.toggle('on', measure.on);
}

function focusPlanFloor() {
  const floorY = state.mode === 'O' ? F.upper.y : 0;
  const target = houseRoot.localToWorld(new THREE.Vector3(plot.houseWidth / 2, floorY, plot.houseLength / 2));
  planCtl.target.copy(target);
  planCam.position.set(target.x, target.y + 18, target.z);
  planCtl.update();
}

function setPlanMode(enabled) {
  if (state.firstPerson) exitFirstPerson();
  state.plan = enabled;
  planCtl.enabled = enabled;
  ctl.enabled = !enabled && !state.firstPerson;
  ren.shadowMap.enabled = !enabled;
  if (enabled) {
    const floorY = state.mode === 'O' ? F.upper.y : 0;
    const target = houseRoot.localToWorld(new THREE.Vector3(plot.houseWidth / 2, floorY, plot.houseLength / 2));
    planCtl.target.copy(target);
    planCam.position.set(target.x, target.y + 18, target.z);
    planCam.up.set(0, 0, -1);
    planCam.lookAt(planCtl.target);
    planCtl.update();
    document.getElementById('hint').textContent =
      'Ziehen = verschieben · Scrollen = zoomen · EG/OG schaltet die Etage';
  } else {
    document.getElementById('hint').textContent =
      'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  }
  view();
}

function floorPoint(factor, x, y, height) {
  return houseRoot.localToWorld(new THREE.Vector3(
    (x - factor.ox) / factor.s,
    height,
    (y - factor.oy) / factor.s
  ));
}

function updateFirstPersonControls(x, y, yaw) {
  const factor = state.mode === 'O' ? F.upper : F.ground;
  const yawDegrees = ((THREE.MathUtils.radToDeg(yaw - houseWorldYaw) + 180) % 360 + 360) % 360 - 180;
  const values = {
    fpX: (x - factor.ox) / factor.s,
    fpY: (y - factor.oy) / factor.s,
    fpYaw: Math.round(yawDegrees)
  };
  Object.entries(values).forEach(([id, value]) => {
    const input = document.getElementById(id);
    const range = document.getElementById(`${id}Range`);
    input.value = String(value);
    range.value = String(value);
  });
  document.getElementById('fpYawValue').textContent = String(values.fpYaw);
}

function updateFirstPersonView() {
  const factor = state.mode === 'O' ? F.upper : F.ground;
  const floorHeight = state.mode === 'O' ? F.upper.y : 0;
  const x = Number(document.getElementById('fpX').value);
  const y = Number(document.getElementById('fpY').value);
  const yaw = Number(document.getElementById('fpYaw').value);
  if (![x, y, yaw].every(Number.isFinite)) return;

  cam.position.copy(floorPoint(
    factor,
    factor.ox + x * factor.s,
    factor.oy + y * factor.s,
    floorHeight + 1.6
  ));
  firstPersonYaw = THREE.MathUtils.degToRad(yaw) + houseWorldYaw;
  firstPersonPitch = 0;
  cam.rotation.set(firstPersonPitch, firstPersonYaw, 0, 'YXZ');
}

function setFirstPersonZoom(zoom) {
  state.zoom = THREE.MathUtils.clamp(zoom, .5, 3);
  cam.fov = firstPersonBaseFov / state.zoom;
  cam.updateProjectionMatrix();
  document.getElementById('fpZoom').value = String(state.zoom);
  document.getElementById('fpZoomValue').textContent = state.zoom.toFixed(1).replace('.', ',');
}

function enterFirstPerson(roomId) {
  const viewConfig = config.interiorViews[roomId];
  if (!viewConfig) return;

  state.plan = false;
  planCtl.enabled = false;
  ren.shadowMap.enabled = true;
  state.firstPerson = true;
  state.mode = viewConfig.floor === 'upper' ? 'O' : 'E';
  const factor = viewConfig.floor === 'upper' ? F.upper : F.ground;
  const floorHeight = viewConfig.floor === 'upper' ? F.upper.y : 0;
  const position = floorPoint(factor, viewConfig.x, viewConfig.y, floorHeight + 1.6);

  cam.position.copy(position);
  firstPersonYaw = THREE.MathUtils.degToRad(viewConfig.yaw) + houseWorldYaw;
  firstPersonPitch = 0;
  cam.rotation.set(firstPersonPitch, firstPersonYaw, 0, 'YXZ');
  ctl.enabled = false;
  state.roof = false;
  setFirstPersonZoom(1);

  groundGroup.visible = viewConfig.floor === 'ground';
  upperGroup.visible = viewConfig.floor === 'upper';
  const roof = upperGroup.getObjectByName('roof');
  if (roof) roof.visible = false;
  document.getElementById('fpPanel').hidden = false;
  document.getElementById('bFP').classList.add('on');
  updateFirstPersonControls(viewConfig.x, viewConfig.y, firstPersonYaw);
  document.getElementById('hint').textContent =
    'Klicken = Maussteuerung · WASD/ Pfeiltasten = laufen · Esc = Maus loslassen';
  view();
}

function exitFirstPerson() {
  state.firstPerson = false;
  state.plan = false;
  planCtl.enabled = false;
  ren.shadowMap.enabled = true;
  state.mode = 'A';
  state.roof = true;
  cam.position.set(sceneTarget.x + 23, sceneTarget.y + 20, sceneTarget.z + 24);
  ctl.target.copy(sceneTarget);
  ctl.enabled = true;
  ctl.update();
  cam.fov = 45;
  cam.updateProjectionMatrix();
  document.getElementById('fpPanel').hidden = true;
  document.getElementById('bFP').classList.remove('on');
  document.getElementById('hint').textContent =
    'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  buildUpper();
  view();
}

document.getElementById('bFP').onclick = () => {
  if (state.firstPerson) {
    exitFirstPerson();
  } else {
    enterFirstPerson(document.getElementById('fpRoom').value);
  }
};
document.getElementById('b3D').onclick = () => setPlanMode(false);
document.getElementById('b2D').onclick = () => setPlanMode(true);

document.getElementById('fpRoom').onchange = event => {
  enterFirstPerson(event.target.value);
};

document.getElementById('fpZoom').addEventListener('input', event => {
  setFirstPersonZoom(Number(event.target.value));
});

document.getElementById('doorOpening').addEventListener('input', event => {
  setDoorOpening(Number(event.target.value));
});

['fpX', 'fpY', 'fpYaw'].forEach(id => {
  const input = document.getElementById(id);
  const range = document.getElementById(`${id}Range`);
  const sync = source => {
    const value = Number(source.value);
    if (!Number.isFinite(value)) return;
    input.value = String(value);
    range.value = String(value);
    if (id === 'fpYaw') document.getElementById('fpYawValue').textContent = String(value);
    if (state.firstPerson) updateFirstPersonView();
  };
  input.addEventListener('input', () => sync(input));
  range.addEventListener('input', () => sync(range));
});

document.getElementById('bShot').onclick = () => {
  ren.domElement.toBlob(blob => {
    if (!blob) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Innenansicht-${document.getElementById('fpRoom').value}.png`;
    link.click();
    URL.revokeObjectURL(link.href);
  }, 'image/png');
};

['A', 'E', 'O'].forEach(key => {
  document.getElementById('b' + key).onclick = () => {
    if (state.firstPerson) exitFirstPerson();
    state.mode = key;
    if (state.plan) focusPlanFloor();
    view();
  };
});
document.getElementById('bR').onclick = () => {
  state.roof = !state.roof;
  view();
};
document.getElementById('bL').onclick = () => {
  state.lab = !state.lab;
  applyLabels();
  view();
};
document.getElementById('k').oninput = event => {
  knee = +event.target.value;
  document.getElementById('kv').textContent = String(knee).replace('.', ',');
  buildUpper();
  view();
};
document.getElementById('p').oninput = event => {
  roofTan = Math.tan(event.target.value * Math.PI / 180);
  document.getElementById('pv').textContent = event.target.value;
  buildUpper();
  view();
};

['sunAzimuth', 'sunElevation', 'sunStrength', 'ambientStrength', 'exposure'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateLighting);
});
updateLighting();

ren.domElement.addEventListener('click', () => {
  if (state.firstPerson && document.pointerLockElement !== ren.domElement) {
    ren.domElement.requestPointerLock();
  }
});

ren.domElement.addEventListener('wheel', event => {
  if (!state.firstPerson) return;
  event.preventDefault();
  setFirstPersonZoom(state.zoom + (event.deltaY < 0 ? .1 : -.1));
}, { passive: false });

ren.domElement.addEventListener('touchstart', event => {
  if (!state.firstPerson || event.touches.length !== 2) return;
  pinchDistance = Math.hypot(
    event.touches[0].clientX - event.touches[1].clientX,
    event.touches[0].clientY - event.touches[1].clientY
  );
}, { passive: true });

ren.domElement.addEventListener('touchmove', event => {
  if (!state.firstPerson || event.touches.length !== 2 || pinchDistance === null) return;
  event.preventDefault();
  const nextDistance = Math.hypot(
    event.touches[0].clientX - event.touches[1].clientX,
    event.touches[0].clientY - event.touches[1].clientY
  );
  setFirstPersonZoom(state.zoom + (nextDistance - pinchDistance) / 150);
  pinchDistance = nextDistance;
}, { passive: false });

ren.domElement.addEventListener('touchend', event => {
  if (event.touches.length < 2) pinchDistance = null;
});

document.addEventListener('mousemove', event => {
  if (!state.firstPerson || document.pointerLockElement !== ren.domElement) return;
  firstPersonYaw -= event.movementX * 0.002;
  firstPersonPitch -= event.movementY * 0.002;
  firstPersonPitch = THREE.MathUtils.clamp(firstPersonPitch, -1.35, 1.35);
  cam.rotation.set(firstPersonPitch, firstPersonYaw, 0, 'YXZ');
  document.getElementById('fpYaw').value = String(Math.round(
    THREE.MathUtils.radToDeg(firstPersonYaw - houseWorldYaw)
  ));
  document.getElementById('fpYawRange').value = document.getElementById('fpYaw').value;
  document.getElementById('fpYawValue').textContent = document.getElementById('fpYaw').value;
});

addEventListener('keydown', event => {
  if (!state.firstPerson) return;
  pressedKeys.add(event.key.toLowerCase());
  if (event.key === 'Escape') pressedKeys.clear();
});

addEventListener('keyup', event => {
  pressedKeys.delete(event.key.toLowerCase());
});

const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2(), tip = document.getElementById('tip');
const measure = { on: false, points: [], items: [] };
function pickAt(event) {
  const r = ren.domElement.getBoundingClientRect();
  pointer.set((event.clientX - r.left) / r.width * 2 - 1, -(event.clientY - r.top) / r.height * 2 + 1);
  raycaster.setFromCamera(pointer, state.plan ? planCam : cam);
  return raycaster.intersectObjects([groundGroup, upperGroup, stairGroup].filter(g => g.visible), true)
    .find(h => h.object.isMesh && h.object.material !== windowGlassMaterial);
}
function clearMeasure() { measure.items.forEach(o => scene.remove(o)); measure.items = []; measure.points = []; }
function addMeasurePoint(p) {
  if (measure.points.length >= 2) clearMeasure();
  measure.points.push(p.clone());
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 12), new THREE.MeshBasicMaterial({ color: 0xd9480f, depthTest: false }));
  dot.position.copy(p); dot.renderOrder = 10; scene.add(dot); measure.items.push(dot);
  if (measure.points.length === 2) {
    const [a, b] = measure.points;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), dimMaterial); line.renderOrder = 10;
    const s = textSprite(fmt(a.distanceTo(b)) + ' m', `Δx ${fmt(Math.abs(a.x - b.x))} · Δy ${fmt(Math.abs(a.z - b.z))} · Δh ${fmt(Math.abs(a.y - b.y))}`, 512, 160, 2.2, '#b3360b');
    s.position.copy(a.clone().add(b).multiplyScalar(.5)); s.position.y += .25; s.renderOrder = 11;
    scene.add(line, s); measure.items.push(line, s);
  }
}
let downAt = null, hoverBusy = false;
ren.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
ren.domElement.addEventListener('pointerup', e => {
  if (!measure.on || state.firstPerson || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const hit = pickAt(e);
  if (hit) addMeasurePoint(hit.point);
});
ren.domElement.addEventListener('pointermove', e => {
  if (hoverBusy || e.buttons || state.firstPerson) { tip.hidden = true; return; }
  hoverBusy = true;
  requestAnimationFrame(() => {
    hoverBusy = false;
    const hit = pickAt(e); let o = hit && hit.object;
    while (o && !o.userData.info) o = o.parent;
    tip.hidden = !o;
    if (o) { tip.textContent = o.userData.info; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px'; }
  });
});
document.getElementById('bD').onclick = () => { state.dim = !state.dim; applyLabels(); view(); };
document.getElementById('bM').onclick = () => {
  measure.on = !measure.on;
  if (!measure.on) clearMeasure();
  document.getElementById('hint').textContent = measure.on
    ? 'Messen: zwei Punkte anklicken · dritter Klick startet neu · Möbel zeigen beim Darüberfahren ihre Maße'
    : state.plan
      ? 'Ziehen = verschieben · Scrollen = zoomen · EG/OG schaltet die Etage'
      : 'Ziehen = drehen · Scrollen/Pinch = zoomen · Rechtsklick/2 Finger = verschieben';
  view();
};
buildUpper();
view();
addEventListener('resize', () => {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  resizePlanCamera();
  ren.setSize(innerWidth, innerHeight);
});

let previousFrame = performance.now();
(function loop() {
  const now = performance.now();
  const delta = Math.min((now - previousFrame) / 1000, .05);
  previousFrame = now;

  if (state.firstPerson) {
    const forward = new THREE.Vector3(
      -Math.sin(firstPersonYaw),
      0,
      -Math.cos(firstPersonYaw)
    );
    const right = new THREE.Vector3(
      Math.cos(firstPersonYaw),
      0,
      -Math.sin(firstPersonYaw)
    );
    const movement = new THREE.Vector3();
    if (pressedKeys.has('w') || pressedKeys.has('arrowup')) movement.add(forward);
    if (pressedKeys.has('s') || pressedKeys.has('arrowdown')) movement.sub(forward);
    if (pressedKeys.has('d') || pressedKeys.has('arrowright')) movement.add(right);
    if (pressedKeys.has('a') || pressedKeys.has('arrowleft')) movement.sub(right);
    if (movement.lengthSq() > 0) {
      movement.normalize().multiplyScalar(1.8 * delta);
      cam.position.add(movement);
      const localPosition = houseRoot.worldToLocal(cam.position.clone());
      const x = THREE.MathUtils.clamp(localPosition.x, 0, plot.houseWidth);
      const y = THREE.MathUtils.clamp(localPosition.z, 0, plot.houseLength);
      localPosition.x = x;
      localPosition.z = y;
      cam.position.copy(houseRoot.localToWorld(localPosition));
      document.getElementById('fpX').value = x.toFixed(2);
      document.getElementById('fpXRange').value = String(x);
      document.getElementById('fpY').value = y.toFixed(2);
      document.getElementById('fpYRange').value = String(y);
    }
  }

  requestAnimationFrame(loop);
  ren.render(scene, state.plan ? planCam : cam);
})();
