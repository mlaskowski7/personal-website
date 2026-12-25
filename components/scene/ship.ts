import * as THREE from "three";
import { createDecalTexture } from "./codeTexture";
import type { ScenePalette } from "./palette";

type Point = [number, number, number];
type Face = [Point, Point, Point];

const ENGINE_Z = 0.46;
const ENGINE_X = -2.05;
const WING_TOP = 0.06;

const mirror = ([x, y, z]: Point): Point => [x, y, -z];
const mirrorFace = ([a, b, c]: Face): Face => [mirror(a), mirror(c), mirror(b)];
const quad = (a: Point, b: Point, c: Point, d: Point): Face[] => [
  [a, b, c],
  [a, c, d],
];

const facets = (faces: Face[]): THREE.BufferGeometry => {
  const geometry = new THREE.BufferGeometry();
  const all = [...faces, ...faces.map(mirrorFace)];
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(all.flat(2), 3));
  geometry.computeVertexNormals();
  return geometry;
};

const NOSE: Point = [3.5, -0.05, 0];
const CANOPY_FRONT: Point = [1.75, 0.27, 0];
const SPINE_REAR: Point = [-2, 0.42, 0];
const SIDE_FRONT: Point = [1.3, 0, 0.42];
const SIDE_MIDDLE: Point = [-0.3, 0.02, 0.78];
const SIDE_REAR: Point = [-2, 0.02, 0.86];
const SHOULDER_FRONT: Point = [0.9, 0.34, 0.24];
const SHOULDER_REAR: Point = [-2, 0.42, 0.42];
const BELLY_FRONT: Point = [1.2, -0.26, 0];
const BELLY_REAR: Point = [-1.9, -0.34, 0];
const CANOPY_TOP: Point = [0.75, 0.66, 0];
const CANOPY_REAR: Point = [-0.7, 0.42, 0];
const WING_ROOT_FRONT: Point = [0.55, WING_TOP, 0.58];
const WING_TIP_FRONT: Point = [-1.75, WING_TOP, 2.85];
const WING_TIP_REAR: Point = [-2.55, WING_TOP, 2.95];
const WING_NOTCH: Point = [-1.55, WING_TOP, 1.35];
const WING_ROOT_REAR: Point = [-1.9, WING_TOP, 0.8];
const FIN_FRONT: Point = [-0.95, 0.38, 0.46];
const FIN_REAR: Point = [-2.05, 0.38, 0.5];
const FIN_TIP_FRONT: Point = [-2.05, 1.25, 0.95];
const FIN_TIP_REAR: Point = [-2.5, 1.3, 0.98];

const lower = ([x, y, z]: Point): Point => [x, y - 0.12, z];

const HULL_FACES: Face[] = [
  [NOSE, CANOPY_FRONT, SHOULDER_FRONT],
  [NOSE, SHOULDER_FRONT, SIDE_FRONT],
  [CANOPY_FRONT, CANOPY_REAR, SHOULDER_FRONT],
  ...quad(SHOULDER_FRONT, CANOPY_REAR, SPINE_REAR, SHOULDER_REAR),
  ...quad(SIDE_FRONT, SHOULDER_FRONT, SHOULDER_REAR, SIDE_MIDDLE),
  [SIDE_MIDDLE, SHOULDER_REAR, SIDE_REAR],
  [NOSE, SIDE_FRONT, BELLY_FRONT],
  ...quad(BELLY_FRONT, SIDE_FRONT, SIDE_MIDDLE, BELLY_REAR),
  [BELLY_REAR, SIDE_MIDDLE, SIDE_REAR],
  ...quad(SPINE_REAR, BELLY_REAR, SIDE_REAR, SHOULDER_REAR),
];

const WING_OUTLINE = [WING_ROOT_FRONT, WING_TIP_FRONT, WING_TIP_REAR, WING_NOTCH, WING_ROOT_REAR];
const WING_FACES: Face[] = [
  [WING_ROOT_FRONT, WING_NOTCH, WING_TIP_FRONT],
  [WING_TIP_FRONT, WING_NOTCH, WING_TIP_REAR],
  [WING_ROOT_FRONT, WING_ROOT_REAR, WING_NOTCH],
];
const wingSides = WING_OUTLINE.flatMap((point, index) => {
  const next = WING_OUTLINE[(index + 1) % WING_OUTLINE.length];
  return quad(point, next, lower(next), lower(point));
});

const CANOPY_FACES: Face[] = [
  [CANOPY_FRONT, CANOPY_TOP, SHOULDER_FRONT],
  [CANOPY_TOP, CANOPY_REAR, SHOULDER_FRONT],
];

