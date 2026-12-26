import type { HousePlan, HouseProject, PlanId, SelectedVariants, ViewerOptions } from './types';
import { setHouseTheme } from './theme';

const variantCategories = ['cellar', 'kitchenIsland', 'houseOffset', 'livingRoom', 'floorPlan'] as const;
let plans: Record<string, HousePlan> = {};
let viewerOptions: ViewerOptions = {};

export let config: HousePlan;
export let plot: HousePlan['plot'];
export let activeVariant: SelectedVariants;

export function getViewerOptions(): ViewerOptions {
  return viewerOptions;
}

export function getPlans(): Readonly<Record<string, HousePlan>> {
  return plans;
}

export function selectPlan(planId: PlanId): HousePlan {
  const next = plans[planId];
  if (!next) throw new Error(`Unbekannter Grundriss: ${planId}`);
  config = next;
  plot = next.plot;
  return next;
}

export function initializeProjectRuntime(
  project: HouseProject,
  projectPlans: Record<string, HousePlan>,
  options: ViewerOptions = {},
): void {
  const selectedPlanId = options.initialPlan ?? Object.keys(projectPlans)[0];
  if (!selectedPlanId || !projectPlans[selectedPlanId]) {
    throw new Error(`Das Projekt '${project.id}' stellt keinen gültigen Startgrundriss bereit.`);
  }
  plans = projectPlans;
  viewerOptions = options;
  setHouseTheme(project.theme);
  const initial = selectPlan(selectedPlanId);
  if (variantCategories.some(category => !initial.variants?.[category]?.length)) {
    throw new Error('Varianten müssen konfiguriert sein.');
  }
  activeVariant = {
    cellar: initial.variants.cellar[0],
    kitchenIsland: initial.variants.kitchenIsland[0],
    houseOffset: initial.variants.houseOffset[0],
    livingRoom: initial.variants.livingRoom[0],
    floorPlan: initial.variants.floorPlan[0],
  };
  for (const [category, variantId] of Object.entries(options.initialVariant ?? {})) {
    const option = initial.variants[category as keyof typeof initial.variants]
      ?.find(candidate => candidate.id === variantId);
    if (!option) throw new Error(`Unbekannte Variante: ${category}/${variantId}`);
    (activeVariant as unknown as Record<string, unknown>)[category] = option;
  }
}

export function setActiveVariant(category: keyof SelectedVariants, variantId: string): void {
  const option = config.variants[category].find(candidate => candidate.id === variantId);
  if (!option) throw new Error(`Unbekannte Hausvariante: ${variantId}`);
  (activeVariant as unknown as Record<string, unknown>)[category] = option;
}
