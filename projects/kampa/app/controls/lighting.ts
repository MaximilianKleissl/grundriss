import { byId } from './dom';
import * as THREE from 'three';
import { config } from '../../config/runtime';
import { ambientLight, ren, siteGroup, sun, sunTarget } from '@house3d/core/scene';
export const solarYear = 2025;
export const dayNumber = (month: number, day: number) =>
  Math.floor((Date.UTC(solarYear, month, day) - Date.UTC(solarYear, 0, 1)) / 86400000) + 1;
export const lastSundayInMarch = 31 - new Date(Date.UTC(solarYear, 2, 31)).getUTCDay();
export const lastSundayInOctober = 31 - new Date(Date.UTC(solarYear, 9, 31)).getUTCDay();
export const daylightSavingStart = dayNumber(2, lastSundayInMarch);
export const daylightSavingEnd = dayNumber(9, lastSundayInOctober);

export function calculateSunPosition(dayOfYear: number, localTimeHours: number) {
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
  const hourAngle = THREE.MathUtils.degToRad(solarTimeMinutes / 4 - 180);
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

export function updateLighting() {
  const dayOfYear = Number(byId<HTMLInputElement>('seasonDay').value);
  const localTimeHours = Number(byId<HTMLInputElement>('dayTime').value);
  const { azimuth, elevation } = calculateSunPosition(dayOfYear, localTimeHours);
  const distance = 150;
  const horizontalDistance = Math.cos(elevation) * distance;
  const relative = azimuth - THREE.MathUtils.degToRad(config.solarSite.plotBearing);
  sun.position.set(
    -Math.sin(relative) * horizontalDistance,
    Math.sin(elevation) * distance,
    Math.cos(relative) * horizontalDistance
  ).applyQuaternion(siteGroup.quaternion).add(sunTarget.position);
  sun.intensity = Number(byId<HTMLInputElement>('sunStrength').value) *
    THREE.MathUtils.clamp(Math.sin(elevation) * 1.5, 0, 1);
  ambientLight.intensity = Number(byId<HTMLInputElement>('ambientStrength').value);
  ren.toneMappingExposure = Number(byId<HTMLInputElement>('exposure').value);

  const selectedDate = new Date(Date.UTC(solarYear, 0, dayOfYear));
  const date = `${String(selectedDate.getUTCDate()).padStart(2, '0')}.` +
    `${String(selectedDate.getUTCMonth() + 1).padStart(2, '0')}.`;
  const selectedTimeMinutes = Math.round(localTimeHours * 60);
  const time = `${String(Math.floor(selectedTimeMinutes / 60)).padStart(2, '0')}:` +
    `${String(selectedTimeMinutes % 60).padStart(2, '0')}`;
  byId('seasonDateValue').textContent = date;
  byId('dayTimeValue').textContent = time;

  const outputs: [string, string, number][] = [
    ['sunStrength', 'sunStrengthValue', 2],
    ['ambientStrength', 'ambientStrengthValue', 2],
    ['exposure', 'exposureValue', 2]
  ];
  outputs.forEach(([inputId, valueId, decimals]) => {
    const value = Number(byId<HTMLInputElement>(inputId).value);
    byId(valueId).textContent = value.toFixed(decimals).replace('.', ',');
  });
}

['seasonDay', 'dayTime', 'sunStrength', 'ambientStrength', 'exposure'].forEach(id => {
  byId(id).addEventListener('input', updateLighting);
});
updateLighting();