const GLOWING_EDGES: [Point, Point][] = [
  [WING_ROOT_FRONT, WING_TIP_FRONT],
  [WING_TIP_FRONT, WING_TIP_REAR],
  [NOSE, SIDE_FRONT],
  [FIN_FRONT, FIN_TIP_FRONT],
  [FIN_TIP_FRONT, FIN_TIP_REAR],
];

const edgeGeometry = (from: Point, to: Point): THREE.BufferGeometry => {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  return new THREE.TubeGeometry(new THREE.LineCurve3(start, end), 1, 0.03, 5);
};

export interface Ship {
  group: THREE.Group;
  /** engine positions in the space of the group */
  engines: THREE.Vector3[];
  applyPalette: (palette: ScenePalette) => void;
  /** thrust from 0 to 1 */
  animate: (elapsed: number, thrust: number) => void;
  dispose: () => void;
}

export const createShip = (): Ship => {
  const group = new THREE.Group();
  const hull = new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.35, flatShading: true, side: THREE.DoubleSide });
  const wing = hull.clone();
  const canopy = new THREE.MeshStandardMaterial({ roughness: 0.08, metalness: 0.2, flatShading: true, side: THREE.DoubleSide });
  const edge = new THREE.MeshBasicMaterial({ fog: false });
  const nozzle = new THREE.MeshStandardMaterial({ color: 0x14172a, roughness: 0.5, metalness: 0.6 });
  const flame = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0.8 });
  const core = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const decalTexture = createDecalTexture("</>");
  const decal = new THREE.MeshBasicMaterial({ map: decalTexture, transparent: true, depthWrite: false });

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group): THREE.Mesh => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  add(facets(HULL_FACES), hull);
  add(facets([...WING_FACES, ...WING_FACES.map((face): Face => [lower(face[0]), lower(face[2]), lower(face[1])]), ...wingSides]), wing);
  add(facets(quad(FIN_FRONT, FIN_TIP_FRONT, FIN_TIP_REAR, FIN_REAR)), wing);
  add(facets(CANOPY_FACES), canopy);
  GLOWING_EDGES.forEach(([from, to]) => {
    add(edgeGeometry(from, to), edge);
    add(edgeGeometry(mirror(from), mirror(to)), edge);
  });

  const sign = add(new THREE.PlaneGeometry(1.15, 0.58), decal);
  sign.castShadow = false;
  sign.rotation.x = -Math.PI / 2;
  sign.position.set(-0.98, WING_TOP + 0.015, 1.35);

  const engines = [ENGINE_Z, -ENGINE_Z].map((z) => new THREE.Vector3(ENGINE_X - 0.25, 0.06, z));
  const flames = engines.map(({ y, z }) => {
    add(new THREE.CylinderGeometry(0.27, 0.32, 0.5, 8).rotateZ(Math.PI / 2), nozzle).position.set(ENGINE_X, y, z);
    const burner = new THREE.Group();
    burner.position.set(ENGINE_X - 0.24, y, z);
    group.add(burner);
    add(new THREE.ConeGeometry(0.24, 1.5, 12).rotateZ(Math.PI / 2).translate(-0.75, 0, 0), flame, burner).castShadow = false;
    add(new THREE.ConeGeometry(0.14, 0.8, 12).rotateZ(Math.PI / 2).translate(-0.4, 0, 0), core, burner).castShadow = false;
    return burner;
  });
  const glow = new THREE.PointLight(0xffffff, 20, 12);
  glow.position.set(ENGINE_X - 1, 0, 0);
  group.add(glow);

  return {
    group,
    engines,
    applyPalette: (palette) => {
      hull.color.set(palette.hull);
      wing.color.set(palette.wing);
      canopy.color.set(palette.canopy);
      edge.color.set(palette.glow);
      flame.color.set(palette.glow);
      decal.color.set(palette.glow);
      glow.color.set(palette.glow);
    },
    animate: (elapsed, thrust) => {
      const flicker = 1 + Math.sin(elapsed * 47) * 0.1 + Math.sin(elapsed * 31) * 0.07;
      flames.forEach((burner) => burner.scale.set((0.55 + thrust * 0.35) * flicker, 1, 1));
      glow.intensity = (16 + thrust * 40) * flicker;
    },
    dispose: () => {
      decalTexture.dispose();
      [hull, wing, canopy, edge, nozzle, flame, core, decal].forEach((material) => material.dispose());
    },
  };
};
