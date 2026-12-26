# Haus 3D-Modell

Interactive 3D model and configurator for a two-storey house with basement, outdoor areas, interior furnishing, site terrain, and lighting. The interface is in German; the codebase is TypeScript, ES modules, Vite, and Three.js.

## Quick start

Requires Node.js `^20.19.0` or `>=22.12.0` (Vite 8 engine requirement).

```bash
npm install
npm run dev
```

Vite prints the local development URL. To check a production build:

```bash
npm run typecheck
npm run build
npm run preview
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot reload |
| `npm run build` | Typecheck, then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run lint` | Currently the same as `typecheck` |

The build uses `base: './'` in `vite.config.ts`, so `dist/` can be hosted from a subdirectory. Vite may warn that the main chunk is larger than 500 kB; this is expected for the current single-page bundle.

## Features

- **3D / 2D plan view**: orbit, zoom, and pan; switch floors (all, ground, upper, basement).
- **First-person interiors**: select rooms, adjust position, view direction, and zoom.
- **Automatic flight**: guided exterior/interior tour with seek, pause, and speed controls.
- **House variants**:
  - basement or no basement,
  - kitchen island with seating,
  - house shifted 50 cm toward the terrace,
  - L-shaped sofa instead of TV wall,
  - entrance-side plan: first side or gable side.
- **Roof / labels / dimensions / measuring tool** and per-element hover information.
- **Doors**: open all doors interactively with a slider; hidden door panels stay attached to nearby furniture.
- **Sun and exposure controls**: date, time of day, sun intensity, ambient light, and tone mapping exposure; includes daylight-saving boundaries.
- **Exports**: save the current view as PNG or export a ZIP with exterior, plan, and interior views.
- **Static terrain and site context**: plot, slopes, neighboring structures, garden, driveway, terrace, entrance, bungalow, and street furniture.

## Project structure

The repository separates the reusable engine from the concrete Kampa project. The dependency direction is strictly `app -> project -> core`; `packages/house3d-core` contains no Kampa imports or values.

```text
tsconfig.json / vite.config.ts   Path aliases and Vite root (projects/kampa/app)
docs/library-split-concept.md    Design notes for the core/project boundary

packages/house3d-core/src/       Reusable house engine
  index.ts                       Public exports: types and createHouseViewer()
  viewer.ts                      createHouseViewer(container, project, options)
  types.ts                       HousePlan, HouseProject, theme, variants, flight types
  runtime.ts                     Project runtime: plans, live config/plot/variants
  theme.ts                       Theme contract holder
  validation.ts                  Plan validation, known furniture types, deep freeze
  scene.ts                       Scene, renderer, cameras, lights, terrain, house groups
  terrain.ts, plot.ts            Generic terrain and plot geometry helpers
  materials.ts                   Theme-based material and floor-texture helpers
  model.ts                       Builds floor groups and door actuators
  render/                        Walls, floors, roof, doors, windows, furniture, cellars
  furniture/                     Generic furniture builders and registry

projects/kampa/config/           Kampa data and composition
  theme.ts                       Kampa color and scene palette
  plan.ts                        Assembles room/site fragments into plan configs
  plan-giebel.ts                 Gable-entrance plan patch
  kampa-projekt.ts               HouseProject object passed to the core viewer
  runtime.ts                     Project re-exports and Kampa neighbor/site helpers
  flight-route.ts                Guided flight route data (HAUS_FLUG)
  masse.ts, waende.ts, ...       Kampa dimensions and room/site fragments
  aussenanlagen.ts, dach.ts, ... Outdoor and building data

projects/kampa/site/             Kampa-specific Three.js site content
  01-grundstueck.ts ... 10-zufahrt.ts
                                   Plot, neighbors, entrance, garden, bungalow, driveway

projects/kampa/app/              Kampa application/UI
  index.html, styles.css         UI markup and styles
  main.ts                        Bootstrap and module load order
  controls/                      DOM bindings, view modes, flight, measuring, export
```

Path alias `@house3d/core` resolves to `packages/house3d-core/src/index.ts`; subpaths such as `@house3d/core/scene` resolve inside the same folder. Vite uses `projects/kampa/app` as its root and writes the build to `dist/`.

## How initialization works

`projects/kampa/app/main.ts` calls `createHouseViewer(document.body, kampaProject, { initialPlan: 'standard' })`. The viewer creates the project plans, initializes the core runtime/theme, validates and deep-freezes every plan, then loads the scene module. Afterwards `main.ts` imports the Kampa site modules in their original order, then `@house3d/core/model`, then the app controls. Keep this order when adding modules that rely on top-level side effects.

Kampa configuration is organized as pure fragments under `projects/kampa/config/` and assembled by `projects/kampa/config/plan.ts`. `packages/house3d-core/src/runtime.ts` owns the selected plan and live `config`/`plot`/`activeVariant` exports. `packages/house3d-core/src/scene.ts` consumes those to build the scene, cameras, lights, terrain, and house groups. Selecting the gable-side plan calls `selectPlan()` and the app rebuilds the model from the appropriate frozen plan.

Shared app UI state lives in `projects/kampa/app/controls/state.ts`:

- `state`: current view mode, floor, feature toggles, and UI flags.
- `firstPerson`: yaw, pitch, pinch distance.
- `doorState`: door opening angle; core model owns the door actuator callbacks.
- `pressedKeys` and UI synchronization helpers.

The live `config` export and `activeVariant` object are mutated in place during variant changes. Roof parameters (`knee`, `roofTan`) are live exports from the core roof renderer with setter functions. Project-specific site changes stay in `projects/kampa/site` and `projects/kampa/app/controls/variants.ts`.

## Editing configuration

- All plan dimensions are in metres. Ground-floor and upper-floor coordinates use the local plan origin; see `projects/kampa/config/masse.ts` for Kampa bounding coordinates and `projects/kampa/config/plan.ts` for floor factors and site parameters.
- Room contents live in the matching file under `projects/kampa/config/`: `eg-wohnen-essen.ts`, `eg-kueche.ts`, `og-schlafzimmer.ts`, etc.
- Add furniture rows to the relevant floor arrays (`furniture.ground` / `furniture.upper`).
- Core validation in `packages/house3d-core/src/validation.ts` checks required arrays, numeric ranges, windows/doors, and furniture types. `knownFurnitureTypes` automatically includes `box` plus every key in `furnitureBuilders`.
- To add a furniture type:
  1. Implement its builder in `packages/house3d-core/src/furniture/`.
  2. Register it in `furnitureBuilders` in `packages/house3d-core/src/furniture/index.ts`.
  3. Add configuration rows using that `type` name.
- Flight routes are data in `projects/kampa/config/flight-route.ts`. Waypoints can use site coordinates (`frame: 'site'`) or house-plan coordinates (`frame: 'house'`), with optional floor/base height, camera look target, FOV, roll, easing, and cuts.
- Never import `projects/kampa` from `packages/house3d-core`; pass new project data through `HouseProject`/`HousePlan` or a core API instead.

## Rendering and batching

- `packages/house3d-core/src/environment.ts` builds a small procedural sky/horizon/ground canvas and converts it to a PMREM environment map; `scene.environment` supplies image-based fill and reflections for standard/physical materials.
- `materials.ts` lowers `envMapIntensity` on diffuse surfaces while keeping it high on metals and glass. Window glass uses `MeshPhysicalMaterial` with clearcoat and transparency; frames, handles, and door tracks use `metalMaterial()`.
- `textures.ts` generates tileable procedural detail maps (roof tiles, wood, floorboards, concrete, plaster, ceramic tiles, asphalt, grass, fabric, carpet, wicker, soil, bark, foliage, stone, brushed metal, water) that `surfaceMaterial()` multiplies with the scene colors. Floors, furniture upholstery, woodwork, flagstones, and metal fittings reuse the same maps; custom terrain, plot, driveway, and wall-prism geometry supplies world-aligned UVs so textures stay continuous across merged faces.
- `render/ao.ts` adds fake ambient occlusion with transparent gradient meshes at facade bases, wall tops, and ground-contact edges; terrain-conforming hooks use `yAt`. No post-processing pass is required.
- The sun shadow map uses 4096 px (2048 px on narrow screens), a tightened orthographic frustum, and `bias`/`normalBias` tuning in `scene.ts`. Recheck shadow coverage when moving the house or changing terrain size.
- `scene.ts` exports the default overview target/position and `resetDefaultCamera()`; leaving first-person mode restores that framing.

`packages/house3d-core/src/render/batching.ts` reduces draw calls by merging static geometry inside each furniture or wall group:

- Meshes with the same material and shadow flags are merged.
- `LineSegments` edge geometry is merged by material.
- Multi-material mesh faces are split by material and merged into single-material meshes; this applies to outer walls while preserving per-wall hover targets.
- Merged meshes keep group-local transforms, cast/receive shadow flags, and recomputed bounds.
- `mesh.userData.noBatch = true` excludes an interactive mesh from merging (used for hidden door panels).
- Batching operates per group so `userData.info` hover information and group visibility remain intact; do not merge across groups unless you preserve a separate hit target.

Three.js is intentionally pinned to `0.128.x` because the code uses that release's renderer and controls APIs (`sRGBEncoding`, `outputEncoding`, `OrbitControls`, legacy `BufferGeometryUtils`). Check compatibility before upgrading.

## Testing

There is no automated unit test suite. Use:

```bash
npm run typecheck
npm run build
```

TypeScript runs in strict mode with explicit `noImplicitAny` checking.

For browser checks, run `npm run dev` or `npm run preview` and verify:

1. Initial 3D view loads without console/page errors.
2. 2D plan, first-person, flight, variants, labels/dimensions, measuring, door opening, and lighting controls respond.
3. PNG and ZIP exports download successfully.
4. Hover information still appears for walls and furniture after batching.

Headless Chromium without a GPU needs software WebGL flags such as `--enable-unsafe-swiftshader --use-angle=swiftshader --ignore-gpu-blocklist`; SwiftShader may log non-fatal “GPU stall due to ReadPixels” warnings.

## Known limitations / next steps

- The Vite bundle-size warning can be addressed later with code splitting.
