
const foundationMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(HAUS_THEME.neutrals.stone).convertSRGBToLinear(),
  roughness: .9,
  side: THREE.DoubleSide
});
const foundationBottomAtLocalZ0 = plot.slope * houseRoot.position.z - houseBaseY - .02;
const foundationBottomAtLocalZEnd = plot.slope * (
  houseRoot.position.z + Math.cos(houseRoot.rotation.y) * plot.houseLength
) - houseBaseY - .02;
const foundationVertices = [
  [0, -.1, 0],
  [plot.houseWidth, -.1, 0],
  [plot.houseWidth, -.1, plot.houseLength],
  [0, -.1, plot.houseLength],
  [0, foundationBottomAtLocalZ0, 0],
  [plot.houseWidth, foundationBottomAtLocalZ0, 0],
  [plot.houseWidth, foundationBottomAtLocalZEnd, plot.houseLength],
  [0, foundationBottomAtLocalZEnd, plot.houseLength]
];
const foundationGeometry = new THREE.BufferGeometry();
foundationGeometry.setAttribute('position', new THREE.Float32BufferAttribute(foundationVertices.flat(), 3));
foundationGeometry.setIndex([
  0, 1, 2, 0, 2, 3,
  4, 6, 5, 4, 7, 6,
  0, 4, 5, 0, 5, 1,
  1, 5, 6, 1, 6, 2,
  2, 6, 7, 2, 7, 3,
  3, 7, 4, 3, 4, 0
]);
foundationGeometry.computeVertexNormals();
const foundation = new THREE.Mesh(foundationGeometry, foundationMaterial);
foundation.name = 'foundation';
foundation.receiveShadow = true;
foundation.castShadow = true;
houseRoot.add(foundation);

function housePlanPoint(x, y) {
  const point = new THREE.Vector3(
    (x - F.ground.ox) / F.ground.s,
    0,
    (y - F.ground.oy) / F.ground.s
  ).applyAxisAngle(new THREE.Vector3(0, 1, 0), houseYaw);
  point.x += houseRoot.position.x;
  point.z += houseRoot.position.z;
  return point;
}

function addSiteBox(parent, width, height, depth, meshMaterial, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    meshMaterial
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const neighborPropertiesGroup = new THREE.Group();
neighborPropertiesGroup.name = 'neighborProperties';
siteGroup.add(neighborPropertiesGroup);
const neighborWindowFrameMaterial = material(HAUS_THEME.neutrals.white, .4, .08);
const neighborDoorMaterial = material(HAUS_THEME.oak.dark, .76);

function addNeighborWindow(
  parent,
  x,
  y,
  z,
  width,
  height,
  side = 0,
  wallSpanX = neighborConfig.houseWidth
) {
  if (side === 0) {
    addSiteBox(
      parent,
      width + .12,
      height + .12,
      .07,
      neighborWindowFrameMaterial,
      x,
      y,
      z
    );
    addSiteBox(
      parent,
      width,
      height,
      .035,
      windowGlassMaterial,
      x,
      y,
      z - .055
    );
    addSiteBox(
      parent,
      .035,
      height,
      .04,
      neighborWindowFrameMaterial,
      x,
      y,
      z - .08
    );
  } else {
    const innerWallX = -side * wallSpanX / 2;
    const frameX = innerWallX - side * .04;
    addSiteBox(
      parent,
      .07,
      height + .12,
      width + .12,
      neighborWindowFrameMaterial,
      frameX,
      y,
      z
    );
    addSiteBox(
      parent,
      .035,
      height,
      width,
      windowGlassMaterial,
      frameX - side * .035,
      y,
      z
    );
    addSiteBox(
      parent,
      .04,
      height,
      .035,
      neighborWindowFrameMaterial,
      frameX - side * .06,
      y,
      z
    );
  }
}
