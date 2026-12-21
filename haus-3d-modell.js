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
  rows.forEach(row => {
    const group = new THREE.Group();
    parentGroup.add(group);
    const { x, y, width, depth, height, type = 'box' } = row;
    const swap = row.rotation === 90 || row.rotation === 270;
    group.userData.info = `${row.name || typeNames[type] || 'Möbel'}: ${fmt((swap ? depth : width) / factor.s)} × ${fmt((swap ? width : depth) / factor.s)} m, Höhe ${fmt(height - (row.baseHeight || 0))} m`;
    if (row.variant) {
      group.userData.variantCategory = row.variant.category;
      group.userData.variantId = row.variant.id;
    }
    (furnitureBuilders[type] ?? buildBox)(row, createFurnitureTools(row, group, factor));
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
