const bungalowDrivewayY = (x, z) => terrainAt(x, z) + .03;
const bungalowDrivewayHalfWidth = plot.walkwayWidth / 2;
const bungalowDrivewayStartX = plotWidthAt(plot.length) / 2 - bungalowDrivewayHalfWidth;
const bungalowDrivewayEndX = bungalowDrivewayHalfWidth;
const bungalowDrivewayCurveStartZ = plot.length;
const bungalowDrivewayCurveEndZ = bungalowStartZ;
const bungalowDrivewayHandleLength = 6;
const bungalowDrivewayControlPoints = [
  [bungalowDrivewayStartX, bungalowDrivewayCurveStartZ],
  [bungalowDrivewayStartX, bungalowDrivewayCurveStartZ + bungalowDrivewayHandleLength],
  [bungalowDrivewayEndX, bungalowDrivewayCurveEndZ - bungalowDrivewayHandleLength],
  [bungalowDrivewayEndX, bungalowDrivewayCurveEndZ],
];
const bungalowDrivewayPositions = [];
const bungalowDrivewayIndices = [];
const bungalowDrivewaySegments = 32;
const bungalowDrivewayWidthSegments = 8;
const bungalowDrivewayStride = bungalowDrivewayWidthSegments + 1;
for (let i = 0; i <= bungalowDrivewaySegments; i++) {
  const t = i / bungalowDrivewaySegments;
  const u = 1 - t;
  const [p0, p1, p2, p3] = bungalowDrivewayControlPoints;
  const x = u ** 3 * p0[0] + 3 * u ** 2 * t * p1[0] + 3 * u * t ** 2 * p2[0] + t ** 3 * p3[0];
  const z = u ** 3 * p0[1] + 3 * u ** 2 * t * p1[1] + 3 * u * t ** 2 * p2[1] + t ** 3 * p3[1];
  const dx = 3 * u ** 2 * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t ** 2 * (p3[0] - p2[0]);
  const dz = 3 * u ** 2 * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t ** 2 * (p3[1] - p2[1]);
  const tangentLength = Math.hypot(dx, dz);
  const nx = dz / tangentLength;
  const nz = -dx / tangentLength;
  const outerX = x + nx * bungalowDrivewayHalfWidth;
  const outerZ = z + nz * bungalowDrivewayHalfWidth;
  const innerX = x - nx * bungalowDrivewayHalfWidth;
  const innerZ = z - nz * bungalowDrivewayHalfWidth;
  for (let j = 0; j <= bungalowDrivewayWidthSegments; j++) {
    const across = j / bungalowDrivewayWidthSegments;
    const px = outerX + (innerX - outerX) * across;
    const pz = outerZ + (innerZ - outerZ) * across;
    bungalowDrivewayPositions.push(px, bungalowDrivewayY(px, pz), pz);
  }
  if (i < bungalowDrivewaySegments) {
    for (let j = 0; j < bungalowDrivewayWidthSegments; j++) {
      const a = i * bungalowDrivewayStride + j;
      const b = a + 1;
      const c = b + bungalowDrivewayStride;
      const d = a + bungalowDrivewayStride;
      bungalowDrivewayIndices.push(a, b, c, a, c, d);
    }
  }
}
const bungalowDrivewayGeometry = new THREE.BufferGeometry();
bungalowDrivewayGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(bungalowDrivewayPositions, 3)
);
bungalowDrivewayGeometry.setIndex(bungalowDrivewayIndices);
bungalowDrivewayGeometry.computeVertexNormals();
const bungalowDrivewayConnection = new THREE.Mesh(bungalowDrivewayGeometry, walkwayMaterial);
bungalowDrivewayConnection.name = 'bungalowDrivewayConnection';
bungalowDrivewayConnection.receiveShadow = true;
plotGroup.add(bungalowDrivewayConnection);

const bungalowDrivewayStraightStartZ = bungalowStartZ;
const bungalowDrivewayStraightEndZ = bungalowEndZ;
const bungalowDrivewayStraightRows = 16;
const bungalowDrivewayStraightPositions = [];
const bungalowDrivewayStraightIndices = [];
for (let i = 0; i <= bungalowDrivewayStraightRows; i++) {
  const z = bungalowDrivewayStraightStartZ +
    (bungalowDrivewayStraightEndZ - bungalowDrivewayStraightStartZ) * i / bungalowDrivewayStraightRows;
  for (let j = 0; j <= bungalowDrivewayWidthSegments; j++) {
    const x = plot.walkwayWidth * j / bungalowDrivewayWidthSegments;
    bungalowDrivewayStraightPositions.push(x, bungalowDrivewayY(x, z), z);
  }
  if (i < bungalowDrivewayStraightRows) {
    for (let j = 0; j < bungalowDrivewayWidthSegments; j++) {
      const a = i * bungalowDrivewayStride + j;
      const b = a + 1;
      const c = b + bungalowDrivewayStride;
      const d = a + bungalowDrivewayStride;
      bungalowDrivewayStraightIndices.push(a, b, c, a, c, d);
    }
  }
}
const bungalowDrivewayStraightGeometry = new THREE.BufferGeometry();
bungalowDrivewayStraightGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(bungalowDrivewayStraightPositions, 3)
);
bungalowDrivewayStraightGeometry.setIndex(bungalowDrivewayStraightIndices);
bungalowDrivewayStraightGeometry.computeVertexNormals();
const bungalowDriveway = new THREE.Mesh(bungalowDrivewayStraightGeometry, walkwayMaterial);
bungalowDriveway.name = 'bungalowDriveway';
bungalowDriveway.receiveShadow = true;
plotGroup.add(bungalowDriveway);
