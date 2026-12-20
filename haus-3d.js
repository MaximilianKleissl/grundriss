const config = window.HAUS_KONFIGURATION;
const plot = config.plot;
const neighborConfig = config.siteFeatures.neighbors;
if (
  !config.variants.garage.length ||
  !config.variants.cellar.length ||
  !config.variants.kitchenIsland ||
  !config.variants.kitchenIsland.length ||
  !config.variants.beachVolleyball ||
  !config.variants.beachVolleyball.length
) {
  throw new Error('Garage-, Keller-, Kücheninsel- und Beachvolleyballvarianten müssen konfiguriert sein.');
}
let activeVariant = {
  garage: config.variants.garage[0],
  cellar: config.variants.cellar[0],
  kitchenIsland: config.variants.kitchenIsland[0],
  beachVolleyball: config.variants.beachVolleyball[0],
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
scene.background = new THREE.Color(dark ? HAUS_THEME.scene.skyDark : HAUS_THEME.scene.sky).convertSRGBToLinear();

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
  const height = Math.max(10.8, plot.houseLength + 2.9, (plot.houseWidth + 5.4) / aspect);
  const width = height * aspect;
  planCam.left = -width / 2;
  planCam.right = width / 2;
  planCam.top = height / 2;
  planCam.bottom = -height / 2;
  planCam.updateProjectionMatrix();
}
resizePlanCamera();
const ambientLight = new THREE.HemisphereLight(HAUS_THEME.scene.ambient, HAUS_THEME.scene.groundTint, .35);
scene.add(ambientLight);
const sun = new THREE.DirectionalLight(HAUS_THEME.scene.sun, .55);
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
