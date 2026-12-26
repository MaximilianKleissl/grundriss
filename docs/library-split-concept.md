# Split Library Concept — Haus-3D-Modell

## Kurzfazit

Ja, eine Trennung in **abstrakte Engine** und **konkrete Haus-Konfiguration** ist sinnvoll. Sie passt zum aktuellen Projekt, weil die Konfiguration inzwischen überwiegend aus reinen Datenfabriken besteht und die Renderer/Controls weitgehend generisch sind. Die Trennung sollte aber zunächst als **interne Modulgrenze** (`core` ↔ `projects/kampa`) umgesetzt werden, nicht sofort als veröffentlichtes npm-Paket.

**TypeScript:** Ja, aber erst zusammen mit der Modul-/Bundler-Umstellung. Nach der Trennung wird die Konfiguration zu einem echten Vertrag zwischen Projekt und Engine; TypeScript verhindert dort die häufigsten Fehler. Der Runtime-Validator bleibt trotzdem erhalten, weil Konfigurationsdaten weiterhin manuell gepflegt werden.

## Warum die Trennung zum Projekt passt

- Die Konfigurationsdateien sind nach der letzten Umstellung reine Fragment-Fabriken; sie erzeugen Daten, ohne globale Eingabewerte zu verändern. Das ist eine gute Basis für ein Bibliotheksmodell.
- Renderer und Controls kennen bereits generische Konzepte wie Floors, Walls, Windows, Doors, Furniture, Variants, InteriorLights und Flight Routes.
- Gleichzeitig gibt es noch starke Kopplungen:
  - Klassische Skripte teilen einen globalen Scope und werden über `build.mjs` in einer festen Reihenfolge zusammengesetzt.
  - Konfigurationsmodule greifen auf globale Konstanten (`masse.js`), `HAUS_THEME` und Hilfsfunktionen wie `opening()` zu.
  - `haus-3d.js` erzeugt Szene und Kamera direkt beim Laden; der Viewer ist kein aufrufbares Objekt.
  - Controls und UI enthalten Haus-spezifische IDs, Variantennamen, Raumlisten und deutsche Texte.
  - `plan-giebel.js` ist ein konkreter Plan-Patch, kein generischer Library-Baustein.
  - Flugroute, Grundstücksdaten, Nachbarhäuser und Außenanlagen sind Kampa-spezifisch.

Die Trennung löst nicht automatisch alle diese Punkte, schafft aber klare Regeln, wo welche Verantwortung hingehört.

## Zielbild

```text
haus-3d/
  packages/
    house3d-core/                # abstrakte Engine, kein Kampa-Wissen
      src/
        schema/                  # Typen, Validierung, Plan-Patches, Merge
        model/                   # Footprints, Rotation, Platzierung, Varianten
        geometry/                # Terrain, generische Primitive, Maße
        render/                  # Floors, Walls, Windows, Doors, Roof, Stairs, Lights
        furniture/               # generisches Furniture-Kit + Katalog-Builder
        viewer/                  # Scene, Kamera, Renderer, View-Modi
        flight/                  # Flug-Engine/Player (ohne konkrete Route)
        measuring/               # Messen
        export/                  # Bild-/ZIP-Export
        ui/                      # optionale generische UI-Bausteine

  projects/
    kampa/                       # konkretes Projekt
      config/
        theme.js                 # Kampa-Farben/Szene
        masse.js                 # Kampa-Maße
        konfigurationsfragment.js
        eg-wohnen-essen.js
        eg-kueche.js
        eg-bad.js
        ...
        waende.js
        dach.js
        beleuchtung.js
        plan-giebel.js          # konkreter Patch auf den Basisplan
        flug.js                 # konkrete Flugrouten
        aussenanlagen.js        # Grundstück, Garten, Nachbarn
        kampa-projekt.js        # setzt alles zu einem HouseProject zusammen
      app/
        index.html
        haus-3d.css
        main.ts                 # Bootstrap, UI-Verdrahtung, Labels
        kampa-ui.ts             # Raumliste, Buttontexte, Variantenlabels
```

Die wichtigste Richtung ist:

```text
app  ->  project  ->  core
```

`core` darf niemals auf `project` oder `app` zugreifen. Das Projekt liefert Daten und Theme; die Engine liefert Typen, Validierung, Rendering und Interaktion.

## Was gehört wohin?

