// Wall rendering: segments walls around openings, applies roof-height caps.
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
    for (let position = start + 0.24; position < end; position += 0.24) points.push(position);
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
        ? center - factor.ox
        : x + width / 2 - factor.ox;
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
