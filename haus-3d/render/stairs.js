// Staircase: treads and risers between ground and upper floor.
function renderStairs() {
  const stairMaterial = material(HAUS_THEME.oak.surface);
  const riserMaterial = material(HAUS_THEME.walls.interior);
  const treadThickness = config.stairs.treadThickness;
  const count = config.stairs.steps;
  const { leftStartX, runWidth, rightStartX, endX } = config.stairs;
  const riserDepth = 0.023;
  const y0 = 2.35;
  const y1 = 0.75;
  const dy = (y0 - y1) / count;
  for (let i = 0; i < count; i++) {
    const top = y0 - dy * (i + 1);
    const treadHeight = config.stairs.height * (i + 1) / count;
    const previousHeight = config.stairs.height * i / count;
    box(stairGroup, leftStartX, top, leftStartX + runWidth, top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    box(stairGroup, leftStartX, top + dy - riserDepth, leftStartX + runWidth, top + dy,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
  box(stairGroup, leftStartX, groundInnerTopY, endX, y1, config.stairs.height - treadThickness, config.stairs.height, stairMaterial);
  for (let i = 0; i < count; i++) {
    const top = y1 + dy * i;
    const treadHeight = config.stairs.height + config.stairs.height * (i + 1) / count;
    const previousHeight = config.stairs.height + config.stairs.height * i / count;
    box(stairGroup, rightStartX, top, endX, top + dy, treadHeight - treadThickness, treadHeight, stairMaterial);
    box(stairGroup, rightStartX, top, endX, top + riserDepth,
      previousHeight, treadHeight - treadThickness, riserMaterial);
  }
}
