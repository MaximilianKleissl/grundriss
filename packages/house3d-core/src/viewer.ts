import * as THREE from 'three';
import { config, initializeProjectRuntime, selectPlan, setActiveVariant } from './runtime';
import type { HouseProject, HouseViewer, ViewerOptions } from './types';

export async function createHouseViewer(
  container: HTMLElement,
  project: HouseProject,
  options: ViewerOptions = {},
): Promise<HouseViewer> {
  const projectPlans = project.createPlans();
  initializeProjectRuntime(project, projectPlans, { ...options, container });
  const [{ furnitureBuilders }, { knownFurnitureTypes, validateAndFreezeHausKonfiguration }] = await Promise.all([
    import('./furniture/index'),
    import('./validation'),
  ]);
  void furnitureBuilders;
  for (const [planId, plan] of Object.entries(projectPlans)) {
    validateAndFreezeHausKonfiguration(plan, planId, knownFurnitureTypes);
  }
  const sceneModule = await import('./scene');
  return {
    projectId: project.id,
    scene: sceneModule.scene as THREE.Scene,
    camera: sceneModule.cam as THREE.PerspectiveCamera,
    renderer: sceneModule.ren as THREE.WebGLRenderer,
    getPlan: () => config,
    setPlan: (planId) => selectPlan(planId),
    selectVariant: (category, variantId) => setActiveVariant(category, variantId),
  };
}
