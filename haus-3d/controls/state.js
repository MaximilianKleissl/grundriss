const state = {
  dim: false,
  roof: true,
  lab: false,
  mode: 'A',
  firstPerson: false,
  plan: false,
  zoom: 1,
  flight: false,
  flightInterior: false
};
let firstPersonYaw = 0;
let firstPersonPitch = 0;
const pressedKeys = new Set();
const firstPersonBaseFov = 75;
let pinchDistance = null;

function applyLabels() {
  siteGroup.traverse(object => {
    if (object.userData.label) object.visible = state.lab;
    if (object.userData.dim) object.visible = state.dim;
  });
}

function applyDoorOpening() {
  const amount = doorOpeningDegrees / 90;
  [...groundDoorActuators, ...upperDoorActuators].forEach(update => update(amount));
}

function setDoorOpening(degrees) {
  doorOpeningDegrees = THREE.MathUtils.clamp(degrees, 0, 90);
  document.getElementById('doorOpeningValue').textContent = String(doorOpeningDegrees);
  document.getElementById('doorOpening').value = String(doorOpeningDegrees);
  applyDoorOpening();
}

document.getElementById('doorOpening').addEventListener('input', event => {
  setDoorOpening(Number(event.target.value));
});
