// Dimension lines and measurement sprites.
const dimMaterial = new THREE.LineBasicMaterial({ color: 0xd9480f, depthTest: false });

function dimLine(group, factor, x0, y0, x1, y1, z) {
  const p = (x, y) => new THREE.Vector3(x - factor.ox, z, y - factor.oy);
  const a = p(x0, y0), b = p(x1, y1), dir = b.clone().sub(a).normalize();
  const n = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(.1);
  const line = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(
    [a, b, a.clone().add(n), a.clone().sub(n), b.clone().add(n), b.clone().sub(n)]), dimMaterial);
  line.renderOrder = 8; line.userData.dim = true; group.add(line);
  const s = textSprite(fmt(a.distanceTo(b)) + ' m', '', 256, 64, .85, '#b3360b');
  s.position.copy(a.clone().add(b).multiplyScalar(.5)); s.position.y += .08; s.userData.dim = true; group.add(s);
}
function renderDimensions(group, factor, labels, o) {
  labels.filter(l => l.rect).forEach(({ rect: [x0, y0, x1, y1] }) => {
    dimLine(group, factor, x0, y0 + 0.09, x1, y0 + 0.09, .03);
    dimLine(group, factor, x0 + 0.09, y0, x0 + 0.09, y1, .03);
  });
  dimLine(group, factor, o[0], o[1] - 0.27, o[2], o[1] - 0.27, 0);
  dimLine(group, factor, o[0] - 0.27, o[1], o[0] - 0.27, o[3], 0);
}
