import * as THREE from "three";
import { createScreenTexture } from "./codeTexture";
import type { ScenePalette } from "./palette";

const HULL_RADIUS = 0.72;
const SEGMENTS = 40;
const FIN_COUNT = 4;
const CURSOR_PERIOD = 1.1;

const lathe = (points: [number, number][]): THREE.LatheGeometry => {
  const geometry = new THREE.LatheGeometry(
    points.map(([along, radius]) => new THREE.Vector2(radius, along)),
    SEGMENTS
  );
  return geometry.rotateZ(-Math.PI / 2);
};

const finGeometry = (): THREE.ExtrudeGeometry => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.55, 0.5);
  shape.lineTo(0.45, 0.62);
  shape.quadraticCurveTo(-0.35, 0.95, -0.95, 1.65);
  shape.quadraticCurveTo(-1.2, 1.7, -1.18, 1.4);
  shape.quadraticCurveTo(-1.1, 0.85, -0.95, 0.45);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    bevelSegments: 2,
  });
  return geometry.translate(-0.5, 0, -0.03);
};

export interface Rocket {
  group: THREE.Group;
  applyPalette: (palette: ScenePalette) => void;
  /** thrust from 0 to 1 */
  animate: (elapsed: number, thrust: number) => void;
  dispose: () => void;
}

export const createRocket = (): Rocket => {
  const group = new THREE.Group();
  const hull = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.08 });
  const accent = new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.05 });
  const trim = new THREE.MeshStandardMaterial({ roughness: 0.4 });
  const nozzle = new THREE.MeshStandardMaterial({ color: 0x3b4163, roughness: 0.5, metalness: 0.4 });
  const outerFlame = new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.85, fog: false });
  const innerFlame = new THREE.MeshBasicMaterial({ color: 0xffe08a, fog: false });
  const screen = createScreenTexture();
  const screenMaterial = new THREE.MeshBasicMaterial({ map: screen.texture });
  let palette: ScenePalette | undefined;
  let isCursorOn = true;

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  add(lathe([[-1.6, 0.44], [-1.3, 0.6], [-0.8, 0.7], [-0.2, HULL_RADIUS], [0.6, 0.71], [1.15, 0.62]]), hull);
  add(lathe([[1.15, 0.63], [1.6, 0.5], [2.05, 0.3], [2.35, 0.12], [2.45, 0]]), accent);
  add(lathe([[1.02, 0.665], [1.1, 0.67], [1.18, 0.64]]), trim);
  add(lathe([[-1.38, 0.6], [-1.28, 0.65], [-1.16, 0.66]]), trim);
  add(lathe([[-1.95, 0.5], [-1.85, 0.46], [-1.55, 0.36]]), nozzle).material = nozzle;
  nozzle.side = THREE.DoubleSide;

  const fin = finGeometry();
  for (let index = 0; index < FIN_COUNT; index += 1) {
    add(fin, accent).rotation.x = Math.PI / 4 + (index / FIN_COUNT) * Math.PI * 2;
  }

  const screenArc = 1.15;
  const display = new THREE.CylinderGeometry(HULL_RADIUS + 0.025, HULL_RADIUS + 0.025, 1.45, 24, 1, true, -screenArc / 2, screenArc);
  display.rotateZ(-Math.PI / 2);
  const { uv, position } = display.attributes;
  for (let index = 0; index < uv.count; index += 1) {
    const angle = Math.atan2(position.getY(index), position.getZ(index));
    uv.setXY(index, position.getX(index) / 1.45 + 0.5, angle / screenArc + 0.5);
  }
  const displayMesh = new THREE.Mesh(display, screenMaterial);
  displayMesh.position.x = 0.12;
  displayMesh.rotation.x = -0.18;
  group.add(displayMesh);

  const flame = new THREE.Group();
  flame.position.x = -1.85;
  const outer = new THREE.Mesh(lathe([[-2.2, 0], [-1.3, 0.2], [-0.5, 0.36], [0, 0.3]]), outerFlame);
  const inner = new THREE.Mesh(lathe([[-1.25, 0], [-0.7, 0.13], [-0.25, 0.22], [0.05, 0.2]]), innerFlame);
  flame.add(outer, inner);
  group.add(flame);
  const glow = new THREE.PointLight(0xff8a3d, 30, 14);
  glow.position.x = -2.8;
  group.add(glow);

  return {
    group,
    applyPalette: (next) => {
      palette = next;
      hull.color.set(next.hull);
      accent.color.set(next.accent);
      trim.color.set(next.trim);
      screen.draw(next, isCursorOn);
    },
    animate: (elapsed, thrust) => {
      const flicker = 1 + Math.sin(elapsed * 47) * 0.09 + Math.sin(elapsed * 31) * 0.07;
      flame.scale.set((0.75 + thrust * 1.1) * flicker, 0.95 + thrust * 0.25, 0.95 + thrust * 0.25);
      inner.scale.x = 1 + Math.sin(elapsed * 61) * 0.14;
      glow.intensity = (24 + thrust * 50) * flicker;
      const shouldShowCursor = elapsed % CURSOR_PERIOD < CURSOR_PERIOD / 2;
      if (palette && shouldShowCursor !== isCursorOn) {
        isCursorOn = shouldShowCursor;
        screen.draw(palette, isCursorOn);
      }
    },
    dispose: () => {
      screen.texture.dispose();
      [hull, accent, trim, nozzle, outerFlame, innerFlame, screenMaterial].forEach((material) => material.dispose());
    },
  };
};
