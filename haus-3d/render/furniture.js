// Furniture dispatcher: builds each configured row via furnitureBuilders.
function renderFurniture(parentGroup, factor, rows) {
  rows.forEach(row => {
    const group = new THREE.Group();
    parentGroup.add(group);
    const { width, depth, height, type = 'box' } = row;
    if (!row.name) {
      throw new Error(`Möbel ohne Namen konfiguriert: type '${type}' bei x=${row.x}, y=${row.y}`);
    }
    const swap = row.rotation === 90 || row.rotation === 270;
    group.userData.info = `${row.name}: ${fmt(swap ? depth : width)} × ${fmt(swap ? width : depth)} m, Höhe ${fmt(height - (row.baseHeight || 0))} m`;
    if (row.variant) {
      group.userData.variantCategory = row.variant.category;
      group.userData.variantId = row.variant.id;
    }
    (furnitureBuilders[type] ?? buildBox)(row, createFurnitureTools(row, group, factor));
  });
}
