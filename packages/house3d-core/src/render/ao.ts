import * as THREE from 'three';

type GradientSide = 'top' | 'bottom' | 'left' | 'right';

const createGradientMaterial = (side: GradientSide, maxAlpha: number): THREE.MeshBasicMaterial => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d')!;
  const horizontal = side === 'left' || side === 'right';
  const gradient = horizontal
    ? context.createLinearGradient(
      side === 'left' ? 0 : 64, 0,
      side === 'left' ? 64 : 0, 0
    )
    : context.createLinearGradient(
      0, side === 'top' ? 0 : 64,
      0, side === 'top' ? 64 : 0
    );
  gradient.addColorStop(0, `rgba(18,22,26,${maxAlpha})`);
  gradient.addColorStop(.45, `rgba(18,22,26,${maxAlpha * .42})`);
  gradient.addColorStop(1, 'rgba(18,22,26,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(canvas);
  map.encoding = THREE.sRGBEncoding;
  return new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
};

const facadeAO = {
  top: createGradientMaterial('top', .34),
  bottom: createGradientMaterial('bottom', .3),
};
const groundAO = {
  top: createGradientMaterial('top', .38),
  bottom: createGradientMaterial('bottom', .38),
  left: createGradientMaterial('left', .38),
  right: createGradientMaterial('right', .38),
};

type WallAxis = 'x' | 'z';

function addWallStrip(
  parent: THREE.Object3D,
  axis: WallAxis,
  start: number,
  end: number,
  face: number,
  sign: number,
  bottom: number,
  top: number,
  material: THREE.Material,
): void {
  const length = end - start;
  const height = top - bottom;
  if (length <= .01 || height <= .01) return;
  const offset = .004 * sign;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, height), material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = 2;
  if (axis === 'x') {
    mesh.position.set((start + end) / 2, (bottom + top) / 2, face + offset);
  } else {
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(face + offset, (bottom + top) / 2, (start + end) / 2);
  }
  parent.add(mesh);
}

export function addWallSegmentAO(
  parent: THREE.Object3D,
  options: {
    axis: WallAxis;
    start: number;
    end: number;
    face: number;
    sign: number;
    bottom: number;
    top: number;
    wallHeight: number;
    includeTop?: boolean;
    includeBottom?: boolean;
  },
): void {
  const { axis, start, end, face, sign, bottom, top, wallHeight } = options;
  const strip = Math.min(.55, Math.max(.28, wallHeight * .22));
    if (options.includeBottom !== false && bottom <= .001) {
    addWallStrip(parent, axis, start, end, face, sign, 0, Math.min(strip, top), facadeAO.bottom);
  }
  if (options.includeTop !== false && top >= wallHeight - .001) {
    const topStart = Math.max(bottom, wallHeight - strip);
    addWallStrip(parent, axis, start, end, face, sign, topStart, wallHeight, facadeAO.top);
  }
}

export function addFacadeAO(
  parent: THREE.Object3D,
  options: {
    x0: number;
    x1: number;
    z0: number;
    z1: number;
    height: number;
    baseBottom?: number;
    topStrip?: number;
    baseStrip?: number;
  },
): void {
  const { x0, x1, z0, z1, height } = options;
  const topStrip = Math.min(options.topStrip ?? .55, height * .3);
  const baseStrip = Math.min(options.baseStrip ?? .42, height * .24);
  const baseBottom = options.baseBottom ?? 0;
  const faces: Array<[WallAxis, number, number, number, number]> = [
    ['x', x0, x1, z0, -1],
    ['x', x0, x1, z1, 1],
    ['z', z0, z1, x0, -1],
    ['z', z0, z1, x1, 1],
  ];
  faces.forEach(([axis, start, end, face, sign]) => {
    addWallStrip(parent, axis, start, end, face, sign, height - topStrip, height, facadeAO.top);
    addWallStrip(parent, axis, start, end, face, sign, baseBottom, baseBottom + baseStrip, facadeAO.bottom);
  });
}

export function addGroundContactAO(
  parent: THREE.Object3D,
  options: {
    x0: number;
    x1: number;
    z0: number;
    z1: number;
    margin?: number;
    y?: number;
    yAt?: (x: number, z: number) => number;
  },
): void {
  const { x0, x1, z0, z1 } = options;
  const margin = options.margin ?? .95;
  const y = options.y ?? .012;
  const yAt = options.yAt ?? (() => 0);
  const addQuad = (
    points: Array<[number, number, number, number]>,
    material: THREE.Material,
  ): void => {
    const geometry = new THREE.BufferGeometry();
    const positions = points.flatMap(([px, pz]) => [px, yAt(px, pz) + y, pz]);
    const uvs = points.flatMap(([, , u, v]) => [u, v]);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = 1;
    parent.add(mesh);
  };
  addQuad([
    [x0 - margin, z0 - margin, 0, 1],
    [x1 + margin, z0 - margin, 1, 1],
    [x1 + margin, z0, 1, 0],
    [x0 - margin, z0, 0, 0],
  ], groundAO.bottom);
  addQuad([
    [x0 - margin, z1, 0, 1],
    [x1 + margin, z1, 1, 1],
    [x1 + margin, z1 + margin, 1, 0],
    [x0 - margin, z1 + margin, 0, 0],
  ], groundAO.top);
  addQuad([
    [x0 - margin, z0, 0, 0],
    [x0, z0, 1, 0],
    [x0, z1, 1, 1],
    [x0 - margin, z1, 0, 1],
  ], groundAO.right);
  addQuad([
    [x1, z0, 0, 0],
    [x1 + margin, z0, 1, 0],
    [x1 + margin, z1, 1, 1],
    [x1, z1, 0, 1],
  ], groundAO.left);
}
