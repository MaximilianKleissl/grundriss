function box(group, factor, x0, y0, x1, y1, bottom, top, meshMaterial) {
  const width = (x1 - x0) / factor.s;
  const depth = (y1 - y0) / factor.s;
  const height = top - bottom;
  if (height < .001) return;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), meshMaterial);
  mesh.position.set(
    (x0 - factor.ox) / factor.s + width / 2,
    bottom + height / 2,
    (y0 - factor.oy) / factor.s + depth / 2
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

let knee = 2.2;
let roofTan = Math.tan(Math.PI / 7.2);
const upperRoofHeight = x =>
  knee + Math.min(x, config.roof.width - x) * roofTan;

function exteriorWallSurfaces(spec) {
  const bounds = spec.upper ? outlines.upper : outlines.ground;
  const horizontal = spec.width > spec.depth;
  const exteriorFace = horizontal
    ? (spec.y + spec.depth / 2 < (bounds[1] + bounds[3]) / 2 ? 5 : 4)
    : (spec.x + spec.width / 2 < (bounds[0] + bounds[2]) / 2 ? 1 : 0);
  const surfaces = Array(6).fill(wallMaterial);
  surfaces[exteriorFace] = outerWallMaterial;
  surfaces[2] = outerWallMaterial;
  surfaces[3] = outerWallMaterial;
  if (horizontal) {
    surfaces[0] = outerWallMaterial;
    surfaces[1] = outerWallMaterial;
  } else {
    surfaces[4] = outerWallMaterial;
    surfaces[5] = outerWallMaterial;
  }
  return surfaces;
}

function renderWall(group, factor, spec) {
  const { x, y, width, depth } = spec;
  const horizontal = width > depth;
  const start = horizontal ? x : y;
  const end = start + (horizontal ? width : depth);
  const openings = spec.openings || [];
  const surfaces = spec.outer ? exteriorWallSurfaces(spec) : wallMaterial;
  let points = [start, end];
  openings.forEach(opening => points.push(opening.start, opening.start + opening.width));
  if (spec.upper) {
    for (let position = start + 30; position < end; position += 30) points.push(position);
  }
  points = [...new Set(points)].sort((a, b) => a - b);

  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    const center = (from + to) / 2;
    const opening = openings.find(item => center > item.start && center < item.start + item.width);
    let height = spec.height || 2.5;
    if (spec.upper) {
      const xm = horizontal
        ? (center - factor.ox) / factor.s
        : (x + width / 2 - factor.ox) / factor.s;
      height = spec.outer ? upperRoofHeight(xm) : Math.min(2.5, upperRoofHeight(xm));
    }
    const segment = (bottom, top) => horizontal
      ? box(group, factor, from, y, to, y + depth, bottom, top, surfaces)
      : box(group, factor, x, from, x + width, to, bottom, top, surfaces);
    if (opening) {
      segment(0, Math.min(opening.bottom, height));
      if (height > opening.top) segment(opening.top, height);
    } else {
      segment(0, height);
    }
  }
}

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
  s.position.set((x - factor.ox) / factor.s, 1.4, (y - factor.oy) / factor.s); s.userData.label = true; return s;
}

const axisOrigin = new THREE.Vector3(-plot.widthAtStreet / 2 - 1.2, .08, 0);
const coordinateAxes = new THREE.AxesHelper(2.5);
coordinateAxes.position.copy(axisOrigin);
siteAxesGroup.add(coordinateAxes);
[
  ['X+', new THREE.Vector3(2.9, .15, 0), '#d44b3f'],
  ['Y+', new THREE.Vector3(0, 2.9, 0), '#32834c'],
  ['Z+', new THREE.Vector3(0, .15, 2.9), '#3278b7']
].forEach(([text, offset, color]) => {
  const label = textSprite(text, null, 512, 160, 1.5, color);
  label.position.copy(axisOrigin).add(offset);
  siteAxesGroup.add(label);
});

const gradeStart = new THREE.Vector3(-plot.widthAtStreet / 2 - .45, .06, 0);
const gradeEnd = new THREE.Vector3(
  -plot.widthAtRear / 2 - .45,
  plot.slope * plot.length + .06,
  plot.length
);
const gradeVector = gradeEnd.clone().sub(gradeStart);
siteAxesGroup.add(new THREE.ArrowHelper(
  gradeVector.clone().normalize(),
  gradeStart,
  gradeVector.length(),
  0xe65c48,
  .7,
  .32
));
const gradeLabel = textSprite('Z+ bergauf · 7% · +2,04 m', null, 512, 160, 2.2, '#a5362b');
gradeLabel.position.copy(gradeStart).addScaledVector(gradeVector, .5);
gradeLabel.position.y += .5;
gradeLabel.position.x -= 1.1;
siteAxesGroup.add(gradeLabel);

const dimMaterial = new THREE.LineBasicMaterial({ color: 0xd9480f, depthTest: false });
const doorSymbolMaterial = new THREE.MeshBasicMaterial({
  color: 0x1f2429,
  depthTest: false,
  depthWrite: false
});
const windowPlanMaterial = new THREE.MeshBasicMaterial({
  color: 0x121517,
  depthTest: false,
  depthWrite: false
});
const fixedWindowPlanMaterial = new THREE.MeshBasicMaterial({
  color: 0x1f5f8b,
  depthTest: false,
  depthWrite: false
});
const wardrobeLedMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(HAUS_THEME.scene.led).convertSRGBToLinear()
});
const outlines = { ground: [28, 112, 1135, 1422], upper: [143, 154, 1219, 1428] };
const fmt = v => v.toFixed(2).replace('.', ',');
function dimLine(group, factor, x0, y0, x1, y1, z) {
  const p = (x, y) => new THREE.Vector3((x - factor.ox) / factor.s, z, (y - factor.oy) / factor.s);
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
    dimLine(group, factor, x0, y0 + 12, x1, y0 + 12, .03);
    dimLine(group, factor, x0 + 12, y0, x0 + 12, y1, .03);
  });
  dimLine(group, factor, o[0], o[1] - 35, o[2], o[1] - 35, 0);
  dimLine(group, factor, o[0] - 35, o[1], o[0] - 35, o[3], 0);
}

function renderGarageDimensions() {
  const { width, depth, height } = config.siteFeatures.garage;
  const dimensions = new THREE.Group();
  dimensions.name = 'garageDimensions';
  garageGroup.add(dimensions);

  function addDimension(from, to, label, labelPosition) {
    const direction = to.clone().sub(from).normalize();
    const tick = Math.abs(direction.y) > .9
      ? new THREE.Vector3(.08, 0, 0)
      : new THREE.Vector3(0, .08, 0);
    const line = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([
        from,
        to,
        from.clone().sub(tick),
        from.clone().add(tick),
        to.clone().sub(tick),
        to.clone().add(tick)
      ]),
      dimMaterial
    );
    line.renderOrder = 8;
    line.userData.dim = true;
    dimensions.add(line);

    const labelSprite = textSprite(label, null, 512, 160, 2.1, '#b3360b');
    labelSprite.position.copy(labelPosition);
    labelSprite.userData.dim = true;
    dimensions.add(labelSprite);
  }

  addDimension(
    new THREE.Vector3(-width / 2, height + .35, depth + .35),
    new THREE.Vector3(width / 2, height + .35, depth + .35),
    `Breite ${fmt(width)} m`,
    new THREE.Vector3(0, height + .55, depth + .75)
  );
  addDimension(
    new THREE.Vector3(width / 2 + .35, height + .35, 0),
    new THREE.Vector3(width / 2 + .35, height + .35, depth),
    `Tiefe ${fmt(depth)} m`,
    new THREE.Vector3(width / 2 + .75, height + .55, depth / 2)
  );
  addDimension(
    new THREE.Vector3(width / 2 + .55, 0, depth + .35),
    new THREE.Vector3(width / 2 + .55, height, depth + .35),
    `Höhe ${fmt(height)} m`,
    new THREE.Vector3(width / 2 + .95, height / 2, depth + .35)
  );
}

renderGarageDimensions();

function renderFloors(group, factor, rows, thickness) {
  rows.forEach(row => box(
    group, factor, row.x, row.y, row.x + row.width, row.y + row.depth,
    -thickness, 0, floorMaterial(row.color, row.width / factor.s, row.depth / factor.s)
  ));
}

