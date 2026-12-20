const bungalowDrivewayY = z => plot.slope * z + .02;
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
  bungalowDrivewayPositions.push(
    outerX, bungalowDrivewayY(outerZ), outerZ,
    innerX, bungalowDrivewayY(innerZ), innerZ
  );
  if (i < bungalowDrivewaySegments) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 3;
    const d = a + 2;
    bungalowDrivewayIndices.push(a, b, c, a, c, d);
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

addPlotQuad([
  [plot.walkwayWidth, bungalowDrivewayY(bungalowStartZ), bungalowStartZ],
  [0, bungalowDrivewayY(bungalowStartZ), bungalowStartZ],
  [0, bungalowDrivewayY(bungalowEndZ), bungalowEndZ],
  [plot.walkwayWidth, bungalowDrivewayY(bungalowEndZ), bungalowEndZ],
], walkwayMaterial);
