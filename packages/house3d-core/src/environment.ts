import * as THREE from 'three';
import type { HouseTheme } from './types';

export function createEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
  theme: HouseTheme,
): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d')!;
  const sky = new THREE.Color(theme.scene.sky);
  const horizon = sky.clone().lerp(new THREE.Color(theme.scene.sun), .34);
  const ground = new THREE.Color(theme.scene.grass).lerp(new THREE.Color(theme.scene.sideEarth), .35);
  const groundDark = ground.clone().multiplyScalar(.55);
  const css = (color: THREE.Color): string =>
    `rgb(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)})`;
  const rgba = (color: THREE.Color, alpha: number): string =>
    `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${alpha})`;

  const skyGradient = context.createLinearGradient(0, 0, 0, canvas.height);
  skyGradient.addColorStop(0, css(sky));
  skyGradient.addColorStop(.42, css(sky));
  skyGradient.addColorStop(.5, css(horizon));
  skyGradient.addColorStop(.56, css(ground));
  skyGradient.addColorStop(1, css(groundDark));
  context.fillStyle = skyGradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const sunX = canvas.width * .28;
  const sunY = canvas.height * .24;
  const sunGlow = context.createRadialGradient(sunX, sunY, 0, sunX, sunY, canvas.height * .34);
  sunGlow.addColorStop(0, rgba(new THREE.Color(theme.scene.sun), 1));
  sunGlow.addColorStop(.06, rgba(new THREE.Color(theme.scene.sun), .95));
  sunGlow.addColorStop(.22, rgba(new THREE.Color(theme.scene.sun), .32));
  sunGlow.addColorStop(1, rgba(new THREE.Color(theme.scene.sun), 0));
  context.globalCompositeOperation = 'screen';
  context.fillStyle = sunGlow;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'source-over';

  const equirectangular = new THREE.CanvasTexture(canvas);
  equirectangular.mapping = THREE.EquirectangularReflectionMapping;
  equirectangular.encoding = THREE.sRGBEncoding;
  equirectangular.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromEquirectangular(equirectangular);
  pmrem.dispose();
  equirectangular.dispose();

  return target.texture;
}