function closestFloorColor(floors, x, y) {
  let closestColor = floors[0].color;
  let closestDistance = Infinity;
  floors.forEach(floor => {
    const dx = Math.max(floor.x - x, 0, x - (floor.x + floor.width));
    const dy = Math.max(floor.y - y, 0, y - (floor.y + floor.depth));
    const distance = dx * dx + dy * dy;
    if (distance < closestDistance) {
      closestDistance = distance;
      closestColor = floor.color;
    }
  });
  return closestColor;
}

function renderWallFloors(group, factor, walls, floors, thickness) {
  walls.forEach(wall => {
    if (wall.width > wall.depth) {
      const middleY = wall.y + wall.depth / 2;
      const colorBefore = closestFloorColor(floors, wall.x + wall.width / 2, wall.y - 1);
      const colorAfter = closestFloorColor(floors, wall.x + wall.width / 2, wall.y + wall.depth + 1);
      box(group, factor, wall.x, wall.y, wall.x + wall.width, middleY, -thickness, 0, material(colorBefore));
      box(group, factor, wall.x, middleY, wall.x + wall.width, wall.y + wall.depth, -thickness, 0, material(colorAfter));
    } else {
      const middleX = wall.x + wall.width / 2;
      const colorBefore = closestFloorColor(floors, wall.x - 1, wall.y + wall.depth / 2);
      const colorAfter = closestFloorColor(floors, wall.x + wall.width + 1, wall.y + wall.depth / 2);
      box(group, factor, wall.x, wall.y, middleX, wall.y + wall.depth, -thickness, 0, material(colorBefore));
      box(group, factor, middleX, wall.y, wall.x + wall.width, wall.y + wall.depth, -thickness, 0, material(colorAfter));
    }
  });
}

