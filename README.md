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

```text
main.ts                         App bootstrap and config validation
haus-3d.ts                      Scene, cameras, renderer, live config/state exports
haus-3d-modell.ts               Full model assembly and variant rebuilding
haus-konfiguration.ts           Assembles room/site fragments into plan configs
theme.ts                        Shared material/color theme
dom.ts                          Typed DOM lookup helpers
index.html, haus-3d.css         UI markup and styles

konfiguration/                  Pure configuration data and factories
  konfigurationsfragment.ts     Fragment merge helper
  masse.ts, waende.ts, ...      Shared dimensions, walls, roof, lighting, rooms
  flug.ts                       Guided flight route (HAUS_FLUG)

haus-3d/
  01-grundstueck.ts ...         Site and building modules; imported in build order
  terrain.ts                    Terrain projection and ground-height helpers
  konfiguration-pruefung.ts     Validation, known furniture types, deep freeze

  controls/
    state.ts                    Shared UI, first-person, and door state
    view.ts                     Visibility and view-mode synchronization
    camera.ts                   Orbit/plan cameras and first-person controls
    variants.ts                 Variant switching and persistence
    flight.ts                   Flight runtime, HUD, and camera animation
    lighting.ts                 Solar position and lighting controls
    measuring.ts                Point-to-point measuring tool
    export.ts                   PNG/ZIP export and state restoration

  render/
    primitives.ts               Boxes, labels, dimensions, outlines
    walls.ts, floors.ts, roof.ts, windows.ts, doors.ts, stairs.ts, cellar.ts
    furniture.ts                Per-row furniture group construction
    interior-lights.ts, dimensions.ts, site-axes.ts
    batching.ts                 Static geometry merging (see below)

  furniture/
    index.ts                    Furniture type -> builder registry
    living.ts, kitchen.ts, bathroom.ts, bedroom.ts, cabinet.ts, tools.ts
```

`split_library_concept.md` documents a planned split between reusable 3D/library code and project-specific configuration; it is not implemented yet.

## How initialization works

`main.ts` validates and deep-freezes the two source configurations (`baseConfig` and `gableConfig`) before loading the scene modules. It then imports modules in their original build order through `async import()`. Keep that order when adding modules that depend on top-level side effects: the site and building modules initialize shared groups and materials, while controls attach UI handlers.

Configuration is organized as pure fragments under `konfiguration/` and assembled by `haus-konfiguration.ts`. The two entrance orientations share the same fragment system. Selecting the gable-side plan calls `selectPlan()` and rebuilds the model from the appropriate frozen source configuration.

Shared runtime state lives in `haus-3d/controls/state.ts`:

- `state`: current view mode, floor, feature toggles, and UI flags.
- `firstPerson`: yaw, pitch, pinch distance.
- `doorState`: door opening angle and door activation callbacks.
- `pressedKeys` and UI synchronization helpers.

The live `config` export and `activeVariant` object are mutated in place during variant changes; `rebuildModel()` re-renders groups when geometry must be recreated. Roof parameters (`knee`, `roofTan`) are live exports with setter functions.

## Editing configuration

- All plan dimensions are in metres. Ground-floor and upper-floor coordinates use the local plan origin; see `konfiguration/masse.ts` for the bounding coordinates and `haus-konfiguration.ts` for floor factors and site parameters.
- Room contents live in the matching file under `konfiguration/`: `eg-wohnen-essen.ts`, `eg-kueche.ts`, `og-schlafzimmer.ts`, etc.
- Add furniture rows to the relevant floor arrays (`furniture.ground` / `furniture.upper`).
- Validation in `haus-3d/konfiguration-pruefung.ts` checks required arrays, numeric ranges, windows/doors, and furniture types. `knownFurnitureTypes` automatically includes `box` plus every key in `furnitureBuilders`.
- To add a furniture type:
  1. Implement its builder in `haus-3d/furniture/`.
  2. Register it in `furnitureBuilders` in `haus-3d/furniture/index.ts`.
  3. Add configuration rows using that `type` name.
- Flight routes are data in `konfiguration/flug.ts`. Waypoints can use site coordinates (`frame: 'site'`) or house-plan coordinates (`frame: 'house'`), with optional floor/base height, camera look target, FOV, roll, easing, and cuts.

## Rendering and batching

`haus-3d/render/batching.ts` reduces draw calls by merging static geometry inside each furniture or wall group:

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

For browser checks, run `npm run dev` or `npm run preview` and verify:

1. Initial 3D view loads without console/page errors.
2. 2D plan, first-person, flight, variants, labels/dimensions, measuring, door opening, and lighting controls respond.
3. PNG and ZIP exports download successfully.
4. Hover information still appears for walls and furniture after batching.

Headless Chromium without a GPU needs software WebGL flags such as `--enable-unsafe-swiftshader --use-angle=swiftshader --ignore-gpu-blocklist`; SwiftShader may log non-fatal “GPU stall due to ReadPixels” warnings.

## Known limitations / next steps

- `tsconfig.json` enables `strict` but keeps `noImplicitAny: false`; many legacy callbacks are still implicitly typed as `any`.
- The library/config split in `split_library_concept.md` is deferred.
- The Vite bundle-size warning can be addressed later with code splitting.
