import * as THREE from 'three';

export type SurfaceTextureKind =
  | 'roofTiles' | 'wood' | 'planks' | 'concrete' | 'plaster' | 'tiles'
  | 'asphalt' | 'grass' | 'fabric' | 'carpet' | 'wicker' | 'soil'
  | 'bark' | 'foliage' | 'stone' | 'metal' | 'water';

/** Linear multipliers in 0..1, meant to tint the material colour. */
type RGB = [number, number, number];
type Shader = (u: number, v: number) => RGB;

interface SurfaceDefinition {
  seed: number;
  /** Builds the shader; any one-off precomputation happens here. */
  createShader: (seed: number) => Shader;
}

const TEXTURE_SIZE = 512;
const ANISOTROPY = 8;

// ---------------------------------------------------------------------------
// Math and tileable noise. All coordinates wrap, so every texture is seamless.
// ---------------------------------------------------------------------------

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => t * t * (3 - 2 * t);
const smoothstep = (from: number, to: number, value: number): number =>
  smooth(clamp01((value - from) / (to - from)));
const wrap = (value: number, period: number): number => ((value % period) + period) % period;
const tint = (lum: number, [r, g, b]: RGB): RGB => [lum * r, lum * g, lum * b];

/** Integer hash in [0, 1). Unlike sin-based hashes it is identical on every platform. */
const hash = (x: number, y: number, seed: number): number => {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(seed | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Value noise with an integer number of cells across the tile. */
const noise = (u: number, v: number, cellsX: number, cellsY: number, seed: number): number => {
  const x = u * cellsX;
  const y = v * cellsY;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const x0 = wrap(ix, cellsX);
  const x1 = wrap(ix + 1, cellsX);
  const y0 = wrap(iy, cellsY);
  const y1 = wrap(iy + 1, cellsY);
  return lerp(
    lerp(hash(x0, y0, seed), hash(x1, y0, seed), fx),
    lerp(hash(x0, y1, seed), hash(x1, y1, seed), fx),
    smooth(y - iy),
  );
};

const fbm = (u: number, v: number, cellsX: number, cellsY: number, octaves: number, seed: number): number => {
  let value = 0;
  let total = 0;
  let amplitude = 1;
  for (let i = 0; i < octaves; i++) {
    const scale = 1 << i;
    value += noise(u, v, cellsX * scale, cellsY * scale, seed + i * 17) * amplitude;
    total += amplitude;
    amplitude *= .5;
  }
  return value / total;
};

/**
 * Scatters at most one round speck per grid cell. Returns its soft-edged
 * coverage (0..1) and a stable random tone for that speck.
 */
const speckle = (
  u: number,
  v: number,
  cells: number,
  density: number,
  radius: number,
  seed: number,
): { coverage: number; tone: number } => {
  const x = u * cells;
  const y = v * cells;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let coverage = 0;
  let tone = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = wrap(ix + dx, cells);
      const cy = wrap(iy + dy, cells);
      if (hash(cx, cy, seed) > density) continue;
      const px = ix + dx + hash(cx, cy, seed + 1);
      const py = iy + dy + hash(cx, cy, seed + 2);
      const r = radius * (.5 + hash(cx, cy, seed + 3) * .5);
      const c = 1 - smoothstep(r * .6, r, Math.hypot(x - px, y - py));
      if (c > coverage) {
        coverage = c;
        tone = hash(cx, cy, seed + 4);
      }
    }
  }
  return { coverage, tone };
};

// ---------------------------------------------------------------------------
// Surfaces
// ---------------------------------------------------------------------------