function renderFurniture(parentGroup, factor, rows) {
  let group = parentGroup;
  const furnitureMaterial = (color, roughness = .72, metalness = 0) => material(color, roughness, metalness);
  const cylinder = (x, y, width, depth, bottom, top, radiusTop, radiusBottom, color) => {
    const height = top - bottom;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 24),
      furnitureMaterial(color)
    );
    mesh.position.set(
      (x + width / 2 - factor.ox) / factor.s,
      bottom + height / 2,
      (y + depth / 2 - factor.oy) / factor.s
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const frontCylinder = (row, bottom, top, radius, color) => {
    const height = top - bottom;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 24),
      furnitureMaterial(color, .34, .18)
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(
      (row.x + row.width / 2 - factor.ox) / factor.s,
      bottom + height / 2,
      (row.y + row.depth - factor.oy) / factor.s + .012
    );
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  rows.forEach(row => {
    const { x, y, width, depth, height, color, accentColor, type = 'box' } = row;
    group = new THREE.Group(); parentGroup.add(group);
    const swap = row.rotation === 90 || row.rotation === 270;
    group.userData.info = `${row.name || typeNames[type] || 'Möbel'}: ${fmt((swap ? depth : width) / factor.s)} × ${fmt((swap ? width : depth) / factor.s)} m, Höhe ${fmt(height - (row.baseHeight || 0))} m`;
    if (row.variant) {
      group.userData.variantCategory = row.variant.category;
      group.userData.variantId = row.variant.id;
    }
    const base = row.baseHeight || 0;
    const rotation = [90, 180, 270].includes(row.rotation) ? row.rotation : 0;
    const put = (...args) => { const mesh = rawPut(...args); if (mesh) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), edgeMaterial)); return mesh; };
    const rawPut = (px, py, w, d, bottom, top, shade = color, meshMaterial) => {
      if (!rotation) {
        return box(group, factor, px, py, px + w, py + d, bottom, top, meshMaterial || furnitureMaterial(shade));
      }

      const centerX = x + width / 2;
      const centerY = y + depth / 2;
      const offsetX = px + w / 2 - centerX;
      const offsetY = py + d / 2 - centerY;
      const [rx, ry, rw, rd] = rotation === 90 ? [-offsetY, offsetX, d, w] : rotation === 270 ? [offsetY, -offsetX, d, w] : [-offsetX, -offsetY, w, d];
      return box(group, factor, centerX + rx - rw / 2, centerY + ry - rd / 2, centerX + rx + rw / 2, centerY + ry + rd / 2, bottom, top, meshMaterial || furnitureMaterial(shade));
    };

    if (type === 'tvFeatureWall') {
      rawPut(x, y, width, depth, base, height, color);

      const slatWidth = 7;
      const slatGap = 5;
      const edgeInset = 8;
      for (let slatX = x + edgeInset; slatX + slatWidth <= x + width - edgeInset; slatX += slatWidth + slatGap) {
        rawPut(slatX, y + 1, slatWidth, depth, base, height, accentColor || HAUS_THEME.oak.surface);
      }

      rawPut(x + 3, y + depth - 1, 2, 2, base + .12, height - .12, HAUS_THEME.scene.led);
      rawPut(x + width - 5, y + depth - 1, 2, 2, base + .12, height - .12, HAUS_THEME.scene.led);
      return;
    }

    if (type === 'seatWindowFrame') {
      const frameDepth = Math.min(24, depth * .3);
      const frameWidth = Math.min(14, width * .1);
      const frameY = y + depth - frameDepth;
      const frameHeight = row.windowHead;
      const sillHeight = row.windowSill;
      const woodColor = color || HAUS_THEME.oak.surface;
      const cushionColor = accentColor || HAUS_THEME.neutrals.linen;
      const cushionThickness = .08;
      const carcassTop = height - cushionThickness;
      const drawerHeight = carcassTop - .06;

      rawPut(x + 6, y + 7, width - 12, depth - 14, .05, carcassTop, HAUS_THEME.oak.dark);
      rawPut(x, y + 6, 10, depth - 12, .05, carcassTop, woodColor);
      rawPut(x + width - 10, y + 6, 10, depth - 12, .05, carcassTop, woodColor);

      const drawerGap = 4;
      const drawerWidth = (width - 12 - drawerGap) / 2;
      [x + 4, x + 4 + drawerWidth + drawerGap].forEach(drawerX => {
        rawPut(drawerX, y + 1, drawerWidth, 6, .08, drawerHeight, woodColor);
        rawPut(drawerX + drawerWidth / 2 - 8, y, 16, 2, drawerHeight * .52, drawerHeight * .52 + .018, HAUS_THEME.oak.dark);
      });

      rawPut(x + 5, y + 6, width - 10, depth - 12, carcassTop, carcassTop + .025, woodColor);
      rawPut(x + 7, y + 7, width - 14, depth - 19, carcassTop + .025, height, cushionColor);
      rawPut(x + 22, y + depth - 42, 42, 22, height, height + .2, HAUS_THEME.neutrals.linen);
      rawPut(x + width - 64, y + depth - 42, 42, 22, height, height + .2, HAUS_THEME.neutrals.linen);

      rawPut(x, frameY, frameWidth, frameDepth, height, frameHeight + .1, woodColor);
      rawPut(x + width - frameWidth, frameY, frameWidth, frameDepth, height, frameHeight + .1, woodColor);
      rawPut(x, frameY, width, frameDepth, frameHeight, frameHeight + .1, woodColor);
      rawPut(x + frameWidth, frameY, width - 2 * frameWidth, frameDepth, sillHeight - .04, sillHeight + .04, woodColor);
      return;
    }

    if (type === 'sofa') {
      const arm = Math.min(22, width * .08);
      const backDepth = Math.min(34, depth * .24);
      const frontInset = 12;
      const cushionGap = 4;
      const usableWidth = width - arm * 2;
      const cushionWidth = (usableWidth - cushionGap * 2) / 3;
      const cushionDepth = depth - frontInset - backDepth - cushionGap;

      rawPut(x + 6, y + 5, width - 12, depth - 10, .15, .34, HAUS_THEME.neutrals.stone);
      [[x + 14, y + 12], [x + width - 26, y + 12],
        [x + 14, y + depth - 24], [x + width - 26, y + depth - 24]]
        .forEach(([legX, legY]) => rawPut(legX, legY, 12, 12, .04, .18, HAUS_THEME.oak.dark));

      rawPut(x, y + 5, arm, depth - 10, .28, height - .04, color);
      rawPut(x + width - arm, y + 5, arm, depth - 10, .28, height - .04, color);
      rawPut(x + arm, y + depth - backDepth, usableWidth, backDepth, .3, height, color);

      for (let index = 0; index < 3; index++) {
        const cushionX = x + arm + index * (cushionWidth + cushionGap);
        rawPut(cushionX, y + frontInset, cushionWidth, cushionDepth, .32, .52, HAUS_THEME.neutrals.linen);
        rawPut(cushionX, y + depth - backDepth + 4, cushionWidth, backDepth - 8, .42, height - .08, HAUS_THEME.neutrals.linen);
      }
      return;
    }

    if (type === 'rug') {
      const base = .005;
      const border = 8;
      const stripe = 4;
      rawPut(x, y, width, depth, base, base + height, color);
      const rugAccent = accentColor || tint(color, .12);
      rawPut(x + border, y + border, width - border * 2, stripe, base + height, base + height + .006, rugAccent);
      rawPut(x + border, y + depth - border - stripe, width - border * 2, stripe, base + height, base + height + .006, rugAccent);
      rawPut(x + border, y + border, stripe, depth - border * 2, base + height, base + height + .006, rugAccent);
      rawPut(x + width - border - stripe, y + border, stripe, depth - border * 2, base + height, base + height + .006, rugAccent);
      return;
    }

    if (type === 'armchair') {
      const arm = Math.min(13, width * .12, depth * .14);
      put(x + arm, y + 8, width - arm * 2, depth - 22, .1, .32, HAUS_THEME.oak.dark);
      put(x + arm + 5, y + 12, width - arm * 2 - 10, depth - 34, .32, .5, color);
      put(x + arm, y + depth - 24, width - arm * 2, 18, .28, height, color);
      put(x, y + 14, arm, depth - 22, .15, height, color);
      put(x + width - arm, y + 14, arm, depth - 22, .15, height, color);
      return;
    }

    if (type === 'pouf') {
      const radius = Math.min(width, depth) / factor.s * .46;
      cylinder(x, y, width, depth, .04, height * .65, radius * .92, radius, color);
      cylinder(x + 4, y + 4, width - 8, depth - 8, height * .65, height, radius * .88, radius * .92, accentColor || tint(color, .12));
      return;
    }

    if (type === 'roundCoffeeTable') {
      const radius = Math.min(width, depth) / factor.s * .46;
      cylinder(x, y, width, depth, height - .06, height, radius, radius, color);
      cylinder(x + width * .4, y + depth * .4, width * .2, depth * .2, .08, height - .06, .045, .055, HAUS_THEME.oak.dark);
      cylinder(x + width * .28, y + depth * .28, width * .44, depth * .44, .04, .09, .2, .2, HAUS_THEME.oak.dark);
      return;
    }

    if (type === 'bookshelf') {
      const back = Math.min(7, width * .12);
      const side = Math.min(7, depth * .08);
      put(x, y, back, depth, .04, height, color);
      put(x, y, width, side, .04, height, tint(color, .08));
      put(x, y + depth - side, width, side, .04, height, tint(color, .08));
      for (let shelf = 1; shelf <= 3; shelf++) {
        const level = height * shelf / 4;
        put(x + back, y + side, width - back, depth - side * 2, level, level + .045, HAUS_THEME.oak.surface);
        const bookCount = 4;
        const bookDepth = (depth - side * 2) / bookCount;
        [HAUS_THEME.textiles.sage, HAUS_THEME.neutrals.linen, HAUS_THEME.neutrals.linen, HAUS_THEME.textiles.blue].forEach((bookColor, index) => {
          put(x + back, y + side + index * bookDepth + 2, width - back - 3, bookDepth - 4,
            level + .05, Math.min(height, level + .35), bookColor);
        });
      }
      return;
    }

    if (type === 'floorLamp') {
      const centerX = x + width / 2;
      const centerY = y + depth / 2;
      cylinder(x + width * .2, y + depth * .2, width * .6, depth * .6, .02, .07, .13, .16, HAUS_THEME.oak.dark);
      cylinder(centerX - 2, centerY - 2, 4, 4, .06, height - .3, .022, .022, HAUS_THEME.oak.dark);
      cylinder(x, y, width, depth, height - .34, height, .14, .23, color);
      return;
    }

    if (type === 'plant') {
      const centerX = (x + width / 2 - factor.ox) / factor.s;
      const centerZ = (y + depth / 2 - factor.oy) / factor.s;
      cylinder(x + width * .1, y + depth * .1, width * .8, depth * .8, .02, .28, .13, .16, HAUS_THEME.oak.surface);
      const stemHeight = height * .55;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(.015, .02, stemHeight, 8),
        furnitureMaterial(HAUS_THEME.garden.green)
      );
      stem.position.set(centerX, .28 + stemHeight / 2, centerZ);
      group.add(stem);
      [
        [-.16, .55, -.08, -.5], [.14, .72, .08, .45],
        [-.12, .91, .1, .55], [.16, 1.08, -.06, -.45],
        [-.04, 1.27, .02, .1]
      ].forEach(([offsetX, leafY, offsetZ, rotation]) => {
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(1, 10, 8),
          furnitureMaterial(leafY > 1 ? HAUS_THEME.garden.greenLight : HAUS_THEME.garden.green)
        );
        leaf.position.set(centerX + offsetX, Math.min(leafY, height - .08), centerZ + offsetZ);
        leaf.scale.set(.12, .25, .1);
        leaf.rotation.z = rotation;
        leaf.castShadow = true;
        group.add(leaf);
      });
      return;
    }

    if (type === 'curtain') {
      const panelWidth = Math.max(14, width * .16);
      put(x, y, panelWidth, depth, 0, height - .08, color);
      put(x + width - panelWidth, y, panelWidth, depth, 0, height - .08, color);
      put(x - 3, y + depth / 2 - 2, width + 6, 4, height - .08, height, HAUS_THEME.oak.surface);
      return;
    }

    if (type === 'tv') {
      put(x, y, width, depth, base, height, HAUS_THEME.neutrals.black);
      rawPut(x + 4, y + depth, width - 8, 1, base + .05, height - .05, HAUS_THEME.neutrals.dark);
      return;
    }

    if (type === 'pillow') {
      put(x, y, width, depth, base, height - .04, color);
      put(x + 4, y + 4, width - 8, depth - 8, height - .04, height, tint(color, .1));
      return;
    }

    if (type === 'coffeeTable' || type === 'diningTable' || type === 'desk') {
      const topThickness = type === 'diningTable' ? .07 : .055;
      const legWidth = type === 'diningTable' ? 8 : type === 'desk' ? 7 : 6;
      const insetX = Math.min(14, width * .15);
      const insetY = Math.min(14, depth * .12);
      put(x, y, width, depth, height - topThickness, height, color);
      [[x + insetX, y + insetY], [x + width - insetX - legWidth, y + insetY],
        [x + insetX, y + depth - insetY - legWidth], [x + width - insetX - legWidth, y + depth - insetY - legWidth]]
        .forEach(([legX, legY]) => put(legX, legY, legWidth, legWidth, .04, height - topThickness, HAUS_THEME.oak.dark));
      if (type === 'desk') {
        put(x + 9, y + depth - 10, width * .36, 7, .48, .64, HAUS_THEME.oak.surface);
        put(x + width * .18, y + depth - 2, 12, 2, .54, .57, HAUS_THEME.neutrals.metal);
      }
      if (type === 'diningTable') {
        const chairWidth = 24;
        const chairDepth = 28;
        const chairPositions = [
          [x - chairWidth - 8, y + depth * .2],
          [x - chairWidth - 8, y + depth * .68],
          [x + width + 8, y + depth * .2],
          [x + width + 8, y + depth * .68]
        ];
        chairPositions.forEach(([chairX, chairY]) => {
          put(chairX + 3, chairY + 3, chairWidth - 6, chairDepth - 6, .05, .43, HAUS_THEME.oak.dark);
          put(chairX, chairY, chairWidth, chairDepth, .43, .5, HAUS_THEME.neutrals.linen);
          put(chairX + (chairX < x ? 0 : chairWidth - 5), chairY, 5, chairDepth, .5, .86, HAUS_THEME.neutrals.metal);
        });
      }
      return;
    }

    if (type === 'chair') {
      const legWidth = 4;
      [[x + 4, y + 4], [x + width - legWidth - 4, y + 4],
        [x + 4, y + depth - legWidth - 4], [x + width - legWidth - 4, y + depth - legWidth - 4]]
        .forEach(([legX, legY]) => put(legX, legY, legWidth, legWidth, .04, .45, HAUS_THEME.oak.dark));
      put(x + 3, y + 3, width - 6, depth - 6, .45, .52, color);
      put(x + 3, y + 3, width - 6, 5, .51, height, HAUS_THEME.neutrals.metal);
      return;
    }

    if (type === 'island') {
      const countertopWidth = width + (row.countertopOverhang || 0);
      put(x + 5, y + 5, width - 10, depth - 10, .05, height - .08, HAUS_THEME.neutrals.linen);
      put(x, y, countertopWidth, depth + 40, height - .08, height, HAUS_THEME.neutrals.white);
      const moduleWidths = row.moduleWidths || Array(3).fill(width / 3);
      let moduleX = x;
      moduleWidths.forEach(moduleWidth => {
        put(moduleX + 3, y + depth - 9, moduleWidth - 6, 4, .45, .68, HAUS_THEME.neutrals.linen);
        put(moduleX + moduleWidth / 2 - 5, y + depth - 4, 10, 3, .56, .59, HAUS_THEME.neutrals.metal);
        moduleX += moduleWidth;
      });
      return;
    }

    if (type === 'hallNiche') {
      const benchDepth = Math.min(.46 * factor.s, depth);
      const benchY = y + depth - benchDepth;
      const benchHeight = .42;
      put(x + 2, benchY, width - 4, benchDepth, 0, benchHeight, HAUS_THEME.neutrals.linen);

      const drawerGap = 4;
      const drawerWidth = (width - drawerGap * 4) / 3;
      for (let drawer = 0; drawer < 3; drawer++) {
        const drawerX = x + drawerGap + drawer * (drawerWidth + drawerGap);
        put(drawerX, benchY - 2, drawerWidth, 4, .06, .37, HAUS_THEME.neutrals.linen);
      }
      rawPut(x + 5, benchY + 4, width - 10, benchDepth - 8, benchHeight, .52, HAUS_THEME.neutrals.linen);

      const panelY = y + depth - 7;
      put(x, panelY, width, 7, .52, 2.05, HAUS_THEME.oak.dark);
      const panelFrontY = panelY + 6;
      const slatCount = 22;
      const slatWidth = 4;
      const slatStep = (width - slatWidth) / (slatCount - 1);
      for (let slat = 0; slat < slatCount; slat++) {
        rawPut(
          x + slat * slatStep,
          panelFrontY,
          slatWidth,
          4,
          .52,
          2.05,
          slat % 2 ? HAUS_THEME.oak.surface : HAUS_THEME.oak.surface
        );
      }

      const hookCount = 5;
      for (let hook = 0; hook < hookCount; hook++) {
        const hookX = x + (hook + 1) * width / (hookCount + 1);
        put(hookX - 3, panelFrontY, 6, 3, 1.64, 1.73, HAUS_THEME.neutrals.black);
        put(hookX - 1, panelFrontY, 2, 12, 1.65, 1.69, HAUS_THEME.neutrals.black);
        put(hookX - 1, panelFrontY, 2, 3, 1.68, 1.77, HAUS_THEME.neutrals.black);
      }

      const shelfDepth = .24 * factor.s;
      const shelfY = y + depth - shelfDepth;
      put(x, shelfY, width, shelfDepth, 2.05, 2.15, HAUS_THEME.oak.surface);
      box(group, factor, x + 8, shelfY - 2, x + width - 8, shelfY, 2.02, 2.04, wardrobeLedMaterial);
      return;
    }

    if (['tallCabinet', 'wallCabinet', 'baseCabinet', 'cabinet', 'wardrobe', 'mediaConsole'].includes(type)) {
      const bottom = type === 'wallCabinet' ? base : 0;
      put(x, y, width, depth, bottom, height, color);
      const frontInset = Math.max(3, depth * .06);
      const frontY = y + depth - frontInset;
      const panelDepth = frontInset + 1;
      const panelCount = Math.max(1, Math.round(width / 90));
      const panelWidth = width / panelCount;
      for (let i = 0; i < panelCount; i++) {
        const panelX = x + i * panelWidth;
        put(panelX + 3, frontY, panelWidth - 6, panelDepth, bottom + .05, height - .05, tint(color, .16));
        if (panelCount > 1) {
          put(panelX + panelWidth - 8, y + depth + 1, 3, 2, bottom + .65, Math.min(height - .15, bottom + 1.05), HAUS_THEME.neutrals.metal);
        }
      }
      if (type === 'baseCabinet') {
        put(x, y, width, depth, .08, .15, HAUS_THEME.neutrals.metal);
      }
      return;
    }

    if (type === 'hiddenDoor') {
      put(x, y, width, depth, 0, height, color);
      return;
    }

    if (type === 'countertop') {
      put(x, y, width, depth, height - .045, height, HAUS_THEME.neutrals.white);
      return;
    }

    if (type === 'sink') {
      put(x, y, width, depth, height - .025, height, HAUS_THEME.neutrals.metal);
      put(x + 5, y + 5, width - 10, depth - 10, height - .02, height + .003, HAUS_THEME.neutrals.metal);
      put(x + 9, y + 9, width - 18, depth - 18, height + .004, height + .009, HAUS_THEME.neutrals.tile);
      return;
    }

    if (type === 'faucet') {
      cylinder(x + width * .35, y, width * .3, depth * .3, base, height, .018, .018, HAUS_THEME.neutrals.metal);
      put(x + width * .2, y + depth * .25, width * .65, depth * .25, height - .06, height - .035, HAUS_THEME.neutrals.metal);
      return;
    }

    if (type === 'coffeeMachine' || type === 'appliance') {
      put(x, y, width, depth, base, height, color);
      put(x + 4, y + depth - 4, width - 8, 3, base + .12, Math.min(height - .08, base + .25), HAUS_THEME.neutrals.dark);
      put(x + width * .28, y + depth - 5, width * .44, 3, base + .32, Math.min(height - .06, base + .39), HAUS_THEME.neutrals.white);
      return;
    }

    if (type === 'applianceDetail') {
      put(x, y, width, depth, base, height, color);
      return;
    }

    if (type === 'oven') {
      put(x, y, width, depth, base, height, color);
      rawPut(x + 5, y + depth - 1, width - 10, 2, base + .08, height - .08, HAUS_THEME.neutrals.black);
      rawPut(x + 9, y + depth, width - 18, 1, base + .16, height - .2, HAUS_THEME.neutrals.dark);
      rawPut(x + 12, y + depth + 1, width * .4, 2, height - .12, height - .08, HAUS_THEME.neutrals.metal);
      rawPut(x + width * .62, y + depth + 1, width * .25, 2, height - .1, height - .06, HAUS_THEME.scene.glass);
      return;
    }

    if (type === 'microwave') {
      put(x, y, width, depth, base, height, color);
      rawPut(x + 4, y + depth - 1, width * .67, 2, base + .06, height - .06, HAUS_THEME.neutrals.black);
      rawPut(x + 8, y + depth, width * .55, 1, base + .11, height - .11, HAUS_THEME.neutrals.dark);
      rawPut(x + width * .74, y + depth - 1, width * .19, 2, base + .05, height - .05, HAUS_THEME.neutrals.dark);
      rawPut(x + width * .76, y + depth + 1, width * .15, 2, height - .12, height - .08, HAUS_THEME.scene.glass);
      rawPut(x + width * .78, y + depth + 1, width * .1, 2, base + .13, base + .17, HAUS_THEME.neutrals.white);
      return;
    }

    if (type === 'cuttingBoard') {
      put(x, y, width, depth, height - .025, height, color);
      put(x + width * .72, y + depth * .25, width * .07, depth * .48, height + .005, height + .009, HAUS_THEME.neutrals.white);
      return;
    }

    if (type === 'washer') {
      put(x, y, width, depth, 0, height, color);
      put(x + 3, y + depth - 6, width - 6, 4, height - .15, height - .04, HAUS_THEME.neutrals.white);
      put(x + width * .12, y + depth - 7, width * .18, 3, height - .1, height - .065, HAUS_THEME.neutrals.dark);
      frontCylinder(row, .13, .56, Math.min(width, depth) / factor.s * .31, HAUS_THEME.neutrals.dark);
      frontCylinder(row, .16, .51, Math.min(width, depth) / factor.s * .24, HAUS_THEME.neutrals.tile);
      return;
    }

    if (type === 'bed') {
      put(x + 3, y + 3, width - 6, depth - 6, .08, .24, HAUS_THEME.oak.surface);
      put(x, y, width, depth, .24, height - .06, HAUS_THEME.neutrals.white);
      const headDepth = Math.min(28, depth * .18);
      if (!row.oakHeadboard) {
        put(x - 2, y - 2, width + 4, headDepth, height - .12, height + .12, HAUS_THEME.oak.surface);
      }
      put(x + width * .08, y + headDepth, width * .38, depth * .16, height - .05, height + .03, HAUS_THEME.neutrals.white);
      put(x + width * .54, y + headDepth, width * .38, depth * .16, height - .05, height + .03, HAUS_THEME.neutrals.white);
      put(x + 6, y + depth * .42, width - 12, depth * .48, height - .04, height + .015, color);

      if (row.oakHeadboard) {
        const wing = 54;
        const totalWidth = width + wing * 2;
        const panelX = x - wing;
        const backY = y - 12;
        const panelDepth = 7;
        const slatDepth = 5;
        const slatFrontY = backY + panelDepth + slatDepth;
        const panelTop = 1.34;

        put(panelX, backY, totalWidth, panelDepth, .12, panelTop - .02, HAUS_THEME.oak.dark);
        const slatCount = 31;
        const slatWidth = 7;
        const slatStep = (totalWidth - slatWidth) / (slatCount - 1);
        for (let slat = 0; slat < slatCount; slat++) {
          rawPut(panelX + slat * slatStep, backY + panelDepth, slatWidth, slatDepth, .18, 1.30, slat % 2 ? HAUS_THEME.oak.surface : HAUS_THEME.oak.surface);
        }
        put(panelX - 2, backY, totalWidth + 4, panelDepth + slatDepth + 5, 1.30, panelTop, HAUS_THEME.oak.surface);
        rawPut(panelX + 8, slatFrontY + 3, totalWidth - 16, 2, 1.275, 1.295, null, wardrobeLedMaterial);

        const localPoint = (px, py) => {
          const centerX = x + width / 2;
          const centerY = y + depth / 2;
          if (rotation === 90) return [centerX - (py - centerY), centerY + (px - centerX)];
          if (rotation === 270) return [centerX + (py - centerY), centerY - (px - centerX)];
          if (rotation === 180) return [2 * centerX - px, 2 * centerY - py];
          return [px, py];
        };

        [x - wing, x + width].forEach(nx => {
          const nsDepth = 55;
          const nsFrontY = backY + nsDepth;
          const nsTop = .53;
          const center = nx + wing / 2;

          put(nx, backY, wing, nsDepth, .17, nsTop - .025, HAUS_THEME.oak.surface);
          rawPut(nx - 2, backY, wing + 4, nsDepth + 4, nsTop - .025, nsTop, HAUS_THEME.oak.surface);
          rawPut(nx + 3, nsFrontY, wing - 6, 2.5, .215, .345, HAUS_THEME.oak.surface);
          rawPut(nx + 3, nsFrontY, wing - 6, 2.5, .365, .505, HAUS_THEME.oak.surface);
          rawPut(nx + 11, nsFrontY + 2, wing - 22, 1.2, .326, .337, HAUS_THEME.oak.dark);
          rawPut(nx + 11, nsFrontY + 2, wing - 22, 1.2, .476, .487, HAUS_THEME.oak.dark);
          rawPut(nx + 6, nsFrontY - 10, wing - 12, 2.5, .155, .175, null, wardrobeLedMaterial);

          rawPut(center - 10, slatFrontY, 20, 2.5, .84, .93, HAUS_THEME.neutrals.black);
          rawPut(center - 7, slatFrontY + 2.3, 5, 1.2, .858, .912, HAUS_THEME.neutrals.black);
          rawPut(center + 2, slatFrontY + 2.3, 5, 1.2, .858, .912, HAUS_THEME.neutrals.black);

          rawPut(center - 16, slatFrontY, 32, 5, 1.13, 1.17, HAUS_THEME.neutrals.dark);
          rawPut(center - 14, slatFrontY + 1, 28, 3, 1.11, 1.128, null, wardrobeLedMaterial);

          const [lightX, lightY] = localPoint(center, slatFrontY + 6);
          const light = new THREE.PointLight(new THREE.Color(HAUS_THEME.scene.warmLight), .35, 1.8, 2);
          light.position.set((lightX - factor.ox) / factor.s, 1.04, (lightY - factor.oy) / factor.s);
          group.add(light);
        });

        put(x + 4, y + depth * .76, width - 8, depth * .15, height - .025, height + .04, HAUS_THEME.neutrals.linen);
        put(x + width * .16, y + headDepth + depth * .09, width * .27, depth * .09, height - .015, height + .07, HAUS_THEME.neutrals.linen);
        put(x + width * .57, y + headDepth + depth * .09, width * .27, depth * .09, height - .015, height + .07, HAUS_THEME.textiles.sage);
      }
      return;
    }

    if (type === 'shower') {
      put(x, y, width, depth, 0, .06, HAUS_THEME.bath.water);
      put(x + width * .62, y + depth * .3, 6, 6, .06, .075, HAUS_THEME.neutrals.metal);
      box(group, factor, x + width - 2, y + 4, x + width, y + depth, .06, 2, windowGlassMaterial);
      box(group, factor, x + 4, y + depth - 2, x + width * .62, y + depth, .06, 2, windowGlassMaterial);
      put(x + 8, y + 3, 4, 4, 1, 2.05, HAUS_THEME.neutrals.metal);
      put(x + 4, y + 3, 14, 6, 1.95, 2.02, HAUS_THEME.neutrals.metal);
      return;
    }

    if (type === 'hob') {
      put(x, y, width, depth, height, height + .012, HAUS_THEME.neutrals.black);
      [[.3, .3], [.7, .3], [.3, .7], [.7, .7]].forEach(([fx, fy]) => cylinder(x + width * fx - 4, y + depth * fy - 4, 8, 8, height + .012, height + .02, .06, .06, HAUS_THEME.neutrals.dark));
      return;
    }

    if (type === 'stool') {
      cylinder(x, y, width, depth, .64, .7, .17, .17, color);
      cylinder(x + width / 2 - 2, y + depth / 2 - 2, 4, 4, .05, .64, .02, .02, HAUS_THEME.neutrals.metal);
      cylinder(x, y, width, depth, .02, .05, .14, .14, HAUS_THEME.neutrals.metal);
      return;
    }

    if (type === 'bathtub') {
      const rim = 8;
      put(x + rim, y + rim, width - rim * 2, depth - rim * 2, .06, .22, HAUS_THEME.neutrals.white);
      put(x + rim, y + rim, width - rim * 2, depth - rim * 2, .22, .24, HAUS_THEME.bath.water);
      put(x, y, rim, depth, .06, height - .04, color);
      put(x + width - rim, y, rim, depth, .06, height - .04, color);
      put(x + rim, y, width - rim * 2, rim, .06, height - .04, color);
      put(x + rim, y + depth - rim, width - rim * 2, rim, .06, height - .04, color);
      put(x, y, width, rim, height - .06, height, HAUS_THEME.neutrals.white);
      put(x, y + depth - rim, width, rim, height - .06, height, HAUS_THEME.neutrals.white);
      put(x, y + rim, rim, depth - rim * 2, height - .06, height, HAUS_THEME.neutrals.white);
      put(x + width - rim, y + rim, rim, depth - rim * 2, height - .06, height, HAUS_THEME.neutrals.white);
      return;
    }

    if (type === 'toilet') {
      const cx = x + width * .5;
      const cy = y + depth * .6;
      put(cx - width * .32, y + depth * .04, width * .64, depth * .26, .04, .85, HAUS_THEME.neutrals.white);
      cylinder(cx - width * .32, cy - depth * .2, width * .64, depth * .48, .34, .47, width / factor.s * .24, width / factor.s * .3, HAUS_THEME.neutrals.white);
      cylinder(cx - width * .34, cy - depth * .2, width * .68, depth * .5, .47, .51, width / factor.s * .31, width / factor.s * .31, HAUS_THEME.neutrals.white);
      return;
    }

    if (type === 'vanity') {
      put(x, y, width, depth, 0, height - .08, HAUS_THEME.oak.surface);
      put(x - 3, y - 3, width + 6, depth + 6, height - .08, height, HAUS_THEME.neutrals.white);
      put(x, y + depth - 5, width, 3, .16, height - .16, HAUS_THEME.neutrals.metal);
      const basinW = width * .55;
      const basinD = depth * .42;
      put(x + (width - basinW) / 2, y + (depth - basinD) / 2, basinW, basinD, height, height + .025, HAUS_THEME.neutrals.tile);
      return;
    }

    put(x, y, width, depth, base, height, color);
  });
}

