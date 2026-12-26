import * as THREE from 'three';
import { HAUS_THEME } from './theme';
import { activeVariant, config, getViewerOptions, plot } from './runtime';
import { createTerrain } from './terrain';
import { plotWidthAt } from './plot';
import { createEnvironmentTexture } from './environment';
import { addGroundContactAO } from './render/ao';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
export const houseStartZ =
  plot.length - plot.rearSetback - 3.5 - plot.houseLength + .5;
// Terrain for the house's own plot — see ./terrain. Neighbouring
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
const rendererContainer = getViewerOptions().container ?? document.body;
rendererContainer.appendChild(ren.domElement);
export const environmentTexture = createEnvironmentTexture(ren, HAUS_THEME);
scene.environment = environmentTexture;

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
const shadowMapSize = matchMedia('(max-width: 700px)').matches ? 2048 : 4096;
sun.shadow.mapSize.set(shadowMapSize, shadowMapSize);
sun.shadow.camera.left = -30;
sun.shadow.camera.right = 30;
sun.shadow.camera.top = 30;
sun.shadow.camera.bottom = -30;
sun.shadow.camera.near = 70;
sun.shadow.camera.far = 230;
sun.shadow.bias = -0.00015;
sun.shadow.normalBias = 0.025;
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
export const sunTarget = new THREE.Object3D();
sunTarget.position.copy(siteGroup.localToWorld(new THREE.Vector3(0, houseBaseY + 1.2, houseCenterZ)));
scene.add(sunTarget);
sun.target = sunTarget;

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
siteGroup.updateMatrixWorld(true);
export const defaultCameraTarget = houseRoot.localToWorld(new THREE.Vector3(plot.houseWidth / 2, 2.4, plot.houseLength / 2));
export const defaultCameraPosition = (() => {
  const targetInSite = siteGroup.worldToLocal(defaultCameraTarget.clone());
  return siteGroup.localToWorld(targetInSite.add(new THREE.Vector3(20, 10, -9)));
})();
export function resetDefaultCamera(): void {
  cam.position.copy(defaultCameraPosition);
  cam.fov = 45;
  cam.updateProjectionMatrix();
  ctl.target.copy(defaultCameraTarget);
  ctl.update();
}
resetDefaultCamera();
const groundLocalY = (x: number, z: number): number => {
  const worldPoint = houseRoot.localToWorld(new THREE.Vector3(x, 0, z));
  const sitePoint = siteGroup.worldToLocal(worldPoint);
  return terrainAt(sitePoint.x, sitePoint.z) - sitePoint.y;
};
addGroundContactAO(houseRoot, {
  x0: 0,
  x1: plot.houseWidth,
  z0: 0,
  z1: plot.houseLength,
  yAt: groundLocalY,
  y: .025,
});
scene.add(siteGroup);