/** Staggered tiles: rounded across their width, shaded where the course above overlaps. */
const roofTiles = (seed: number): Shader => {
  const columns = 8;
  const courses = 8;
  return (u, v) => {
    const column = Math.floor(u * columns);
    const s = u * columns - column;
    const along = v * courses + (column % 2) * .5;
    const t = along - Math.floor(along);
    // Wrapping the index keeps a tile that straddles the edge a single tone.
    const tile = wrap(Math.floor(along), courses);

    const profile = .9 + .14 * Math.sin(Math.PI * clamp01(s * .9 + .02));
    const overlapShadow = 1 - .26 * (1 - smoothstep(0, .2, t));
    const lip = .07 * smoothstep(.86, .93, t) * (1 - smoothstep(.96, 1, t));
    const gap = 1 - .34 * (1 - smoothstep(.02, .08, s));
    const joint = 1 - .25 * (1 - smoothstep(.01, .045, t));
    const weathering = (fbm(u, v, 6, 6, 4, seed) - .5) * .16;
    const grain = (noise(u, v, 256, 256, seed + 90) - .5) * .06;

    const base = .89 + (hash(column, tile, seed) - .5) * .11 + weathering * .7 + grain;
    const lum = (base * profile + lip) * overlapShadow * gap * joint;
    return tint(lum, [1.008, 1, .988]);
  };
};

/** Wavy growth lines running along v, with fine fibres and pores. */
const wood = (seed: number): Shader => (u, v) => {
  const warp = (fbm(u, v, 4, 2, 3, seed) - .5) * 2.6;
  const phase = u * 14 + warp;
  const ring = phase - Math.floor(phase);
  const latewood = smoothstep(.45, .85, ring) * (1 - smoothstep(.88, 1, ring));
  const fibres = fbm(u, v, 128, 6, 2, seed + 40) - .5;
  const figure = fbm(u, v, 8, 2, 3, seed + 80) - .5;
  const pore = noise(u, v, 256, 48, seed + 120) > .8 ? -.045 : 0;
  const lum = .935 - latewood * .14 + fibres * .1 + figure * .11 + pore;
  return tint(lum, [1.025, .985, .92]);
};

/** Staggered floorboards with dark seams, long grain and per-board tone. */
const planks = (seed: number): Shader => {
  const columns = 6;
  return (u, v) => {
    const column = Math.floor(u * columns);
    const c = wrap(column, columns);
    const s = u * columns - column;
    const offset = hash(c, 0, seed);
    const lane = v + offset;
    const t = lane - Math.floor(lane);
    const acrossEdge = Math.min(s, 1 - s);
    const alongEdge = Math.min(t, 1 - t);
    const seam = smoothstep(0, .035, acrossEdge) * smoothstep(0, .012, alongEdge);
    const endShadow = .04 * (1 - smoothstep(0, .05, t));
    const warp = (fbm(s, v, 2, 3, 3, seed + c * 29) - .5) * 1.3;
    const phase = s * 5 + warp;
    const ring = phase - Math.floor(phase);
    const latewood = smoothstep(.5, .86, ring) * (1 - smoothstep(.9, 1, ring));
    const fibres = fbm(s, v, 24, 8, 2, seed + 40 + c * 17) - .5;
    const figure = fbm(u, v, 8, 2, 3, seed + 80) - .5;
    const tone = (hash(c, 0, seed + 5) - .5) * .07;
    const base = .955 + tone - latewood * .1 + fibres * .09 + figure * .08 - endShadow;
    const lum = base * (1 - .3 * (1 - seam));
    return tint(lum, [1.02, .985, .925]);
  };
};

/** Cloudy mottling, fine sand grain and small air pits. */
const concrete = (seed: number): Shader => (u, v) => {
  const mottled = fbm(u, v, 5, 5, 5, seed) - .5;
  const grain = noise(u, v, 256, 256, seed + 40) - .5;
  const pits = speckle(u, v, 48, .14, .2, seed + 80).coverage;
  const lum = .922 + mottled * .15 + grain * .07 - pits * .2;
  return tint(lum, [1.01, 1, .975]);
};

/** Very quiet trowel variation so walls stay clean at a distance. */
const plaster = (seed: number): Shader => (u, v) => {
  const mottled = fbm(u, v, 4, 4, 3, seed) - .5;
  const trowel = fbm(u, v, 10, 14, 3, seed + 40) - .5;
  const stipple = fbm(u, v, 128, 128, 2, seed + 80) - .5;
  const lum = .955 + mottled * .045 + trowel * .03 + stipple * .045;
  return tint(lum, [1.012, 1, .972]);
};

