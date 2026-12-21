// Furniture dispatcher: builds each configured row via furnitureBuilders.
function renderFurniture(parentGroup, factor, rows) {
  rows.forEach(row => {
    const group = new THREE.Group();
    parentGroup.add(group);
    const { width, depth, height, type = 'box' } = row;
    const swap = row.rotation === 90 || row.rotation === 270;
    group.userData.info = `${row.name || typeNames[type] || 'Möbel'}: ${fmt(swap ? depth : width)} × ${fmt(swap ? width : depth)} m, Höhe ${fmt(height - (row.baseHeight || 0))} m`;
    if (row.variant) {
      group.userData.variantCategory = row.variant.category;
      group.userData.variantId = row.variant.id;
    }
    (furnitureBuilders[type] ?? buildBox)(row, createFurnitureTools(row, group, factor));
  });
}
