const beachVolleyballConfig = config.siteFeatures.beachVolleyball;
const beachVolleyballGroup = new THREE.Group();
beachVolleyballGroup.name = 'beachVolleyball';
beachVolleyballGroup.position.set(
  beachVolleyballConfig.x,
  plot.slope * beachVolleyballConfig.z + .02,
  beachVolleyballConfig.z
);
beachVolleyballGroup.rotation.x = -Math.atan(plot.slope);
beachVolleyballGroup.visible = activeVariant.beachVolleyball.enabled;
gardenGroup.add(beachVolleyballGroup);
const beachCourtGroup = new THREE.Group();
beachCourtGroup.rotation.y = THREE.MathUtils.degToRad(
  beachVolleyballConfig.rotation || 0
);
beachVolleyballGroup.add(beachCourtGroup);
const beachSandMaterial = material('#e7d3a3', .96);
const beachLineMaterial = material('#f7f3e8', .85);
const beachNetMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#ecebe4').convertSRGBToLinear(),
  roughness: .9,
  transparent: true,
  opacity: .6,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const beachNetTapeMaterial = material('#f8f7f1', .7);
const beachPoleMaterial = material('#4f5a5e', .48, .32);
const beachBallMaterial = material('#f1c84a', .62);
const beachWidth = beachVolleyballConfig.width;
const beachLength = beachVolleyballConfig.length;
const beachHalfWidth = beachWidth / 2;
const beachHalfLength = beachLength / 2;
const beachSandTop = .08;
addSiteBox(
  beachCourtGroup,
  beachWidth,
  beachSandTop,
  beachLength,
  beachSandMaterial,
  0,
  beachSandTop / 2,
  0
);
const beachLineWidth = .06;
const beachLineHeight = .014;
const beachLineY = beachSandTop + beachLineHeight / 2;
[-1, 1].forEach(side => {
  addSiteBox(
    beachCourtGroup,
    beachLineWidth,
    beachLineHeight,
    beachLength,
    beachLineMaterial,
    side * (beachHalfWidth - beachLineWidth / 2),
    beachLineY,
    0
  );
  addSiteBox(
    beachCourtGroup,
    beachWidth,
    beachLineHeight,
    beachLineWidth,
    beachLineMaterial,
    0,
    beachLineY,
    side * (beachHalfLength - beachLineWidth / 2)
  );
});
[0, -3, 3].forEach(z => {
  addSiteBox(
    beachCourtGroup,
    beachWidth - beachLineWidth * 2,
    beachLineHeight,
    beachLineWidth,
    beachLineMaterial,
    0,
    beachLineY,
    z
  );
});
const beachNetWidth = beachWidth + .3;
const beachNetTop = beachVolleyballConfig.netHeight;
const beachNetHeight = .9;
const beachNetBottom = beachNetTop - beachNetHeight;
const beachPoleHeight = beachNetTop + .18;
[-1, 1].forEach(side => {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(.065, .085, beachPoleHeight, 12),
    beachPoleMaterial
  );
  pole.position.set(side * beachNetWidth / 2, beachPoleHeight / 2, 0);
  pole.castShadow = true;
  pole.receiveShadow = true;
  beachCourtGroup.add(pole);
});
const beachNet = new THREE.Mesh(
  new THREE.PlaneGeometry(beachNetWidth, beachNetHeight),
  beachNetMaterial
);
beachNet.position.set(0, beachNetBottom + beachNetHeight / 2, 0);
beachCourtGroup.add(beachNet);
[beachNetTop, beachNetBottom].forEach((y, index) => {
  addSiteBox(
    beachCourtGroup,
    beachNetWidth,
    index === 0 ? .07 : .04,
    .035,
    beachNetTapeMaterial,
    0,
    y,
    0
  );
});
const beachBall = new THREE.Mesh(
  new THREE.SphereGeometry(.19, 18, 14),
  beachBallMaterial
);
beachBall.position.set(
  -beachHalfWidth + .55,
  beachSandTop + .19,
  beachHalfLength - .7
);
beachBall.castShadow = true;
beachBall.receiveShadow = true;
beachCourtGroup.add(beachBall);

const pathLightBodyMaterial = material('#3e4848', .42, .3);
const pathLightLensMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color('#f2e7c9').convertSRGBToLinear(),
  emissive: new THREE.Color('#d7b76b').convertSRGBToLinear(),
  emissiveIntensity: .38,
  roughness: .38,
});
gardenConfig.pathLights.forEach(z => {
  const light = new THREE.Group();
  light.name = 'gardenPathLight';
  light.position.set(
    plotWidthAt(z) / 2 - plot.walkwayWidth - .3,
    plot.slope * z + .02,
    z
  );
  light.rotation.x = -Math.atan(plot.slope);
  gardenGroup.add(light);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(.1, .12, .07, 12),
    pathLightBodyMaterial
  );
  base.position.y = .035;
  light.add(base);
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(.035, .05, .53, 10),
    pathLightBodyMaterial
  );
  post.position.y = .33;
  light.add(post);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(.055, .07, .09, 12),
    pathLightLensMaterial
  );
  lens.position.y = .64;
  light.add(lens);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(.075, .07, .035, 12),
    pathLightBodyMaterial
  );
  cap.position.y = .702;
  light.add(cap);
});