/** Glazed ceramic tiles in a regular grid with recessed grout lines. */
const tiles = (seed: number): Shader => {
  const columns = 4;
  const rows = 4;
  return (u, v) => {
    const column = Math.floor(u * columns);
    const row = Math.floor(v * rows);
    const s = u * columns - column;
    const t = v * rows - row;
    const edge = Math.min(Math.min(s, 1 - s), Math.min(t, 1 - t)) * 2;
    const inTile = smoothstep(.035, .09, edge);
    const bevel = smoothstep(.07, .28, edge);
    const tone = (hash(wrap(column, columns), wrap(row, rows), seed) - .5) * .07;
    const glaze = (fbm(u, v, 10, 10, 3, seed + 30) - .5) * .06;
    const grain = (noise(u, v, 256, 256, seed + 60) - .5) * .025;
    const sheen = (bevel - .5) * .035;
    const grout = .72 + (noise(u, v, 128, 128, seed + 90) - .5) * .08;
    const lum = lerp(grout, .94 + tone + glaze + grain + sheen, inTile);
    return tint(lum, [1.004, 1, .995]);
  };
};

/** Fine woven cloth with slubs and soft folds. */
const fabric = (seed: number): Shader => (u, v) => {
  const warp = Math.sin(u * Math.PI * 2 * 64);
  const weft = Math.sin(v * Math.PI * 2 * 64);
  const weave = warp * weft;
  const slub = fbm(u, v, 28, 28, 3, seed) - .5;
  const fold = fbm(u, v, 3, 3, 3, seed + 30) - .5;
  const lum = .915 + weave * .045 + slub * .1 + fold * .08;
  return tint(lum, [1.01, 1, .965]);
};

/** Short cut-pile carpet with loop grain and soft traffic wear. */
const carpet = (seed: number): Shader => (u, v) => {
  const pile = noise(u, v, 256, 256, seed) - .5;
  const loops = (Math.sin(u * Math.PI * 2 * 48) * Math.sin(v * Math.PI * 2 * 48)) * .5;
  const wear = fbm(u, v, 4, 4, 4, seed + 40) - .5;
  const tufts = fbm(u, v, 32, 32, 2, seed + 70) - .5;
  const lum = .91 + pile * .08 + loops * .035 + wear * .07 + tufts * .05;
  return tint(lum, [1.01, 1, .98]);
};

/** Alternating over-under strands of a woven basket. */
const wicker = (seed: number): Shader => (u, v) => {
  const bands = 12;
  const row = Math.floor(v * bands);
  const column = Math.floor(u * bands);
  const fx = u * bands - column;
  const fy = v * bands - row;
  const over = ((row + column) & 1) === 0;
  const across = over ? fy : fx;
  const along = over ? fx : fy;
  const bulge = Math.sqrt(Math.max(0, Math.sin(Math.PI * across)));
  const endFade = smoothstep(0, .16, along) * smoothstep(0, .16, 1 - along);
  const variation = (hash(column, row, seed) - .5) * .1;
  const fibre = noise(u, v, 128, 24, seed + 40) - .5;
  const lum = .5 + bulge * endFade * .42 + variation + fibre * .06;
  return tint(lum, [1.02, .99, .94]);
};

/** Dark crumbly earth with small stones. */
const soil = (seed: number): Shader => (u, v) => {
  const clumps = fbm(u, v, 8, 8, 4, seed) - .5;
  const grain = noise(u, v, 256, 256, seed + 40) - .5;
  const stones = speckle(u, v, 64, .22, .5, seed + 80);
  const lum = .78 + clumps * .24 + grain * .14 + stones.coverage * (stones.tone - .45) * .32;
  return tint(lum, [1, .985, .95]);
};

/** Deep vertical fissures and mossy ridges. */
const bark = (seed: number): Shader => (u, v) => {
  const folds = fbm(u, v, 14, 3, 3, seed) - .5;
  const ridge = 1 - Math.min(1, Math.abs(folds) * 4);
  const fissure = smoothstep(.25, .75, ridge);
  const grain = fbm(u, v, 64, 10, 2, seed + 40) - .5;
  const moss = fbm(u, v, 4, 4, 3, seed + 60) > .58 ? .05 : 0;
  const lum = .72 + fissure * .24 + grain * .12 + moss;
  return tint(lum, [1.02, .97, .9]);
};

