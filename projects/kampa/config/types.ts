import type { CellarConfig, HousePlan } from '@house3d/core/types';
import type { SiteFeatures } from './aussenanlagen';

export type * from '@house3d/core/types';

export interface KampaPlan extends HousePlan {
  cellar: CellarConfig;
  siteFeatures: SiteFeatures;
}

export type HouseConfig = KampaPlan;

export type { SiteFeatures };
