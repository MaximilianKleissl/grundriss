import globals from 'globals';
import js from '@eslint/js';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

// The app scripts are classic scripts sharing one global scope (bundled into
// app.js by build.mjs). Collect every top-level declaration so ESLint knows
// each name is defined in a sibling file.
const sourceFiles = [
  'theme.js',
  'haus-konfiguration.js',
  'haus-3d.js',
  'haus-3d-modell.js',
  'haus-3d-bedienung.js',
  'konfiguration/*.js',
  'haus-3d/**/*.js',
];

function* expand(pattern) {
  if (!pattern.includes('/')) { yield pattern; return; }
  // Only simple `dir/**/*.js` / `dir/*.js` patterns are used.
  const dir = pattern.split('/')[0];
  const deep = pattern.includes('**');
  const walk = function* (d) {
    for (const entry of readdirSync(join(root, d))) {
      if (entry === 'node_modules') continue;
      const rel = `${d}/${entry}`;
      const abs = join(root, rel);
      if (statSync(abs).isDirectory()) { if (deep) yield* walk(rel); }
      else if (entry.endsWith('.js') || entry.endsWith('.mjs')) yield rel;
    }
  };
  yield* walk(dir);
}

const appGlobals = {};
for (const pattern of sourceFiles) {
  for (const file of expand(pattern)) {
    const src = readFileSync(join(root, file), 'utf8');
    for (const m of src.matchAll(/^(const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)) {
      appGlobals[m[2]] = m[1] === 'const' ? 'readonly' : 'writable';
    }
    for (const m of src.matchAll(/^const\s*\[([^\]]+)\]/gm)) {
      for (const name of m[1].matchAll(/[A-Za-z_$][\w$]*/g)) appGlobals[name[0]] = 'readonly';
    }
    for (const m of src.matchAll(/^const\s*\{([^}]+)\}/gm)) {
      // Object destructuring: the bound name is the last identifier of each
      // entry (`a`, `a: b`, `a = 1`, `...rest`).
      for (const entry of m[1].split(',')) {
        const name = entry.trim().match(/([A-Za-z_$][\w$]*)\s*(?::\s*([A-Za-z_$][\w$]*)\s*)?(?==|$)/);
        const bound = name?.[2] ?? name?.[1];
        if (bound) appGlobals[bound] = 'readonly';
      }
    }
    for (const m of src.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=/g)) {
      appGlobals[m[1]] = 'writable';
    }
  }
}

export default [
  {
    ignores: ['node_modules/**'],
  },
  {
    files: sourceFiles,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: { ...globals.browser, THREE: 'readonly', JSZip: 'readonly', ...appGlobals },
    },
    rules: {
      ...js.configs.recommended.rules,
      // Per-file these two rules are false positives: every top-level name is
      // a shared global, and usage in sibling files is invisible. They are
      // enforced on the concatenated app.js instead, where the scope is real.
      'no-redeclare': 'off',
      'no-unused-vars': 'off',
    },
  },
  {
    // app.js is the real single scope — check redeclares and dead vars here.
    files: ['app.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: { ...globals.browser, THREE: 'readonly', JSZip: 'readonly' },
    },
    rules: {
      ...js.configs.recommended.rules,
    },
  },
  {
    files: ['eslint.config.js', '*.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: globals.node,
    },
  },
];