/** Dense overlapping leaf clusters for shrubs, hedges and crowns. */
const foliage = (seed: number): Shader => (u, v) => {
  const clumps = fbm(u, v, 6, 6, 3, seed) - .5;
  const leaves = speckle(u, v, 48, .9, .9, seed + 20);
  const fine = speckle(u, v, 96, .8, .8, seed + 40);
  const lum = .82 + clumps * .22 +
    leaves.coverage * (leaves.tone - .5) * .26 +
    fine.coverage * (fine.tone - .5) * .14;
  return tint(lum, [.96 + clumps * .08, 1.02, .9]);
};

/** Dark binder with two sizes of embedded stones. */
const asphalt = (seed: number): Shader => (u, v) => {
  const patches = fbm(u, v, 5, 5, 3, seed) - .5;
  const grain = noise(u, v, 256, 256, seed + 40) - .5;
  const coarse = speckle(u, v, 56, .55, .5, seed + 80);
  const fine = speckle(u, v, 128, .45, .5, seed + 120);
  const lum =
    .805 +
    patches * .12 +
    grain * .11 +
    coarse.coverage * (coarse.tone - .4) * .25 +
    fine.coverage * (fine.tone - .45) * .2;
  return tint(lum, [1, 1, 1.015]);
};

/** Draws dense, bending, wrapping blades over patchy ground. */
const grass = (seed: number): Shader => {
  const size = TEXTURE_SIZE;
  const blades = new Float32Array(size * size);
  const count = 5200;

  for (let i = 0; i < count; i++) {
    const x = hash(i, 0, seed) * size;
    const y = hash(i, 1, seed) * size;
    const length = 7 + hash(i, 2, seed) * 17;
    const lean = (hash(i, 3, seed) - .5) * 1.4;
    const bend = (hash(i, 5, seed) - .5) * .22;
    const tone = .04 + hash(i, 4, seed) * .32;
    const wide = hash(i, 6, seed) > .72;
    for (let step = 0; step < length; step++) {
      const progress = step / Math.max(1, length - 1);
      const px = wrap(Math.round(x + (lean + bend * step) * step), size);
      const py = wrap(Math.round(y - step), size);
      // Roots stay darker, tips catch more light.
      const value = tone * (.3 + .7 * progress * progress);
      const index = py * size + px;
      blades[index] += value;
      if (wide && progress < .72) {
        blades[py * size + wrap(px + 1, size)] += value * .7;
      }
      if (progress > .82) {
        blades[index] += .035;
      }
    }
  }

  return (u, v) => {
    const patches = fbm(u, v, 4, 4, 4, seed + 10) - .5;
    const clumps = fbm(u, v, 16, 16, 3, seed + 30) - .5;
    const tufts = fbm(u, v, 64, 64, 2, seed + 50) - .5;
    const grain = noise(u, v, 256, 256, seed + 70) - .5;
    const blade = Math.min(.32, blades[Math.floor(v * size) * size + Math.floor(u * size)]);
    const lum = .805 + patches * .11 + clumps * .09 + tufts * .07 + grain * .04 + blade;
    // Some patches lean yellow, others deeper green.
    return tint(lum, [.95 + patches * .08, 1.04, .89 - patches * .05]);
  };
};

/** Cleft natural stone with mineral clouds, thin veins and small pits. */
const stone = (seed: number): Shader => (u, v) => {
  const clouds = fbm(u, v, 4, 4, 5, seed) - .5;
  const strata = fbm(u, v, 3, 9, 4, seed + 30) - .5;
  const veinField = Math.abs(fbm(u, v, 4, 4, 3, seed + 60) - .5);
  const veins = (1 - smoothstep(.008, .04, veinField)) * .09;
  const grain = noise(u, v, 256, 256, seed + 90) - .5;
  const pits = speckle(u, v, 56, .2, .24, seed + 120).coverage;
  const flecks = speckle(u, v, 96, .16, .3, seed + 150);
  const lum = .855 + clouds * .23 + strata * .1 + veins + grain * .07
    - pits * .2 + flecks.coverage * (flecks.tone - .5) * .14;
  return tint(lum, [1.015, 1, .972]);
};

