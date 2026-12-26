import type { HouseTheme } from './types';

export let HAUS_THEME: HouseTheme;

export function setHouseTheme(theme: HouseTheme): void {
  HAUS_THEME = theme;
}