function renderWindows(group, factor, windows) {
  windows.forEach(window => {
    const { x, y, width, depth, sill, height } = window;
    const horizontal = width >= depth;
    const frameWidth = 4;
    const glassDepth = 2;
    const head = sill + height;

    if (horizontal) {
      const centerY = y + depth / 2;
      box(group, factor, x + frameWidth, centerY - glassDepth / 2, x + width - frameWidth, centerY + glassDepth / 2, sill + .05, head - .05, windowGlassMaterial);
      box(group, factor, x, y, x + frameWidth, y + depth, sill, head, windowFrameMaterial);
      box(group, factor, x + width - frameWidth, y, x + width, y + depth, sill, head, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, sill, sill + .05, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, head - .05, head, windowFrameMaterial);
      if (width > 150) box(group, factor, x + width / 2 - 2, y, x + width / 2 + 2, y + depth, sill, head, windowFrameMaterial);
    } else {
      const centerX = x + width / 2;
      box(group, factor, centerX - glassDepth / 2, y + frameWidth, centerX + glassDepth / 2, y + depth - frameWidth, sill + .05, head - .05, windowGlassMaterial);
      box(group, factor, x, y, x + width, y + frameWidth, sill, head, windowFrameMaterial);
      box(group, factor, x, y + depth - frameWidth, x + width, y + depth, sill, head, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, sill, sill + .05, windowFrameMaterial);
      box(group, factor, x, y, x + width, y + depth, head - .05, head, windowFrameMaterial);
      if (depth > 150) box(group, factor, x, y + depth / 2 - 2, x + width, y + depth / 2 + 2, sill, head, windowFrameMaterial);
    }
  });
}