/** Fine brushed-metal streaks with soft rolling marks. */
const metal = (seed: number): Shader => (u, v) => {
  const streaks = fbm(u, v, 2, 128, 3, seed) - .5;
  const fine = noise(u, v, 4, 256, seed + 30) - .5;
  const rolls = fbm(u, v, 3, 6, 3, seed + 60) - .5;
  const scratch = fbm(u, v, 12, 2, 2, seed + 90) - .5;
  const lum = .93 + streaks * .14 + fine * .06 + rolls * .05 + scratch * .035;
  return tint(lum, [.995, 1, 1.012]);
};

/** Soft overlapping ripples for standing water. */
const water = (seed: number): Shader => (u, v) => {
  const warpU = (fbm(u, v, 4, 4, 3, seed) - .5) * 2.4;
  const warpV = (fbm(u, v, 4, 4, 3, seed + 30) - .5) * 2.4;
  const rippleU = Math.sin((u * 4 + warpU) * Math.PI * 2);
  const rippleV = Math.sin((v * 4 + warpV) * Math.PI * 2);
  const sparkle = Math.sin((u * 8 + v * 6 + warpU) * Math.PI * 2) * .5;
  const clouds = fbm(u, v, 5, 5, 3, seed + 60) - .5;
  const lum = .93 + (rippleU + rippleV) * .028 + sparkle * .018 + clouds * .05;
  return tint(lum, [.975, 1.01, 1.025]);
};

const SURFACES: Record<SurfaceTextureKind, SurfaceDefinition> = {
  roofTiles: { seed: 7, createShader: roofTiles },
  grass: { seed: 12, createShader: grass },
  asphalt: { seed: 17, createShader: asphalt },
  concrete: { seed: 23, createShader: concrete },
  plaster: { seed: 37, createShader: plaster },
  wood: { seed: 47, createShader: wood },
  planks: { seed: 79, createShader: planks },
  fabric: { seed: 53, createShader: fabric },
  carpet: { seed: 103, createShader: carpet },
  wicker: { seed: 59, createShader: wicker },
  soil: { seed: 61, createShader: soil },
  bark: { seed: 67, createShader: bark },
  foliage: { seed: 71, createShader: foliage },
  tiles: { seed: 83, createShader: tiles },
  stone: { seed: 89, createShader: stone },
  metal: { seed: 97, createShader: metal },
  water: { seed: 101, createShader: water },
};

// ---------------------------------------------------------------------------
// Texture creation
// ---------------------------------------------------------------------------

const textureCache = new Map<SurfaceTextureKind, THREE.CanvasTexture>();

function paintCanvas(shader: Shader): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('surfaceTexture: 2D canvas context is unavailable');

  const image = context.createImageData(TEXTURE_SIZE, TEXTURE_SIZE);
  let offset = 0;
  for (let y = 0; y < TEXTURE_SIZE; y++) {
    for (let x = 0; x < TEXTURE_SIZE; x++) {
      const [r, g, b] = shader((x + .5) / TEXTURE_SIZE, (y + .5) / TEXTURE_SIZE);
      // ImageData is a Uint8ClampedArray, so it rounds and clamps for us.
      image.data[offset++] = r * 255;
      image.data[offset++] = g * 255;
      image.data[offset++] = b * 255;
      image.data[offset++] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

/** Returns a shared, cached texture. Clone it before changing repeat, offset or rotation. */
export function surfaceTexture(kind: SurfaceTextureKind): THREE.CanvasTexture {
  const cached = textureCache.get(kind);
  if (cached) return cached;

  const { seed, createShader } = SURFACES[kind];
  const texture = new THREE.CanvasTexture(paintCanvas(createShader(seed)));
  texture.name = `surface:${kind}:${seed}`;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = ANISOTROPY;
  textureCache.set(kind, texture);
  return texture;
}