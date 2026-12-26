import * as THREE from 'three';
import { doorHandleMaterial, doorLeafMaterial, doorPanelMaterial, doorTrackMaterial, doorWoodMaterial, doorWoodTrimMaterial, windowFrameMaterial, windowGlassMaterial } from '../materials';
import { fmt } from './primitives';
import type { DoorRow } from '../types';
// Doors: plan symbols, hinged/sliding leaves with frames, handles, actuators.
export const doorSymbolMaterial = new THREE.MeshBasicMaterial({
  color: 0x1f2429,
  depthTest: false,
  depthWrite: false
});

export function renderDoorSymbols(group: THREE.Group, doors: DoorRow[], elevation: number): void {
  const symbols = new THREE.Group();
  symbols.name = 'doorSymbols';
  symbols.visible = false;
  const toWorld = ([x, z]: [number, number]): THREE.Vector3 => new THREE.Vector3(
    x,
    elevation,
    z 
  );
  doors.forEach(door => {
    const doorSymbol = new THREE.Group();
    symbols.add(doorSymbol);
    const addLine = (points: Array<[number, number]>) => {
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
        addLine([[start, door.fixed - 0.016], [middle, door.fixed - 0.016]]);
        addLine([[middle, door.fixed + 0.016], [start + width, door.fixed + 0.016]]);
        addLine([[middle, door.fixed - 0.016], [middle, door.fixed + 0.016]]);
      } else {
        addLine([[door.fixed - 0.016, start], [door.fixed - 0.016, middle]]);
        addLine([[door.fixed + 0.016, middle], [door.fixed + 0.016, start + width]]);
        addLine([[door.fixed - 0.016, middle], [door.fixed + 0.016, middle]]);
      }
      return;
    }

    const hingeAtStart = door.hinge !== 'end';
    const swing = door.swing!;
    const hinge: [number, number] = horizontal
      ? [hingeAtStart ? start : start + width, door.fixed]
      : [door.fixed, hingeAtStart ? start : start + width];
    const closedAngle = horizontal
      ? (hingeAtStart ? 0 : Math.PI)
      : (hingeAtStart ? Math.PI / 2 : -Math.PI / 2);
    const openAngle = horizontal
      ? (swing > 0 ? Math.PI / 2 : -Math.PI / 2)
      : (swing > 0 ? 0 : Math.PI);
    const radius = width;
    addLine([hinge, [
      hinge[0] + Math.cos(openAngle) * radius,
      hinge[1] + Math.sin(openAngle) * radius
    ]]);

    const delta = Math.atan2(
      Math.sin(openAngle - closedAngle),
      Math.cos(openAngle - closedAngle)
    );
    const arc: Array<[number, number]> = [];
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

export function renderDoors(parentGroup: THREE.Group, doors: DoorRow[], tag = ''): Array<(amount: number) => void> {
  const doorLeaves = new THREE.Group();
  doorLeaves.name = 'doorLeaves';
  parentGroup.add(doorLeaves);
  const actuators: Array<(amount: number) => void> = [];
  const addMesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, meshMaterial: THREE.Material, position: number[]): THREE.Mesh => {
    const mesh = new THREE.Mesh(geometry, meshMaterial);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = meshMaterial !== windowGlassMaterial;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const toWorldX = (x: number): number => x;
  const toWorldZ = (z: number): number => z;

  doors.forEach((door, index) => {
    const horizontal = door.axis === 'horizontal';
    const openingWidth = door.width;
    const leafWidth = door.leafWidth || door.width;
    const sidePanelWidth = door.sideGlassPanel ? openingWidth - leafWidth : 0;
    const doorHeight = door.height || (door.sliding ? 2.2 : 2.05);
    const base = door.entrance ? 'Haustür'
      : door.terraceAccess ? 'Terrassentür'
      : door.sliding ? 'Schiebetür' : 'Tür';
    const doorName = door.name || `${base} ${tag} ${index + 1}`;
    const doorInfo = `${doorName}: ${fmt(leafWidth)} × ${fmt(doorHeight)} m`;

    if (door.sliding) {
      const panelWidth = openingWidth / 2;
      const frameWidth = .035;
      const track = new THREE.Group();
      track.userData.info = doorInfo;
      track.position.set(toWorldX(door.start), 0, toWorldZ(door.fixed));
      doorLeaves.add(track);

      const createPanel = (centerX: number, trackOffset: number): THREE.Group => {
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
    pivot.userData.info = doorInfo;
    pivot.position.set(toWorldX(hingeX), 0, toWorldZ(hingeZ));
    doorLeaves.add(pivot);

    const thickness = door.entrance ? .055 : .045;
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
    } else if (door.entrance) {
      const frameWidth = .12;
      const innerWidth = leafWidth - frameWidth * 2;
      const topRailHeight = .14;
      const bottomRailHeight = .30;
      const glassBottom = .64;
      const glassTop = doorHeight - topRailHeight - .01;
      const glassHeight = glassTop - glassBottom;
      [-1, 1].forEach(side => {
        addMesh(pivot, new THREE.BoxGeometry(frameWidth, doorHeight, thickness),
          doorWoodMaterial, [leafCenterX + side * (leafWidth / 2 - frameWidth / 2), doorHeight / 2, 0]);
      });
      addMesh(pivot, new THREE.BoxGeometry(innerWidth, topRailHeight, thickness),
        doorWoodMaterial, [leafCenterX, doorHeight - topRailHeight / 2, 0]);
      addMesh(pivot, new THREE.BoxGeometry(innerWidth, bottomRailHeight, thickness),
        doorWoodMaterial, [leafCenterX, bottomRailHeight / 2, 0]);
      addMesh(pivot, new THREE.BoxGeometry(innerWidth, glassBottom - bottomRailHeight, thickness),
        doorWoodMaterial, [leafCenterX, (bottomRailHeight + glassBottom) / 2, 0]);
      const mullionWidth = .07;
      const paneWidth = (innerWidth - mullionWidth * 2) / 3;
      const innerLeft = -innerWidth / 2;
      for (let pane = 0; pane < 3; pane++) {
        const paneCenter = innerLeft + pane * (paneWidth + mullionWidth) + paneWidth / 2;
        addMesh(pivot, new THREE.BoxGeometry(paneWidth, glassHeight, .014),
          windowGlassMaterial, [leafCenterX + paneCenter, glassBottom + glassHeight / 2, 0]);
      }
      for (let mullion = 0; mullion < 2; mullion++) {
        const mullionCenter = innerLeft + paneWidth + mullionWidth / 2 +
          mullion * (paneWidth + mullionWidth);
        addMesh(pivot, new THREE.BoxGeometry(mullionWidth, glassHeight, thickness * .72),
          doorWoodTrimMaterial, [leafCenterX + mullionCenter, glassBottom + glassHeight / 2, 0]);
      }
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
      if (!door.glazed && !door.entrance) {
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
    const openingSign = horizontal ? -door.swing! * hingeSign : door.swing! * hingeSign;
    actuators.push(amount => {
      pivot.rotation.y = baseAngle + openingSign * amount * Math.PI / 2;
    });
  });

  return actuators;
}