function renderWindowPlanMarks(group, factor, windows, planOutline, elevation) {
  const marks = new THREE.Group();
  marks.name = 'windowPlanMarks';
  marks.visible = false;
  const planMidX = (planOutline[0] + planOutline[2]) / 2;
  const planMidY = (planOutline[1] + planOutline[3]) / 2;
  const labelScale = 2.5;
  const labelCanvasWidth = 896;
  const labelCanvasHeight = 384;
  const labelWidth = labelScale * factor.s;
  const labelHeight = labelScale * labelCanvasHeight / labelCanvasWidth * factor.s;

  const addStroke = (x, y, length, horizontal, meshMaterial) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(horizontal ? length / factor.s : .025, .012, horizontal ? .025 : length / factor.s),
      meshMaterial
    );
    mesh.position.set((x - factor.ox) / factor.s, elevation, (y - factor.oy) / factor.s);
    mesh.renderOrder = 10;
    marks.add(mesh);
  };

  const createLabel = (width, height, sill, fixed) => {
    const canvas = document.createElement('canvas');
    canvas.width = labelCanvasWidth;
    canvas.height = labelCanvasHeight;
    const c = canvas.getContext('2d');
    c.lineJoin = 'round';
    c.lineWidth = 9;
    c.strokeStyle = 'rgba(255,255,255,.94)';
    const format = value => Number.isFinite(value) ? fmt(value) : '?';
    const centerX = labelCanvasWidth / 2;

    c.textAlign = 'center';
    c.font = 'bold 78px system-ui,sans-serif';
    const widthLine = `Breite ${format(width)} m`;
    c.strokeText(widthLine, centerX, 100);
    c.fillStyle = '#b3360b';
    c.fillText(widthLine, centerX, 100);

    c.font = '78px system-ui,sans-serif';
    const heightLine = `Höhe ${format(height)} m`;
    c.strokeText(heightLine, centerX, 202);
    c.fillStyle = '#b3360b';
    c.fillText(heightLine, centerX, 202);

    const sillText = `Brüstung ${format(sill)} m · `;
    const statusText = fixed ? 'FV' : '';
    c.font = '78px system-ui,sans-serif';
    c.textAlign = 'left';
    const sillWidth = c.measureText(sillText).width;
    const statusWidth = c.measureText(statusText).width;
    const startX = (labelCanvasWidth - sillWidth - statusWidth) / 2;
    const drawStatus = (text, x, color) => {
      c.strokeText(text, x, 306);
      c.fillStyle = color;
      c.fillText(text, x, 306);
    };
    drawStatus(sillText, startX, '#b3360b');
    drawStatus(statusText, startX + sillWidth, fixed ? '#1f5f8b' : '#2f6b45');

    const map = new THREE.CanvasTexture(canvas);
    map.encoding = THREE.sRGBEncoding;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map,
      depthTest: false,
      transparent: true
    }));
    sprite.scale.set(labelScale, labelScale * labelCanvasHeight / labelCanvasWidth, 1);
    sprite.renderOrder = 9;
    return sprite;
  };

  windows.forEach(window => {
    const horizontal = window.width >= window.depth;
    const fixed = window.fixed === true;
    const planMaterial = fixed ? fixedWindowPlanMaterial : windowPlanMaterial;
    const centerX = window.x + window.width / 2;
    const centerY = window.y + window.depth / 2;
    const span = horizontal ? window.width : window.depth;
    if (horizontal) {
      addStroke(centerX, window.y + 15, span, true, planMaterial);
      addStroke(centerX, window.y + window.depth - 15, span, true, planMaterial);
    } else {
      addStroke(window.x + 15, centerY, span, false, planMaterial);
      addStroke(window.x + window.width - 15, centerY, span, false, planMaterial);
    }

    const label = createLabel(
      span / factor.s,
      window.height,
      window.sill,
      fixed
    );
    const outside = horizontal
      ? (centerY < planMidY ? -1 : 1)
      : (centerX < planMidX ? -1 : 1);
    const labelX = horizontal
      ? centerX
      : centerX + outside * (window.width / 2 + labelWidth / 2 + 14);
    const labelY = horizontal
      ? centerY + outside * (window.depth / 2 + labelHeight / 2 + 14)
      : centerY;
    label.position.set(
      (labelX - factor.ox) / factor.s,
      elevation,
      (labelY - factor.oy) / factor.s
    );
    marks.add(label);
  });
  group.add(marks);
}

