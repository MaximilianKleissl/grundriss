import { byId } from './dom';
import * as THREE from 'three';
import { activeVariant } from '../../config/runtime';
import { cam, ctl, planCtl, ren, scene, siteGroup, terrainAt } from '@house3d/core/scene';
import { F, houseRoot } from '@house3d/core/scene';
import { doorState, setDoorOpening, state } from './state';
import { view } from './view';
import { HAUS_FLUG } from '../../config/flight-route';
import { exitFirstPerson, setPlanMode } from './camera';
import type { FlightFloor, FlightLook, FlightRoute, FlightWaypoint, LookFrame } from '../../config/types';

interface FlightPointSpec {
  frame?: LookFrame;
  at: [number, number];
  height?: number;
  floor?: FlightFloor;
  base?: 'house';
}

interface FlightInherited {
  fov: number;
  roll: number;
  floor: FlightFloor;
}

interface FlightPoint {
  name: string;
  interior: boolean;
  floor: FlightFloor;
  fov: number;
  roll: number;
  duration: number;
  ease: boolean;
  position: THREE.Vector3;
  look: THREE.Vector3;
}

interface FlightSegment {
  start: number;
  duration: number;
  ease: boolean;
}

interface FlightShot {
  points: FlightPoint[];
  segments: FlightSegment[];
  travel: number;
  hold: number;
  total: number;
  positionCurve: THREE.CatmullRomCurve3 | null;
  lookCurve: THREE.CatmullRomCurve3 | null;
  start: number;
}

interface FlightPose {
  position: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
  activeIndex: number;
  interior: boolean;
  floor: FlightFloor;
}

interface FlightPrevious {
  state: typeof state;
  cameraPosition: THREE.Vector3;
  cameraQuaternion: THREE.Quaternion;
  cameraUp: THREE.Vector3;
  cameraFov: number;
  cameraZoom: number;
  controlsTarget: THREE.Vector3;
  shadowMapEnabled: boolean;
  doorOpening: number;
  hint: string | null;
}

