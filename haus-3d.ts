import { createHausKonfiguration, createHausKonfigurationGiebel } from './haus-konfiguration';
import { HAUS_THEME } from './theme';
import { createTerrain } from './haus-3d/terrain';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as THREE from 'three';

export const baseConfig = createHausKonfiguration();
export const gableConfig = createHausKonfigurationGiebel(baseConfig);
export let config = baseConfig;
export function selectPlan(planId) {
  config = planId === 'gable' ? gableConfig : baseConfig;
}
export const plot = config.plot;
export const neighborConfig = config.siteFeatures.neighbors;
if (
  !config.variants.cellar.length ||
  !config.variants.kitchenIsland ||
  !config.variants.kitchenIsland.length ||
  !config.variants.floorPlan ||
  !config.variants.floorPlan.length ||
  !config.variants.houseOffset ||
  !config.variants.houseOffset.length ||
  !config.variants.livingRoom ||
  !config.variants.livingRoom.length
) {
  throw new Error('Varianten müssen konfiguriert sein.');
}
export const activeVariant = {
  cellar: config.variants.cellar[0],
  kitchenIsland: config.variants.kitchenIsland[0],
  houseOffset: config.variants.houseOffset[0],
  livingRoom: config.variants.livingRoom[0],
  floorPlan: config.variants.floorPlan[0],
};
export const houseStartZ =
  plot.length - plot.rearSetback - 3.5 - plot.houseLength + .5;
// Terrain for the house's own plot — see haus-3d/terrain.js. Neighbouring
// land, the road and everything off the property keep the natural plot.slope.
export const { terrainAt, terrainY, terrainGrade, terrainSlope } = createTerrain(plot);
export const houseBaseY =
  terrainY(houseStartZ + plot.houseLength) + .4 +
  activeVariant.cellar.exposedHeight;
export const houseCenterZ = houseStartZ + plot.houseLength / 2;
export const plotCenterY = terrainY(plot.length / 2);
export const siteGroup = new THREE.Group();
siteGroup.rotation.y = THREE.MathUtils.degToRad(plot.rotation);
siteGroup.position.set(
  -plot.length * Math.sin(siteGroup.rotation.y) / 2,
  0,
  plot.length * (1 - Math.cos(siteGroup.rotation.y)) / 2
);
export const siteAxesGroup = new THREE.Group();
siteAxesGroup.name = 'siteAxes';
siteGroup.add(siteAxesGroup);
export const dark = matchMedia('(prefers-color-scheme:dark)').matches;
export const scene = new THREE.Scene();
scene.background = new THREE.Color(dark ? HAUS_THEME.scene.skyDark : HAUS_THEME.scene.sky).convertSRGBToLinear();

export const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 200);
export const sceneTarget = siteGroup.localToWorld(new THREE.Vector3(0, plotCenterY, plot.length / 2));
cam.position.set(sceneTarget.x + 23, sceneTarget.y + 20, sceneTarget.z - 24);
export const ren = new THREE.WebGLRenderer({ antialias: true });
ren.shadowMap.enabled = true;
ren.shadowMap.type = THREE.PCFSoftShadowMap;
ren.outputEncoding = THREE.sRGBEncoding;
ren.toneMapping = THREE.ACESFilmicToneMapping;
ren.toneMappingExposure = .82;
ren.setSize(innerWidth, innerHeight);
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(ren.domElement);

export const ctl = new OrbitControls(cam, ren.domElement);
ctl.target.copy(sceneTarget);
ctl.update();
export const planCam = new THREE.OrthographicCamera(-6, 6, 6, -6, .1, 100);
export const planDown = new THREE.Vector3(0, 0, 1)
  .applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    siteGroup.rotation.y + THREE.MathUtils.degToRad(plot.houseRotation)
  );
planCam.up.copy(planDown).negate();
export const housePlanTarget = siteGroup.localToWorld(new THREE.Vector3(0, houseBaseY, houseCenterZ));
planCam.position.set(housePlanTarget.x, housePlanTarget.y + 18, housePlanTarget.z);
planCam.lookAt(housePlanTarget);
export const planCtl = new OrbitControls(planCam, ren.domElement);
planCtl.target.copy(housePlanTarget);
planCtl.enableRotate = false;
planCtl.enableDamping = false;
planCtl.screenSpacePanning = true;
planCtl.enabled = false;
planCtl.update();
export function resizePlanCamera() {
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
export const ambientLight = new THREE.HemisphereLight(HAUS_THEME.scene.ambient, HAUS_THEME.scene.groundTint, .2);
scene.add(ambientLight);
export const sun = new THREE.DirectionalLight(HAUS_THEME.scene.sun, .55);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -40;
sun.shadow.camera.right = 40;
sun.shadow.camera.top = 40;
sun.shadow.camera.bottom = -40;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 300;
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
export const sunTarget = new THREE.Object3D();
sunTarget.position.copy(siteGroup.localToWorld(new THREE.Vector3(0, houseBaseY + 1.2, houseCenterZ)));
scene.add(sunTarget);
sun.target = sunTarget;