| Bereich | `house3d-core` | `projects/kampa` |
|---|---|---|
| Datenmodell | Schema, Validierung, Merge/Patch, Variantenauflösung | Konkrete Räume, Möbelzeilen, Wände, Fenster, Türen, Varianten |
| Maße | Generische Einheiten, `opening()`-Helper, Geometrie-Umrechnung | Konkrete Kampa-Maße in `masse.js` |
| Theme | Theme-Vertrag und Materialhelfer | Farbpalette und Materialwerte |
| Rendering | Generische Builder für Wände, Fenster, Türen, Dach, Treppe, Möbel etc. | Keine Renderlogik außer projektspezifischen Sonderfällen |
| Möbel | Wiederverwendbares Furniture-Kit und Katalog | Auswahl/Konfiguration; ggf. wirklich projektspezifische Builder |
| Szene/Viewer | `createHouseViewer(container, project/plan)` | Container, Startansicht, projektspezifische UI-Optionen |
| Flug | Wiedergabe, Seeking, HUD-Logik | Konkrete Wegpunkte und Namen |
| UI | Optionale generische View-/Control-APIs | DOM, deutsche Texte, Raum-Dropdown, Kampa-spezifische Buttons |
| Grundstück | Generische Site-/Terrain-Bausteine | Konkrete Grundstücksform, Nachbarn, Garten, Zufahrt |

## Vorgeschlagene API-Grenze

Die Engine sollte nicht „die Kampa-Konfiguration laden“, sondern ein Projektobjekt oder einen Plan entgegennehmen.

```ts
// packages/house3d-core/src/index.ts
export interface HouseProject {
  id: string;
  theme: HouseTheme;
  /** Liefert alle Plans, z. B. standard und gable. */
  createPlans(): Record<string, HousePlan>;
  flightRoutes?: Record<string, FlightRoute>;
  ui?: ProjectUiHints;
}

export interface HousePlan {
  factors: FloorFactors;
  variants: VariantDefinitions;
  floors: Record<FloorId, FloorRow[]>;
  furniture: Record<FloorId, FurnitureRow[]>;
  walls: WallCollections;
  windows: Record<FloorId, WindowRow[]>;
  doors: Record<FloorId, DoorRow[]>;
  labels: Record<FloorId, LabelRow[]>;
  interiorViews: Record<string, InteriorView>;
  stairs?: StairConfig;
  roof?: RoofConfig;
  ceiling?: CeilingConfig;
  interiorLights?: InteriorLightConfig;
}

export function validatePlan(plan: HousePlan, options?: ValidationOptions): ValidationResult;
export function createHouseViewer(
  container: HTMLElement,
  project: HouseProject,
  options?: ViewerOptions,
): HouseViewer;
```

Das Projekt exportiert nur noch ein `HouseProject`:

```ts
// projects/kampa/config/kampa-projekt.js
export const kampaProject = {
  id: 'kampa',
  theme: HAUS_THEME,
  createPlans() {
    const standard = createHausKonfiguration();
    return {
      standard,
      gable: createGiebelConfig(standard),
    };
  },
  flightRoutes: HAUS_FLUG.routes,
  ui: KAMPA_UI_HINTS,
};
```

Die App-Schicht kennt die DOM-IDs und Labels; die Core-Engine bekommt entweder generische Control-Definitionen oder einzelne Methoden wie `viewer.setMode('plan')`, `viewer.setVariant('livingRoom', 'l-couch')`, `viewer.startFlight('standard')`.

Wichtig: Die Bibliothek sollte **nicht** `window.HAUS_KONFIGURATION` erwarten. Konfiguration wird als Parameter übergeben und nach der Validierung eingefroren.

## TypeScript: Empfehlung

**Ja — sobald die Modulgrenze steht.** Die aktuelle Kombination aus globalem Scope, impliziten `row`-Feldern, Varianten-IDs und Plan-Patches ist genau der Bereich, in dem TypeScript starke Vorteile bringt.

Gründe:

1. **Konfiguration wird ein Vertrag.** `FurnitureRow` kann als Diskriminierte Union modelliert werden:
   - `type: 'sofa'` verlangt die Sofa-Felder,
   - `type: 'shower'` die Dusch-Felder,
   - `variant` ist typisiert,
   - Koordinaten und Pflichtfelder sind überall gleich benannt.
2. **Weniger Tippfehler in IDs.** `variant.category`, `variant.id`, Floor-IDs und View-Namen werden geprüft.
3. **Plan-Patches sind sicherer.** `createGiebelConfig(basePlan: HousePlan): HousePlan` und Filter-/Map-Operationen werden typisiert.
4. **Renderer-APIs werden klar.** Furniture-Builder erhalten einen typisierten `FurnitureTools`-Kontext statt eines großen impliziten Objekts.
5. **Große Dateien wie `haus-3d-bedienung.js` und `haus-3d/controls/flight.js`** lassen sich beim Aufteilen deutlich zuverlässiger migrieren.

Empfohlener Stack:

- **Vite + ESM** als Bundler/Dev-Server,
- **TypeScript strict** ab der Core- und Config-Schicht,
- **Three.js und JSZip als npm-Dependencies** statt CDN-Globals,
- **Vitest** (oder Node-Testrunner) für Konfigurations- und Geometrie-Tests,
- Runtime-Validierung weiterhin über den vorhandenen Validator, optional mit Zod/Valibot/TypeBox als Schema-Backbone.

Wichtig: TypeScript ersetzt die Runtime-Validierung nicht. Die Kampa-Konfiguration wird weiterhin von Hand bearbeitet; ein Validator muss auch bei fehlerhaften Daten im Browser verständliche Fehler liefern.

### Migrationsreihenfolge für TypeScript

Nicht gleichzeitig „Modulsplit + TypeScript + Three-Upgrade“ versuchen. Sinnvolle Reihenfolge:

1. **Baseline sichern:** kanonischer Config-Snapshot (bereits vorhanden) und ein paar Soll-Ansichten/Geometrie-Checks; alten `app.js`-Stand als Referenz behalten.
2. **Bundler/ESM einführen:** Vite mit `allowJs` starten; klassische Koncatenation durch Importe ersetzen; Three/JSZip als Module einbinden.
3. **Core/Projekt-Ordner anlegen:** zuerst die reinen Konfigurations- und Schema-Module verschieben; sie sind DOM- und THREE-frei und lassen sich leicht testen.
4. **Core schrittweise typisieren:** Schema, Plan-Merge, Varianten, Footprint/Platzierung, dann Furniture-Tools und Renderer. Neue Module direkt in TypeScript, alte JS-Module bei Gelegenheit umbenennen.
5. **Viewer-API extrahieren:** `haus-3d.js` in eine `createHouseViewer()`-Fabrik überführen; globale Variablen durch einen gekapselten Zustand ersetzen.
6. **App/UI zuletzt:** DOM-IDs, Labels und Kampa-spezifische Controls in `projects/kampa/app` belassen.

## Mehrwert und Grenzen

**Sinnvoll, wenn:**

- weitere Häuser, Grundrisse oder Kundenprojekte aus derselben Engine entstehen sollen,
- das Modell weiterhin intensiv umgebaut und getestet wird,
- Konfigurationen später von Nicht-Entwicklern oder aus anderen Quellen gepflegt werden sollen.

**Weniger sinnvoll, wenn:**

- es dauerhaft nur dieses eine Haus gibt und kaum neue Engine-Features geplant sind. Dann genügt eine leichtere Trennung in `config/` und `runtime/` innerhalb des Projekts.

**Nicht übertreiben:**

- Kein sofortiges eigenes npm-Paket veröffentlichen; erst als Workspace-Paket/internal package mit klaren Importregeln.
- Keine Plugin-Architektur für jeden Renderer bauen.
- Keine Kampa-Namen, Raum-IDs oder deutschen UI-Texte in `house3d-core` aufnehmen.
- Keine `THREE`-Instanzen in Konfigurationsdaten speichern; Konfiguration bleibt reine Daten.

## Empfehlung

1. **Modulgrenze ja, direkt als `packages/house3d-core` + `projects/kampa` innerhalb des Repos.**
2. **Zuerst Vite/ESM einführen, dann TypeScript strict auf Schema, Konfiguration und Core-API.**
3. **Viewer als Fabrik/API kapseln und UI/Projektwissen aus dem Core heraushalten.**
4. **Kampa-Konfiguration inklusive Theme, Maßen, Plan-Patch, Flugroute und Grundstück vollständig im Projektordner lassen.**

## Umsetzungsstand

Die interne Modulgrenze ist umgesetzt:

- `packages/house3d-core/src/` enthält Schema/Typen, Validierung, Runtime, Theme-Vertrag, Materialien, Szene, Renderer, Möbel und `createHouseViewer()`.
- `projects/kampa/config/` enthält das Kampa-Theme, Maße, Raumfragmente, Pläne, Flugroute, Außenanlagen und das `HouseProject` (`kampaProject`).
- `projects/kampa/site/` enthält die Kampa-spezifischen Grundstücks-, Nachbar-, Garten- und Eingangsmodule.
- `projects/kampa/app/` enthält `index.html`, Styles, Bootstrap und die Kampa-UI/Controls.
- Die App nutzt `@house3d/core`; der Core importiert nichts aus `projects/` oder `app/`.

Die Engine wird aktuell als interner Workspace-Baustein innerhalb des Repos verwendet, nicht als veröffentlichtes npm-Paket. Die historischen `.js`-Pfade im Zielbild oben beschreiben den ursprünglichen Plan; die Umsetzung ist vollständig in TypeScript erfolgt.
