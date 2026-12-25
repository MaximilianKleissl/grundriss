// Shared per-row helpers for the furniture builders and the type display names.
// Config rows are in metres; the builders keep working in the floor's plan-unit
// detail space, so createFurnitureTools converts row.x/y/width/depth once and
// every primitive converts back to metres at the box/position boundary.
const typeNames = { sofa: 'Sofa', cornerSofa: 'L-Couch', pillow: 'Dekokissen', coffeeTable: 'Couchtisch', roundCoffeeTable: 'Runder Couchtisch', diningTable: 'Esstisch', desk: 'Schreibtisch', chair: 'Stuhl', stool: 'Barhocker', armchair: 'Sessel', pouf: 'Sitzpouf', rug: 'Teppich', bookshelf: 'Bücherregal', floorLamp: 'Stehlampe', plant: 'Zimmerpflanze', curtain: 'Vorhang', seatWindowFrame: 'Sitzfenster', mediaConsole: 'TV-Sideboard', tv: 'Fernseher', island: 'Kücheninsel', tallCabinet: 'Hochschrank', wallCabinet: 'Hängeschrank', baseCabinet: 'Unterschrank', cabinet: 'Schrank', wardrobe: 'Kleiderschrank', hiddenDoor: 'Versteckte Tür (HWR)', countertop: 'Arbeitsplatte', coffeeMachine: 'Kaffeemaschine', appliance: 'Gerät', oven: 'Backofen', microwave: 'Mikrowelle', cuttingBoard: 'Schneidebrett', washer: 'Waschmaschine', bed: 'Bett', shower: 'Dusche', bathtub: 'Badewanne', toilet: 'WC', vanity: 'Waschtisch', hob: 'Kochfeld' };
typeNames.tvFeatureWall = 'TV-Akzentwand';

const wardrobeLedMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(HAUS_THEME.scene.led).convertSRGBToLinear()
});

function createFurnitureTools(row, group, factor) {
  const { height, color, accentColor } = row;
  const s = factor.s;
  const x = row.x * s;
  const y = row.y * s;
  const width = row.width * s;
  const depth = row.depth * s;
  const base = row.baseHeight || 0;
  const rotation = [90, 180, 270].includes(row.rotation) ? row.rotation : 0;
  const furnitureMaterial = (c, roughness = .72, metalness = 0) => material(c, roughness, metalness);
  const toM = v => v / s;
  const cylinder = (px, py, w, d, bottom, top, radiusTop, radiusBottom, c) => {
    const h = top - bottom;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, h, 24),
      furnitureMaterial(c)
    );
    const dx = px + w / 2 - (x + width / 2);
    const dy = py + d / 2 - (y + depth / 2);
    const [rx, ry] = rotation === 90 ? [-dy, dx]
      : rotation === 180 ? [-dx, -dy]
      : rotation === 270 ? [dy, -dx]
      : [dx, dy];
    mesh.position.set((x + width / 2 + rx) / s, bottom + h / 2, (y + depth / 2 + ry) / s);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const frontCylinder = (bottom, top, radius, c) => {
    const h = top - bottom;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, h, 24),
      furnitureMaterial(c, .34, .18)
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(
      (x + width / 2) / s,
      bottom + h / 2,
      (y + depth) / s  + .012
    );
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };
  const rawPut = (px, py, w, d, bottom, top, shade = color, meshMaterial) => {
    if (!rotation) {
      return box(group, toM(px), toM(py), toM(px + w), toM(py + d), bottom, top, meshMaterial || furnitureMaterial(shade));
    }

    const centerX = x + width / 2;
    const centerY = y + depth / 2;
    const offsetX = px + w / 2 - centerX;
    const offsetY = py + d / 2 - centerY;
    const [rx, ry, rw, rd] = rotation === 90 ? [-offsetY, offsetX, d, w] : rotation === 270 ? [offsetY, -offsetX, d, w] : [-offsetX, -offsetY, w, d];
    return box(group, toM(centerX + rx - rw / 2), toM(centerY + ry - rd / 2), toM(centerX + rx + rw / 2), toM(centerY + ry + rd / 2), bottom, top, meshMaterial || furnitureMaterial(shade));
  };
  const put = (...args) => {
    const mesh = rawPut(...args);
    if (mesh) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), edgeMaterial));
    return mesh;
  };
  const planBox = (px0, py0, px1, py1, bottom, top, meshMaterial) =>
    box(group, toM(px0), toM(py0), toM(px1), toM(py1), bottom, top, meshMaterial);

  return { row, group, factor, x, y, width, depth, height, color, accentColor, base, rotation, put, rawPut, cylinder, frontCylinder, planBox, furnitureMaterial };
}