interface FlightRuntime {
  route: FlightRoute;
  shots: FlightShot[];
  total: number;
  speed: number;
  fade: number;
  shotIndex: number;
  shotTime: number;
  paused: boolean;
  seeking: boolean;
  flagsKey: string | null;
  lastName: string | null;
  lastPercent: number | null;
  previous: FlightPrevious;
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export let flightRuntime: FlightRuntime | null = null;

export function flightSetHiddenDoors(open: boolean) {
  scene.traverse(obj => {
    if (obj.userData && obj.userData.hiddenDoorPanel) obj.visible = !open;
  });
}

export function flightResolvePoint(spec: FlightPointSpec, fallbackFrame: LookFrame, fallbackFloor: FlightFloor): THREE.Vector3 {
  const frame = spec.frame || fallbackFrame || 'site';
  if (!Array.isArray(spec.at) || spec.at.length < 2) {
    throw new Error('Flugwegpunkt benötigt eine Position [x, z].');
  }
  const [x, z] = spec.at;
  const height = isFiniteNumber(spec.height) ? spec.height : 1.6;
  if (frame === 'house') {
    const floor = spec.floor || fallbackFloor || 'ground';
    const absoluteHeight = spec.base === 'house' || floor === 'stairs';
    const floorY = absoluteHeight ? 0 : floor === 'upper' ? F.upper.y : 0;
    return houseRoot.localToWorld(new THREE.Vector3(x, floorY + height, z));
  }
  return siteGroup.localToWorld(new THREE.Vector3(x, terrainAt(x, z) + height, z));
}

export function flightResolveWaypoint(raw: FlightWaypoint, inherited: FlightInherited): FlightPoint {
  const frame = raw.frame || 'site';
  const floor = raw.floor || inherited.floor;
  const interior = raw.interior === true ||
    raw.floor === 'ground' || raw.floor === 'upper' || raw.floor === 'stairs';
  const fov = isFiniteNumber(raw.fov) ? raw.fov : inherited.fov;
  const roll = isFiniteNumber(raw.roll) ? raw.roll : inherited.roll;
  const lookSpec = raw.look || { frame, at: raw.at, height: raw.height };
  return {
    name: raw.name || '',
    interior,
    floor,
    fov,
    roll,
    duration: Math.max(0, isFiniteNumber(raw.duration) ? raw.duration : 1.5),
    ease: raw.ease === true,
    position: flightResolvePoint(raw, frame, floor),
    look: flightResolvePoint(lookSpec, frame, floor),
  };
}

export function flightBuildShots(route: FlightRoute | FlightWaypoint[]): FlightShot[] {
  const routeOptions = Array.isArray(route) ? undefined : route;
  const rawWaypoints = Array.isArray(route) ? route : route.waypoints;
  if (!Array.isArray(rawWaypoints) || !rawWaypoints.length) {
    throw new Error('Der Flug benötigt mindestens einen Wegpunkt.');
  }
  scene.updateMatrixWorld(true);
  const inherited: FlightInherited = {
    fov: routeOptions?.fov ?? 55,
    roll: routeOptions?.roll ?? 0,
    floor: 'ground',
  };
  const rawShots: FlightWaypoint[][] = [];
  let current: FlightWaypoint[] = [];
  rawWaypoints.forEach(raw => {
    if (raw.cut && current.length) {
      rawShots.push(current);
      current = [];
    }
    current.push(raw);
  });
  if (current.length) rawShots.push(current);

  return rawShots.map((shotWaypoints): FlightShot => {
    const points = shotWaypoints.map(raw => {
      const point = flightResolveWaypoint(raw, inherited);
      inherited.fov = point.fov;
      inherited.roll = point.roll;
      inherited.floor = point.floor;
      return point;
    });
    const segments: FlightSegment[] = [];
    let travel = 0;
    for (let index = 0; index < points.length - 1; index++) {
      const duration = points[index].duration;
      segments.push({ start: travel, duration, ease: points[index].ease });
      travel += duration;
    }
    const hold = points[points.length - 1].duration;
    const total = Math.max(travel + hold, 0.01);
    const positionCurve = points.length > 1
      ? new THREE.CatmullRomCurve3(points.map(point => point.position), false, 'centripetal')
      : null;
    const lookCurve = points.length > 1
      ? new THREE.CatmullRomCurve3(points.map(point => point.look), false, 'centripetal')
      : null;
    return { points, segments, travel, hold, total, positionCurve, lookCurve, start: 0 };
  });
}

export function flightPose(shot: FlightShot, time: number): FlightPose {
  const { points, segments, travel } = shot;
  const last = points[points.length - 1];
  if (points.length === 1 || time >= travel) {
    return {
      position: last.position,
      look: last.look,
      fov: last.fov,
      roll: last.roll,
      activeIndex: points.length - 1,
      interior: last.interior,
      floor: last.floor
    };
  }
  let segmentIndex = 0;
  while (segmentIndex < segments.length - 1 && time >= segments[segmentIndex + 1].start) {
    segmentIndex++;
  }
  const segment = segments[segmentIndex];
  const raw = segment.duration > 1e-6
    ? THREE.MathUtils.clamp((time - segment.start) / segment.duration, 0, 1)
    : 1;
  const eased = segment.ease ? raw * raw * (3 - 2 * raw) : raw;
  const from = points[segmentIndex];
  const to = points[segmentIndex + 1];
  const curveT = (segmentIndex + eased) / (points.length - 1);
  return {
    position: shot.positionCurve!.getPoint(curveT),
    look: shot.lookCurve!.getPoint(curveT),
    fov: from.fov + (to.fov - from.fov) * eased,
    roll: from.roll + (to.roll - from.roll) * eased,
    activeIndex: segmentIndex,
    interior: from.interior,
    floor: from.floor
  };
}

export function flightWaypointName(shot: FlightShot, activeIndex: number, fallback: string): string {
  for (let index = activeIndex; index >= 0; index--) {
    if (shot.points[index].name) return shot.points[index].name;
  }
  return fallback;
}

export function applyFlightView(point: Pick<FlightPoint, 'interior' | 'floor'>) {
  if (!flightRuntime) return;
  const key = `${point.interior ? 1 : 0}|${point.floor}`;
  if (flightRuntime.flagsKey === key) return;
  flightRuntime.flagsKey = key;
  state.flightInterior = point.interior;
  if (point.interior) {
    state.mode = point.floor === 'stairs' ? 'S' : point.floor === 'upper' ? 'O' : 'E';
    state.roof = false;
  } else {
    state.mode = 'A';
    state.roof = true;
  }
  view();
}

export let flightSpeed = 1.5;

export function flightSpeedLabel(value: number): string {
  return `${value.toFixed(2).replace('.', ',').replace(/,?0+$/, '')}×`;
}

export function applyFlightSpeed(value: number | string, updateInput = true) {
  const next = THREE.MathUtils.clamp(Number(value) || 1.5, 0.5, 2.5);
  flightSpeed = next;
  if (flightRuntime) runtimeSpeed(flightRuntime, next);
  const input = byId<HTMLInputElement>('flightSpeed');
  if (input && updateInput) input.value = String(next);
  const label = byId('flightSpeedValue');
  if (label) label.textContent = flightSpeedLabel(next);
}

export function runtimeSpeed(runtime: FlightRuntime, speed: number) {
  runtime.speed = speed;
  runtime.lastPercent = null;
}

export function updateFlight(delta: number) {
  if (!flightRuntime) return;
  const runtime = flightRuntime;
  if (!runtime.paused) {
    runtime.shotTime += delta * runtime.speed;
    while (runtime.shotTime >= runtime.shots[runtime.shotIndex].total) {
      runtime.shotTime -= runtime.shots[runtime.shotIndex].total;
      if (runtime.shotIndex === runtime.shots.length - 1) {
        if (runtime.route.loop === false) {
          stopFlight();
          return;
        }
        runtime.shotIndex = 0;
      } else {
        runtime.shotIndex++;
      }
      runtime.flagsKey = null;
    }
  }
  const shot = runtime.shots[runtime.shotIndex];
  const pose = flightPose(shot, runtime.shotTime);
  applyFlightView(pose);

  cam.position.copy(pose.position);
  cam.up.set(0, 1, 0);
  cam.lookAt(pose.look);
  if (pose.roll) cam.rotateZ(pose.roll);
  if (Math.abs(cam.fov - pose.fov) > 1e-4) {
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
  }

  const halfFade = Math.max(runtime.fade / 2, 0.001);
  const remaining = shot.total - runtime.shotTime;
  const fade = Math.max(
    1 - Math.max(remaining, 0) / halfFade,
    1 - Math.max(runtime.shotTime, 0) / halfFade
  );
  byId('flightFade').style.opacity =
    String(THREE.MathUtils.clamp(fade, 0, 1));

  const name = flightWaypointName(shot, pose.activeIndex, runtime.route.name || 'Rundflug');
  if (runtime.lastName !== name) {
    runtime.lastName = name;
    byId('flightName').textContent = name;
  }
  const progress = THREE.MathUtils.clamp((shot.start + runtime.shotTime) / runtime.total, 0, 1);
  const percent = Math.floor(progress * 100);
  if (runtime.lastPercent !== percent) {
    runtime.lastPercent = percent;
    byId('flightProgress').textContent = `${percent} %`;
    byId('flightBar').style.width = `${(progress * 100).toFixed(1)}%`;
    byId('flightSeek').setAttribute('aria-valuetext', `${percent} %`);
  }
  const seekValue = String(Math.round(progress * 1000));
  if (!runtime.seeking && flightSeekInput.value !== seekValue) flightSeekInput.value = seekValue;
}

export function setFlightPaused(paused: boolean) {
  if (!flightRuntime) return;
  flightRuntime.paused = paused;
  byId('flightPause').textContent = paused ? 'Weiter' : 'Pause';
}

export function toggleFlightPause() {
  if (!flightRuntime) return;
  setFlightPaused(!flightRuntime.paused);
}

export function seekFlight(progress: number) {
  if (!flightRuntime) return;
  const runtime = flightRuntime;
  const clamped = THREE.MathUtils.clamp(Number(progress) || 0, 0, 1);
  const target = clamped * runtime.total;
  const shots = runtime.shots;
  let index = 0;
  while (index < shots.length - 1 && target >= shots[index].start + shots[index].total) {
    index++;
  }
  const shot = shots[index];
  runtime.shotIndex = index;
  runtime.shotTime = THREE.MathUtils.clamp(
    target - shot.start,
    0,
    Math.max(0, shot.total - 1e-4)
  );
  runtime.flagsKey = null;
  runtime.lastPercent = null;
  updateFlight(0);
}

export function startFlight() {
  if (flightRuntime) return;
  const routes = HAUS_FLUG?.routes;
  const route = routes?.[activeVariant.floorPlan.id] || routes?.standard;
  if (!route) return;
  if (state.firstPerson) exitFirstPerson();
  if (state.plan) setPlanMode(false);

  const previous = {
    state: { ...state },
    cameraPosition: cam.position.clone(),
    cameraQuaternion: cam.quaternion.clone(),
    cameraUp: cam.up.clone(),
    cameraFov: cam.fov,
    cameraZoom: cam.zoom,
    controlsTarget: ctl.target.clone(),
    shadowMapEnabled: ren.shadowMap.enabled,
    doorOpening: doorState.openingDegrees,
    hint: byId('hint').textContent
  };
  const shots = flightBuildShots(route);
  let start = 0;
  shots.forEach(shot => {
    shot.start = start;
    start += shot.total;
  });
  const total = shots.reduce((sum, shot) => sum + shot.total, 0);
  const fade = isFiniteNumber(route.fade) ? route.fade : HAUS_FLUG.fade;
  const initialSpeed = isFiniteNumber(route.speed) ? route.speed : HAUS_FLUG.speed ?? 1.5;
  flightRuntime = {
    route,
    shots,
    total,
    speed: THREE.MathUtils.clamp(initialSpeed, 0.5, 2.5),
    fade: isFiniteNumber(fade) ? fade : 0.7,
    shotIndex: 0,
    shotTime: 0,
    paused: false,
    seeking: false,
    flagsKey: null,
    lastName: null,
    lastPercent: null,
    previous
  };
  applyFlightSpeed(flightRuntime.speed);

  state.flight = true;
  state.flightInterior = false;
  state.plan = false;
  state.firstPerson = false;
  state.mode = 'A';
  state.roof = true;
  ctl.enabled = false;
  planCtl.enabled = false;
  ren.shadowMap.enabled = true;
  cam.up.set(0, 1, 0);
  cam.zoom = 1;
  setDoorOpening(90);
  flightSetHiddenDoors(true);
  document.body.classList.add('flight-active');
  byId('flightHud').hidden = false;
  byId('flightPause').textContent = 'Pause';
  byId<HTMLInputElement>('flightSeek').value = '0';
  byId('hint').textContent =
    'Leertaste = Pause · Fortschritt ziehen/scrollen = springen · Esc = Flug beenden';
  view();
  updateFlight(0);
}

export function stopFlight() {
  if (!flightRuntime) return;
  const { previous } = flightRuntime;
  flightRuntime = null;
  setDoorOpening(previous.doorOpening);
  flightSetHiddenDoors(false);
  state.flight = false;
  state.flightInterior = false;
  state.plan = false;
  state.firstPerson = false;
  state.mode = previous.state.mode;
  state.roof = previous.state.roof;
  state.zoom = previous.state.zoom;
  document.body.classList.remove('flight-active');
  byId('flightHud').hidden = true;
  byId('flightFade').style.opacity = '0';
  byId<HTMLInputElement>('flightSeek').value = '0';
  flightResumeAfterSeek = false;
  cam.position.copy(previous.cameraPosition);
  cam.quaternion.copy(previous.cameraQuaternion);
  cam.up.copy(previous.cameraUp);
  cam.fov = previous.cameraFov;
  cam.zoom = previous.cameraZoom;
  cam.updateProjectionMatrix();
  ctl.target.copy(previous.controlsTarget);
  ctl.enabled = true;
  planCtl.enabled = false;
  ren.shadowMap.enabled = previous.shadowMapEnabled;
  byId('hint').textContent = previous.hint;
  view();
}

byId('bFlight').onclick = () => {
  if (flightRuntime) stopFlight();
  else startFlight();
};
byId('flightPause').onclick = toggleFlightPause;
byId('flightStop').onclick = stopFlight;
export const flightSpeedInput = byId<HTMLInputElement>('flightSpeed');
if (flightSpeedInput) {
  flightSpeedInput.oninput = event => applyFlightSpeed(Number((event.target as HTMLInputElement).value), false);
  applyFlightSpeed(flightSpeed);
}

export const flightSeekInput = byId<HTMLInputElement>('flightSeek');
export let flightResumeAfterSeek = false;

export function endFlightSeek() {
  if (!flightRuntime) return;
  flightRuntime.seeking = false;
  if (!flightResumeAfterSeek) return;
  flightResumeAfterSeek = false;
  setFlightPaused(false);
}

if (flightSeekInput) {
  flightSeekInput.addEventListener('pointerdown', () => {
    if (!flightRuntime) return;
    flightRuntime.seeking = true;
    flightResumeAfterSeek = !flightRuntime.paused;
    if (!flightRuntime.paused) setFlightPaused(true);
  });
  flightSeekInput.addEventListener('input', event => {
    seekFlight(Number((event.target as HTMLInputElement).value) / 1000);
  });
  flightSeekInput.addEventListener('change', endFlightSeek);
  addEventListener('pointerup', endFlightSeek);
  addEventListener('pointercancel', endFlightSeek);
}

addEventListener('wheel', event => {
  if (!flightRuntime || event.ctrlKey) return;
  const direction = Math.sign(event.deltaY);
  if (!direction) return;
  event.preventDefault();
  const shot = flightRuntime.shots[flightRuntime.shotIndex];
  const progress = (shot.start + flightRuntime.shotTime) / flightRuntime.total;
  seekFlight(progress + direction * .025);
}, { passive: false });

addEventListener('keydown', event => {
  if (!flightRuntime) return;
  if (event.code === 'Space') {
    event.preventDefault();
    toggleFlightPause();
  } else if (event.key === 'Escape') {
    stopFlight();
  }
});
