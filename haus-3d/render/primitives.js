// Shared render primitives: plan-space boxes, text sprites, labels, outlines.
function box(group, factor, x0, y0, x1, y1, bottom, top, meshMaterial) {
  const width = x1 - x0;
  const depth = y1 - y0;
  const height = top - bottom;
  if (height < .001) return;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), meshMaterial);
  mesh.position.set(
    x0 - factor.ox + width / 2,
    bottom + height / 2,
    y0 - factor.oy + depth / 2
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

const fmt = v => v.toFixed(2).replace('.', ',');

function textSprite(text, sub, w, h, scale, color = '#1d2328') {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d'); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8;
  const lines = sub ? [[text, 'bold 52px system-ui,sans-serif', h * .42], [sub, '36px system-ui,sans-serif', h * .8]] : [[text, 'bold 56px system-ui,sans-serif', h * .66]];
  lines.forEach(([t, f, y]) => { c.font = f; c.strokeStyle = 'rgba(255,255,255,.92)'; c.strokeText(t, w / 2, y); c.fillStyle = color; c.fillText(t, w / 2, y); });
  const map = new THREE.CanvasTexture(canvas); map.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true }));
  s.scale.set(scale, scale * h / w, 1); s.renderOrder = 9; return s;
}
function makeLabel(text, factor, x, y, sub) {
  const s = textSprite(text, sub, 512, 160, 2.6);
  s.position.set(x - factor.ox, 1.4, y - factor.oy); s.userData.label = true; return s;
}

const outlines = {
  ground: [groundOuterLeftX, groundOuterTopY, 8.7189, 10.9224],
  upper: [upperOuterLeftX, upperOuterTopY, 9.6284, 11.281],
};