function renderDoorSymbols(group, factor, doors, elevation) {
  const symbols = new THREE.Group();
  symbols.name = 'doorSymbols';
  symbols.visible = false;
  const toWorld = ([x, z]) => new THREE.Vector3(
    (x - factor.ox) / factor.s,
    elevation,
    (z - factor.oy) / factor.s
  );
  doors.forEach(door => {
    const doorSymbol = new THREE.Group();
    doorSymbol.userData.garageAccess = Boolean(door.garageAccess);
    symbols.add(doorSymbol);
    const addLine = points => {
      for (let index = 0; index < points.length - 1; index++) {
        const start = toWorld(points[index]);
        const end = toWorld(points[index + 1]);
        const dx = end.x - start.x;
        const dz = end.z - start.z;
        const length = Math.hypot(dx, dz);
        const thickness = .04;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(length + thickness / 2, .008, thickness),
          doorSymbolMaterial
        );
        mesh.position.set((start.x + end.x) / 2, elevation, (start.z + end.z) / 2);
        mesh.rotation.y = -Math.atan2(dz, dx);
        mesh.renderOrder = 10;
        doorSymbol.add(mesh);
      }
    };
    const horizontal = door.axis === 'horizontal';
    const { start } = door;
    const width = door.leafWidth || door.width;
    if (door.sliding) {
      const middle = start + width / 2;
      if (horizontal) {
        addLine([[start, door.fixed - 2], [middle, door.fixed - 2]]);
        addLine([[middle, door.fixed + 2], [start + width, door.fixed + 2]]);
        addLine([[middle, door.fixed - 2], [middle, door.fixed + 2]]);
      } else {
        addLine([[door.fixed - 2, start], [door.fixed - 2, middle]]);
        addLine([[door.fixed + 2, middle], [door.fixed + 2, start + width]]);
        addLine([[door.fixed - 2, middle], [door.fixed + 2, middle]]);
      }
      return;
    }

    const hingeAtStart = door.hinge !== 'end';
    const hinge = horizontal
      ? [hingeAtStart ? start : start + width, door.fixed]
      : [door.fixed, hingeAtStart ? start : start + width];
    const closedAngle = horizontal
      ? (hingeAtStart ? 0 : Math.PI)
      : (hingeAtStart ? Math.PI / 2 : -Math.PI / 2);
    const openAngle = horizontal
      ? (door.swing > 0 ? Math.PI / 2 : -Math.PI / 2)
      : (door.swing > 0 ? 0 : Math.PI);
    const radius = width;
    addLine([hinge, [
      hinge[0] + Math.cos(openAngle) * radius,
      hinge[1] + Math.sin(openAngle) * radius
    ]]);

    const delta = Math.atan2(
      Math.sin(openAngle - closedAngle),
      Math.cos(openAngle - closedAngle)
    );
    const arc = [];
    for (let step = 0; step <= 12; step++) {
      const angle = closedAngle + delta * step / 12;
      arc.push([
        hinge[0] + Math.cos(angle) * radius,
        hinge[1] + Math.sin(angle) * radius
      ]);
    }
    addLine(arc);
  });

  group.add(symbols);
}

