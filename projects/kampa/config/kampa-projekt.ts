import type { HouseProject } from '@house3d/core/types';
import { HAUS_THEME } from './theme';
import { createHausKonfiguration, createHausKonfigurationGiebel } from './plan';

export const kampaProject: HouseProject = {
  id: 'kampa',
  theme: HAUS_THEME,
  createPlans() {
    const standard = createHausKonfiguration();
    return {
      standard,
      gable: createHausKonfigurationGiebel(standard),
    };
  },
};
