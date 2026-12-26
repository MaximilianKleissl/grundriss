import * as THREE from 'three';
import { box, fmt } from './primitives';
import { windowFrameMaterial, windowGlassMaterial } from '../materials';
import type { WindowRow } from '../types';
// Windows: glazed units with frames, plus plan-view marks and spec labels.
export const windowPlanMaterial = new THREE.MeshBasicMaterial({
  color: 0x121517,
  depthTest: false,
  depthWrite: false
});
export const fixedWindowPlanMaterial = new THREE.MeshBasicMaterial({
  color: 0x1f5f8b,
  depthTest: false,
  depthWrite: false
});

export function renderWindows(group: THREE.Group, windows: WindowRow[], tag = ''): void {
  windows.forEach((window, index) => {
    const { x, y, width, depth, sill, height } = window;
    const horizontal = width >= depth;
    const windowGroup = new THREE.Group();
    group.add(windowGroup);
    const span = horizontal ? width : depth;
    const base = window.fixed === true ? 'Festverglasung' : 'Fenster';
    windowGroup.userData.info = `${window.name || `${base} ${tag} ${index + 1}`}: ${fmt(span)} × ${fmt(height)} m`;
    const frameWidth = 0.032;
    const glassDepth = 0.016;
    const head = sill + height;

    if (horizontal) {
      const centerY = y + depth / 2;
      box(windowGroup, x + frameWidth, centerY - glassDepth / 2, x + width - frameWidth, centerY + glassDepth / 2, sill + .05, head - .05, windowGlassMaterial);
      box(windowGroup, x, y, x + frameWidth, y + depth, sill, head, windowFrameMaterial);
      box(windowGroup, x + width - frameWidth, y, x + width, y + depth, sill, head, windowFrameMaterial);
      box(windowGroup, x, y, x + width, y + depth, sill, sill + .05, windowFrameMaterial);
      box(windowGroup, x, y, x + width, y + depth, head - .05, head, windowFrameMaterial);
      if (width > 1.18) box(windowGroup, x + width / 2 - 0.016, y, x + width / 2 + 0.016, y + depth, sill, head, windowFrameMaterial);
    } else {
      const centerX = x + width / 2;
      box(windowGroup, centerX - glassDepth / 2, y + frameWidth, centerX + glassDepth / 2, y + depth - frameWidth, sill + .05, head - .05, windowGlassMaterial);
      box(windowGroup, x, y, x + width, y + frameWidth, sill, head, windowFrameMaterial);
      box(windowGroup, x, y + depth - frameWidth, x + width, y + depth, sill, head, windowFrameMaterial);
      box(windowGroup, x, y, x + width, y + depth, sill, sill + .05, windowFrameMaterial);
      box(windowGroup, x, y, x + width, y + depth, head - .05, head, windowFrameMaterial);
      if (depth > 1.18) box(windowGroup, x, y + depth / 2 - 0.016, x + width, y + depth / 2 + 0.016, sill, head, windowFrameMaterial);
    }
  });
}

export function renderWindowPlanMarks(group: THREE.Group, windows: WindowRow[], planOutline: number[], elevation: number): void {
  const marks = new THREE.Group();
  marks.name = 'windowPlanMarks';
  marks.visible = false;
  const planMidX = (planOutline[0] + planOutline[2]) / 2;
  const planMidY = (planOutline[1] + planOutline[3]) / 2;
  const labelScale = 2.5;
  const labelCanvasWidth = 896;
  const labelCanvasHeight = 384;
  const labelWidth = labelScale;
  const labelHeight = labelScale * labelCanvasHeight / labelCanvasWidth;

  const addStroke = (x: number, y: number, length: number, horizontal: boolean, meshMaterial: THREE.Material): void => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(horizontal ? length : .025, .012, horizontal ? .025 : length),
      meshMaterial
    );
    mesh.position.set(x , elevation, y );
    mesh.renderOrder = 10;
    marks.add(mesh);
  };

  const createLabel = (width: number, height: number, sill: number, fixed: boolean): THREE.Sprite => {
    const canvas = document.createElement('canvas');
    canvas.width = labelCanvasWidth;
    canvas.height = labelCanvasHeight;
    const c = canvas.getContext('2d')!;
    c.lineJoin = 'round';
    c.lineWidth = 9;
    c.strokeStyle = 'rgba(255,255,255,.94)';
    const format = (value: number): string => Number.isFinite(value) ? fmt(value) : '?';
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
    const drawStatus = (text: string, x: number, color: string): void => {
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
      addStroke(centerX, window.y + 0.12, span, true, planMaterial);
      addStroke(centerX, window.y + window.depth - 0.12, span, true, planMaterial);
    } else {
      addStroke(window.x + 0.12, centerY, span, false, planMaterial);
      addStroke(window.x + window.width - 0.12, centerY, span, false, planMaterial);
    }

    const label = createLabel(
      span,
      window.height,
      window.sill,
      fixed
    );
    const outside = horizontal
      ? (centerY < planMidY ? -1 : 1)
      : (centerX < planMidX ? -1 : 1);
    const labelX = horizontal
      ? centerX
      : centerX + outside * (window.width / 2 + labelWidth / 2 + 0.11);
    const labelY = horizontal
      ? centerY + outside * (window.depth / 2 + labelHeight / 2 + 0.11)
      : centerY;
    label.position.set(
      labelX ,
      elevation,
      labelY 
    );
    marks.add(label);
  });
  group.add(marks);
}