function renderDoors(parentGroup, factor, doors) {
  const doorLeaves = new THREE.Group();
  doorLeaves.name = 'doorLeaves';
  parentGroup.add(doorLeaves);
  const actuators = [];
  const addMesh = (parent, geometry, meshMaterial, position) => {
    const mesh = new THREE.Mesh(geometry, meshMaterial);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = meshMaterial !== windowGlassMaterial;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const toWorldX = x => (x - factor.ox) / factor.s;
  const toWorldZ = z => (z - factor.oy) / factor.s;

  doors.forEach(door => {
    const horizontal = door.axis === 'horizontal';
    const openingWidth = door.width / factor.s;
    const leafWidth = (door.leafWidth || door.width) / factor.s;
    const sidePanelWidth = door.sideGlassPanel ? openingWidth - leafWidth : 0;
    const doorHeight = door.height || (door.sliding ? 2.2 : 2.05);

    if (door.sliding) {
      const panelWidth = openingWidth / 2;
      const frameWidth = .035;
      const track = new THREE.Group();
      track.userData.garageAccess = Boolean(door.garageAccess);
      track.position.set(toWorldX(door.start), 0, toWorldZ(door.fixed));
      doorLeaves.add(track);

      const createPanel = (centerX, trackOffset) => {
        const panel = new THREE.Group();
        panel.position.set(centerX, 0, trackOffset);
        track.add(panel);
        addMesh(panel, new THREE.BoxGeometry(panelWidth - frameWidth * 2, doorHeight - frameWidth * 2, .012),
          windowGlassMaterial, [0, doorHeight / 2, 0]);
        const railDepth = .04;
        const railZ = .008;
        addMesh(panel, new THREE.BoxGeometry(frameWidth, doorHeight, railDepth),
          windowFrameMaterial, [-panelWidth / 2 + frameWidth / 2, doorHeight / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(frameWidth, doorHeight, railDepth),
          windowFrameMaterial, [panelWidth / 2 - frameWidth / 2, doorHeight / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(panelWidth, frameWidth, railDepth),
          windowFrameMaterial, [0, frameWidth / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(panelWidth, frameWidth, railDepth),
          windowFrameMaterial, [0, doorHeight - frameWidth / 2, railZ]);
        addMesh(panel, new THREE.BoxGeometry(panelWidth, .025, railDepth),
          windowFrameMaterial, [0, doorHeight * .55, railZ]);
        return panel;
      };

      createPanel(panelWidth / 2, .012);
      const movingPanel = createPanel(panelWidth * 1.5, -.012);
      addMesh(track, new THREE.BoxGeometry(openingWidth, .025, .08),
        doorTrackMaterial, [openingWidth / 2, .025, 0]);
      actuators.push(amount => {
        movingPanel.position.x = panelWidth * 1.5 - panelWidth * amount;
      });
      return;
    }

    const hingeAtStart = door.hinge !== 'end';
    const hingeSign = hingeAtStart ? 1 : -1;
    const hingeX = horizontal
      ? (hingeAtStart ? door.start : door.start + door.width)
      : door.fixed;
    const hingeZ = horizontal
      ? door.fixed
      : (hingeAtStart ? door.start : door.start + door.width);
    const pivot = new THREE.Group();
    pivot.userData.garageAccess = Boolean(door.garageAccess);
    pivot.position.set(toWorldX(hingeX), 0, toWorldZ(hingeZ));
    doorLeaves.add(pivot);

    const thickness = .045;
    const leafCenterX = hingeSign * leafWidth / 2;
    if (door.glazed) {
      const frameWidth = .045;
      const frameDepth = .04;
      addMesh(pivot, new THREE.BoxGeometry(
        leafWidth - frameWidth * 2,
        doorHeight - frameWidth * 2,
        .012
      ), windowGlassMaterial, [leafCenterX, doorHeight / 2, 0]);
      [-1, 1].forEach(side => {
        addMesh(pivot, new THREE.BoxGeometry(frameWidth, doorHeight, frameDepth),
          windowFrameMaterial, [leafCenterX + side * (leafWidth / 2 - frameWidth / 2), doorHeight / 2, 0]);
      });
      [frameWidth / 2, doorHeight - frameWidth / 2].forEach(frameY => {
        addMesh(pivot, new THREE.BoxGeometry(leafWidth, frameWidth, frameDepth),
          windowFrameMaterial, [leafCenterX, frameY, 0]);
      });
    } else {
      addMesh(pivot, new THREE.BoxGeometry(leafWidth, doorHeight, thickness),
        doorLeafMaterial, [leafCenterX, doorHeight / 2, 0]);
    }

    if (sidePanelWidth > .02) {
      const frameWidth = .05;
      const frameDepth = .045;
      const panelCenterX = hingeSign * (leafWidth + sidePanelWidth / 2);
      const glassWidth = Math.max(.02, sidePanelWidth - frameWidth * 2);
      addMesh(pivot, new THREE.BoxGeometry(
        glassWidth,
        doorHeight - frameWidth * 2,
        .012
      ), windowGlassMaterial, [panelCenterX, doorHeight / 2, 0]);
      [leafWidth + frameWidth / 2, openingWidth - frameWidth / 2].forEach(x => {
        addMesh(pivot, new THREE.BoxGeometry(frameWidth, doorHeight, frameDepth),
          windowFrameMaterial, [hingeSign * x, doorHeight / 2, 0]);
      });
      [frameWidth / 2, doorHeight - frameWidth / 2].forEach(frameY => {
        addMesh(pivot, new THREE.BoxGeometry(glassWidth, frameWidth, frameDepth),
          windowFrameMaterial, [panelCenterX, frameY, 0]);
      });
    }

    [-1, 1].forEach(face => {
      if (!door.glazed) {
        [0.52, 1.32].forEach(panelY => {
          addMesh(pivot, new THREE.BoxGeometry(leafWidth * .66, .46, .008),
            doorPanelMaterial, [leafCenterX, panelY, face * (thickness / 2 + .004)]);
        });
      }
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), doorHandleMaterial);
      knob.position.set(hingeSign * (leafWidth - .085), .96, face * (thickness / 2 + .02));
      pivot.add(knob);
    });

    const baseAngle = horizontal ? 0 : -Math.PI / 2;
    const openingSign = horizontal ? -door.swing * hingeSign : door.swing * hingeSign;
    actuators.push(amount => {
      pivot.rotation.y = baseAngle + openingSign * amount * Math.PI / 2;
    });
  });

  return actuators;
}

function renderStairs() {
  const stairMaterial = material(HAUS_THEME.oak.surface);
  const riserMaterial = material(HAUS_THEME.walls.interior);
  const treadThickness = config.stairs.treadThickness;
  const count = config.stairs.steps;
  const { leftStartX, runWidth, rightStartX, endX } = config.stairs;
  const riserDepth = 3;
  const y0 = 418;
  const y1 = 210;
  const dy = (y0 - y1) / count;
  for (let i = 0; i < count; i++) {
    const top = y0 - dy * (i + 1);
    const treadHeight = config.stairs.height * (i + 1) / count;
    const previousHeight = config.stairs.height * i / count;
    box(stairGroup, F.ground, leftStartX, top, leftStartX + runWidth, top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    box(stairGroup, F.ground, leftStartX, top + dy - riserDepth, leftStartX + runWidth, top + dy,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
  box(stairGroup, F.ground, leftStartX, 158, endX, y1, config.stairs.height - treadThickness, config.stairs.height, stairMaterial);
  for (let i = 0; i < count; i++) {
    const top = y1 + dy * i;
    const treadHeight = config.stairs.height + config.stairs.height * (i + 1) / count;
    const previousHeight = config.stairs.height + config.stairs.height * i / count;
    box(stairGroup, F.ground, rightStartX, top, endX, top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    box(stairGroup, F.ground, rightStartX, top, endX, top + riserDepth,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
}

renderFloors(groundGroup, F.ground, config.floors.ground, .1);
renderWallFloors(groundGroup, F.ground, config.walls.ground, config.floors.ground, .1);
renderFurniture(groundGroup, F.ground, config.furniture.ground);
config.labels.ground.forEach(item => groundGroup.add(makeLabel(item.text, F.ground, item.x, item.y, item.sub)));
config.walls.ground.forEach(spec => renderWall(groundGroup, F.ground, spec));
const garageAccessDoorConfig = config.doors.ground.find(door => door.garageAccess);
if (!garageAccessDoorConfig) throw new Error('Die Garagentür zum HWR ist nicht konfiguriert.');
const garageAccessWall = config.walls.ground.find(spec =>
  spec.openings && spec.openings.some(opening =>
    opening.start === garageAccessDoorConfig.start && opening.width === garageAccessDoorConfig.width
  )
);
if (!garageAccessWall) throw new Error('Die Wandöffnung der Garagentür zum HWR ist nicht konfiguriert.');
const garageAccessWallClosure = box(
  groundGroup,
  F.ground,
  garageAccessDoorConfig.start,
  garageAccessWall.y,
  garageAccessDoorConfig.start + garageAccessDoorConfig.width,
  garageAccessWall.y + garageAccessWall.depth,
  0,
  garageAccessDoorConfig.height,
  exteriorWallSurfaces({ ...garageAccessWall, outer: true })
);
garageAccessWallClosure.name = 'garageAccessWallClosure';
garageAccessWallClosure.userData.garageClosure = true;
garageAccessWallClosure.visible = !activeVariant.garage.enabled;
renderWindows(groundGroup, F.ground, config.windows.ground);
renderWindowPlanMarks(groundGroup, F.ground, config.windows.ground, outlines.ground, .12);
renderDimensions(groundGroup, F.ground, config.labels.ground, outlines.ground);
renderDoorSymbols(groundGroup, F.ground, config.doors.ground, .12);
groundDoorActuators = renderDoors(groundGroup, F.ground, config.doors.ground);
renderStairs();

const groundCeilingGroup = new THREE.Group();
groundCeilingGroup.name = 'groundCeiling';
groundCeilingGroup.position.y = F.upper.y;
const ceilingAreas = [
  ...config.floors.upper,
  ...config.walls.upperOuter,
  ...config.walls.upperInner,
];
const ceilingXCoordinates = [...new Set(
  ceilingAreas.flatMap(area => [area.x, area.x + area.width])
)].sort((a, b) => a - b);
for (let index = 0; index < ceilingXCoordinates.length - 1; index++) {
  const x0 = ceilingXCoordinates[index];
  const x1 = ceilingXCoordinates[index + 1];
  const intervals = ceilingAreas
    .filter(area => area.x < x1 && area.x + area.width > x0)
    .map(area => [area.y, area.y + area.depth])
    .sort((a, b) => a[0] - b[0]);
  const mergedIntervals = [];
  intervals.forEach(([start, end]) => {
    const previous = mergedIntervals[mergedIntervals.length - 1];
    if (previous && start <= previous[1]) {
      previous[1] = Math.max(previous[1], end);
    } else {
      mergedIntervals.push([start, end]);
    }
  });
  mergedIntervals.forEach(([y0, y1]) => {
    box(groundCeilingGroup, F.upper, x0, y0, x1, y1, -.2, 0, wallMaterial);
  });
}
houseRoot.add(groundCeilingGroup);

const cellarConfig = config.siteFeatures.cellar;
const cellarGroup = new THREE.Group();
cellarGroup.name = 'cellar';
cellarGroup.position.y = -cellarConfig.depth;
houseRoot.add(cellarGroup);
const cellarFloorMaterial = material(HAUS_THEME.neutrals.stone, .94);
box(
  cellarGroup,
  F.ground,
  28,
  112,
  1135,
  1422,
  -cellarConfig.floorThickness,
  0,
  cellarFloorMaterial
);
const cellarOuterWalls = config.walls.ground
  .filter(wall => wall.outer)
  .map(wall => {
    const horizontal = wall.width > wall.depth;
    const openings = cellarConfig.windows
      .filter(window => (
        window.x + window.width >= wall.x &&
        window.x <= wall.x + wall.width &&
        window.y + window.depth >= wall.y &&
        window.y <= wall.y + wall.depth
      ))
      .map(window => ({
        start: horizontal ? window.x : window.y,
        width: horizontal ? window.width : window.depth,
        bottom: window.sill,
        top: window.sill + window.height,
      }));
    return { ...wall, height: cellarConfig.depth, openings };
  });
cellarOuterWalls.forEach(wall => renderWall(cellarGroup, F.ground, wall));
config.walls.ground
  .filter(wall => !wall.outer)
  .forEach(wall => renderWall(cellarGroup, F.ground, { ...wall, height: cellarConfig.depth }));
renderWindows(cellarGroup, F.ground, cellarConfig.windows);
renderWindowPlanMarks(cellarGroup, F.ground, cellarConfig.windows, outlines.ground, .12);
cellarGroup.visible = activeVariant.cellar.enabled;

function buildUpper() {
  upperGroup.children.slice().forEach(child => upperGroup.remove(child));
  renderFloors(upperGroup, F.upper, config.floors.upper, .2);
  renderWallFloors(upperGroup, F.upper, [...config.walls.upperOuter, ...config.walls.upperInner], config.floors.upper, .2);
  renderFurniture(upperGroup, F.upper, config.furniture.upper);
  config.labels.upper.forEach(item => upperGroup.add(makeLabel(item.text, F.upper, item.x, item.y, item.sub)));
  config.walls.upperOuter.forEach(spec => renderWall(upperGroup, F.upper, spec));
  config.walls.upperInner.forEach(spec => renderWall(upperGroup, F.upper, spec));
  renderWindows(upperGroup, F.upper, config.windows.upper);
  renderWindowPlanMarks(upperGroup, F.upper, config.windows.upper, outlines.upper, .22);
  renderDimensions(upperGroup, F.upper, config.labels.upper, outlines.upper);
  renderDoorSymbols(upperGroup, F.upper, config.doors.upper, .22);
  upperDoorActuators = renderDoors(upperGroup, F.upper, config.doors.upper);
  applyDoorOpening();

  const ceilingConfig = config.ceiling;
  const roofConfig = config.roof;
  const roofLength = plot.houseLength + roofConfig.overhang * 2;
  const angle = Math.atan(roofTan);
  const halfWidth = roofConfig.width / 2;
  const ceilingLength = halfWidth / Math.cos(angle);
  const ceilingCenterY = knee + roofConfig.width / 4 * roofTan +
    roofConfig.ridgeHeightOffset -
    (roofConfig.thickness / 2 + ceilingConfig.thickness / 2 + .02) * Math.cos(angle);
  const ceiling = new THREE.Group();
  ceiling.name = 'ceiling';
  [
    [roofConfig.width / 4, angle],
    [roofConfig.width * .75, -angle],
  ].forEach(([x, rotation]) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(
        ceilingLength,
        ceilingConfig.thickness,
        roofLength - 2 * roofConfig.overhang
      ),
      wallMaterial
    );
    panel.position.set(x, ceilingCenterY, plot.houseLength / 2);
    panel.rotation.z = rotation;
    panel.receiveShadow = true;
    ceiling.add(panel);
  });
  ceiling.visible = state.roof;
  upperGroup.add(ceiling);
  const atticCeiling = box(
    upperGroup,
    F.upper,
    ceilingConfig.x,
    ceilingConfig.y,
    ceilingConfig.x + ceilingConfig.width,
    ceilingConfig.y + ceilingConfig.depth,
    ceilingConfig.height,
    ceilingConfig.height + ceilingConfig.thickness,
    wallMaterial
  );
  atticCeiling.name = 'atticCeiling';
  atticCeiling.visible = false;

  const length = (roofConfig.width / 2 + roofConfig.overhang) / Math.cos(angle);
  const centerY = knee + (roofConfig.width / 2 - roofConfig.overhang) * roofTan / 2 + roofConfig.ridgeHeightOffset;
  const centerX = (roofConfig.width / 2 - roofConfig.overhang) / 2;
  const roof = new THREE.Group();
  roof.name = 'roof';
  [[centerX, angle], [roofConfig.width - centerX, -angle]].forEach(([x, rotation]) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(length, roofConfig.thickness, roofLength),
      roofMaterial
    );
    mesh.position.set(x, centerY, plot.houseLength / 2);
    mesh.rotation.z = rotation;
    roof.add(mesh);
  });
  roof.visible = state.roof;
  upperGroup.add(roof);
  applyLabels();
}
