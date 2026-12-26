import { config as currentConfig } from '@house3d/core/runtime';
import type { KampaPlan } from './types';

export { config, plot, activeVariant, selectPlan } from '@house3d/core/runtime';

export const kampaConfig = (): KampaPlan => currentConfig as KampaPlan;
export const neighborConfig = kampaConfig().siteFeatures.neighbors;
