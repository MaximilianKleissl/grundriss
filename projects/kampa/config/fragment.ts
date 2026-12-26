import type { ConfigFragment } from './types';

export function createConfigFragment(..._floors: string[]): ConfigFragment {
  return {
    floors: { ground: [], upper: [] },
    furniture: { ground: [], upper: [] },
    labels: { ground: [], upper: [] },
    windows: { ground: [], upper: [] },
    doors: { ground: [], upper: [] },
    interiorViews: {},
  };
}
