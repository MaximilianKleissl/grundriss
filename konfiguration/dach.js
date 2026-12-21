window.HAUS_KONFIGURATION.roof = {
  width: 8.5,
  overhang: 0.6,
  thickness: 0.14,
  ridgeHeightOffset: 0.05,
  material: HAUS_THEME.walls.roof,
};
window.HAUS_KONFIGURATION.ceiling = {
  x: upperOuterLeftX + outerWallThickness,
  y: upperOuterTopY + outerWallThickness,
  width: upperInnerRightX - (upperOuterLeftX + outerWallThickness),
  depth: upperInnerBottomY - (upperOuterTopY + outerWallThickness),
  height: 2.5,
  thickness: 0.02,
};
