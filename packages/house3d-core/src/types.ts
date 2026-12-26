export type FloorName = 'ground' | 'upper';
export type FlightFloor = FloorName | 'stairs';
export type LookFrame = 'site' | 'house';
export type PlanId = string;

export interface FloorRows<T> {
  ground: T[];
  upper: T[];
}

export interface PlotConfig {
  length: number;
  widthAtStreet: number;
  widthAtRear: number;
  sideSetback: number;
  rearSetback: number;
  walkwayWidth: number;
  frontRoadLength: number;
  slope: number;
  rotation: number;
  houseRotation: number;
  houseWidth: number;
  houseLength: number;
}

export interface SolarSiteConfig {
  latitude: number;
  longitude: number;
  timeOffsetHours: number;
  plotBearing: number;
}

export interface FloorRow {
  x: number;
  y: number;
  width: number;
  depth: number;
  color: string;
}

export interface FurnitureVariantSelection {
  category: VariantCategory;
  id: string;
}

export interface FurnitureRow {
  name: string;
  x: number;
  y: number;
  width: number;
  depth: number;
  height: number;
  type: string;
  color?: string;
  accentColor?: string;
  rotation?: number;
  baseHeight?: number;
  variant?: FurnitureVariantSelection;
  [key: string]: any;
}

export interface LabelRow {
  text: string;
  x: number;
  y: number;
  sub?: string;
  rect?: number[];
  [key: string]: any;
}

export interface WindowRow {
  x: number;
  y: number;
  width: number;
  depth: number;
  sill: number;
  height: number;
  fixed?: boolean;
  name?: string;
  [key: string]: any;
}

export interface DoorRow {
  axis: 'horizontal' | 'vertical';
  fixed: number;
  start: number;
  width: number;
  height?: number;
  leafWidth?: number;
  hinge?: 'start' | 'end';
  swing?: number;
  glazed?: boolean;
  sliding?: boolean;
  entrance?: boolean;
  terraceAccess?: boolean;
  sideGlassPanel?: boolean;
  name?: string;
  [key: string]: any;
}

export interface OpeningSpec {
  start: number;
  width: number;
  bottom: number;
  top: number;
}

export interface WallRow {
  name: string;
  x: number;
  y: number;
  width: number;
  depth: number;
  openings: OpeningSpec[];
  outer?: boolean;
  upper?: boolean;
  height?: number;
}

export interface WallConfig {
  ground: WallRow[];
  upperOuter: WallRow[];
  upperInner: WallRow[];
}

export interface StairsRun {
  start: number;
  width: number;
}

export interface StairsConfig {
  steps: number;
  height: number;
  treadThickness: number;
  axis: 'x' | 'y';
  entry: number;
  landing: number;
  outer: number;
  runA: StairsRun;
  runB: StairsRun;
}

export interface RoofConfig {
  width: number;
  overhang: number;
  thickness: number;
  ridgeHeightOffset: number;
  material: string;
}

export interface CeilingConfig {
  x: number;
  y: number;
  width: number;
  depth: number;
  height: number;
  thickness: number;
}

export interface InteriorView {
  floor: FloorName;
  x: number;
  y: number;
  yaw: number;
}

export interface InteriorLightRow {
  name: string;
  x: number;
  y: number;
  style: string;
  bottom?: number;
  radius?: number;
  intensity?: number;
  distance?: number;
  color?: string;
  [key: string]: any;
}

export type VariantCategory = 'cellar' | 'kitchenIsland' | 'houseOffset' | 'livingRoom' | 'floorPlan';

export interface VariantOption {
  id: string;
  label: string;
  enabled: boolean;
}

export interface CellarVariantOption extends VariantOption {
  exposedHeight: number;
}

export interface HouseOffsetVariantOption extends VariantOption {
  offset: number;
  entryDecor: boolean;
}

export interface VariantConfig {
  cellar: CellarVariantOption[];
  kitchenIsland: VariantOption[];
  houseOffset: HouseOffsetVariantOption[];
  livingRoom: VariantOption[];
  floorPlan: VariantOption[];
}

export interface SelectedVariants {
  cellar: CellarVariantOption;
  kitchenIsland: VariantOption;
  houseOffset: HouseOffsetVariantOption;
  livingRoom: VariantOption;
  floorPlan: VariantOption;
}

export interface ConfigFragment {
  floors: FloorRows<FloorRow>;
  furniture: FloorRows<FurnitureRow>;
  labels: FloorRows<LabelRow>;
  windows: FloorRows<WindowRow>;
  doors: FloorRows<DoorRow>;
  interiorViews: Record<string, InteriorView>;
  stairs?: StairsConfig;
  roof?: RoofConfig;
  ceiling?: CeilingConfig;
  interiorLights?: FloorRows<InteriorLightRow>;
  walls?: WallConfig;
}

export type ConfigFragmentPatch = Partial<ConfigFragment>;

export interface CellarConfig {
  depth: number;
  floorThickness: number;
  windows: WindowRow[];
}

export interface HouseTheme {
  highlight: string;
  walls: { exterior: string; interior: string; ceiling: string; roof: string };
  oak: { surface: string; floor: string; dark: string };
  neutrals: { white: string; linen: string; stone: string; tile: string; metal: string; dark: string; black: string };
  textiles: { sage: string; sageDark: string; blue: string };
  bath: { water: string };
  garden: {
    green: string; greenDark: string; greenLight: string;
    conifer: string; coniferDark: string; coniferLight: string;
    soil: string; sand: string; pathLight: string;
  };
  scene: {
    sky: string; skyDark: string; ambient: string; groundTint: string;
    sun: string; warmLight: string; led: string; glass: string;
    grass: string; road: string; walkway: string; sideEarth: string;
  };
}

export interface HousePlan extends ConfigFragment {
  factors: Record<FloorName, { s: number; y: number }>;
  solarSite: SolarSiteConfig;
  plot: PlotConfig;
  cellar: CellarConfig;
  variants: VariantConfig;
  stairs: StairsConfig;
  roof: RoofConfig;
  ceiling: CeilingConfig;
  interiorLights: FloorRows<InteriorLightRow>;
  walls: WallConfig;
}

export interface FlightLook {
  frame: LookFrame;
  at: [number, number];
  height?: number;
  floor?: FlightFloor;
  base?: 'house';
}

export interface FlightWaypoint {
  name?: string;
  frame?: LookFrame;
  at: [number, number];
  height?: number;
  floor?: FlightFloor;
  interior?: boolean;
  base?: 'house';
  look?: FlightLook;
  fov?: number;
  roll?: number;
  duration?: number;
  ease?: boolean;
  cut?: boolean;
}

export interface FlightRoute {
  name?: string;
  loop?: boolean;
  fov?: number;
  roll?: number;
  speed?: number;
  fade?: number;
  waypoints: FlightWaypoint[];
}

export interface FlightConfig {
  fade: number;
  speed: number;
  routes: Record<string, FlightRoute>;
}

export interface HouseProject {
  id: string;
  theme: HouseTheme;
  createPlans(): Record<string, HousePlan>;
}

export interface ViewerOptions {
  initialPlan?: PlanId;
  initialVariant?: Partial<Record<VariantCategory, string>>;
  container?: HTMLElement;
}

export interface HouseViewer {
  projectId: string;
  scene: unknown;
  camera: unknown;
  renderer: unknown;
  getPlan(): HousePlan;
  setPlan(planId: PlanId): HousePlan;
  selectVariant(category: VariantCategory, variantId: string): void;
}
