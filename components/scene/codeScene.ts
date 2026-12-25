import * as THREE from "three";
import type { TokenKind } from "@/lib/highlight";
import { readTheme, type Theme } from "@/lib/theme";
import { voxelsFor } from "./glyphs";

const RADIUS = 46;
const LINE_DEPTH = 1.5;
const FIRST_LINE_Z = 9;
const LINE_COUNT = 20;
const WORDS = ["{}", "</>", "=>", "();", "&&", "{}", "()", "<>", "==", "};"];
const TRAIL_LENGTH = 70;
const BASE_SPIN = 0.035;
const TOP_SPIN = 0.3;
const MAX_STEP_SECONDS = 0.05;

const TOKEN_COLORS = ["blue", "purple", "green", "orange", "cyan", "yellow", "fg", "muted", "red"] as const;

type ColorName = (typeof TOKEN_COLORS)[number];

const COLOR_BY_KIND: Record<TokenKind, ColorName> = {
  plain: "fg",
  comment: "muted",
  string: "green",
  keyword: "purple",
  number: "orange",
  function: "blue",
  type: "cyan",
  key: "cyan",
  heading: "blue",
  added: "green",
};

const COLORS: Record<Theme, Record<ColorName, number>> = {
  light: {
    blue: 0x4f86f7,
    purple: 0xa06bf0,
    green: 0x4fb35f,
    orange: 0xf08a3c,
    cyan: 0x2ba6cb,
    yellow: 0xe8b53a,
    fg: 0x6b7391,
    muted: 0xb4bbd0,
    red: 0xe5484d,
  },
  dark: {
    blue: 0x7aa2f7,
    purple: 0xbb9af7,
    green: 0x9ece6a,
    orange: 0xff9e64,
    cyan: 0x7dcfff,
    yellow: 0xe0af68,
    fg: 0xc0caf5,
    muted: 0x565f89,
    red: 0xf7768e,
  },
};

const LINE_PALETTE: ColorName[] = ["purple", "blue", "fg", "green", "cyan", "fg", "orange", "blue", "muted", "yellow"];

interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  color: ColorName;
  length: number;
  life: number;
}

export interface CodeScene {
  resize: () => void;
  refreshColors: () => void;
  setRunning: (isRunning: boolean) => void;
  /** 0 is cruising, 1 is the fastest typing the scene shows */
  setSpeed: (speed: number) => void;
  /** pointer position from -1 to 1 on both axes */
  steer: (x: number, y: number) => void;
  type: (kind: TokenKind) => void;
  stumble: () => void;
  dispose: () => void;
}

const createRandom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const hillHeight = (angle: number, z: number): number =>
  Math.sin(angle * 7 + z * 0.16) * 0.9 + Math.sin(angle * 13 - z * 0.3) * 0.5;

const readSurface = (name: string): THREE.Color => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`);
  const [red, green, blue] = value.trim().split(/\s+/).map((part) => Number(part) / 255);
  return new THREE.Color().setRGB(red, green, blue, THREE.SRGBColorSpace);
};

const createDrum = (material: THREE.Material): THREE.Mesh => {
  const depth = LINE_COUNT * LINE_DEPTH + 26;
  const geometry = new THREE.CylinderGeometry(RADIUS, RADIUS, depth, 180, 20, true);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, 0, FIRST_LINE_Z - depth / 2 + 10);
  const { position } = geometry.attributes;
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const y = position.getY(index);
    const radius = RADIUS + hillHeight(Math.atan2(y, x), position.getZ(index));
    const scale = radius / Math.hypot(x, y);
    position.setXY(index, x * scale, y * scale);
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
};

const layOutCode = (): { matrices: THREE.Matrix4[]; colors: ColorName[] } => {
  const random = createRandom(11);
  const matrices: THREE.Matrix4[] = [];
  const colors: ColorName[] = [];
  const helper = new THREE.Object3D();
  for (let line = 0; line < LINE_COUNT; line += 1) {
    const z = FIRST_LINE_Z - line * LINE_DEPTH;
    let arc = random() * 6;
    while (arc < Math.PI * 2 * RADIUS - 8) {
      const tokensInLine = 2 + Math.floor(random() * 5);
      for (let token = 0; token < tokensInLine; token += 1) {
        const length = 0.5 + random() * random() * 3.6;
        const height = 0.3 + random() * 0.22;
        const angle = (arc + length / 2) / RADIUS;
        const radius = RADIUS + hillHeight(angle, z) + height * 0.3;
        helper.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
        helper.rotation.set(0, 0, angle - Math.PI / 2);
        helper.scale.set(length, height, 0.62);
        helper.updateMatrix();
        matrices.push(helper.matrix.clone());
        colors.push(LINE_PALETTE[Math.floor(random() * LINE_PALETTE.length)]);
        arc += length + 0.38;
      }
      arc += 3 + random() * 9;
    }
  }
  return { matrices, colors };
};

const createPlane = () => {
  const plane = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ roughness: 0.55, flatShading: true });
  const wing = new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true });
  const cursor = new THREE.MeshStandardMaterial({ roughness: 0.5, flatShading: true });
  const add = (
    size: [number, number, number],
    at: [number, number, number],
    material: THREE.Material,
    tilt = 0
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...at);
    mesh.rotation.z = tilt;
    mesh.castShadow = true;
    plane.add(mesh);
    return mesh;
  };
  add([2.5, 0.72, 0.95], [0.1, 0.62, 0], body, -0.62);
  add([2.5, 0.72, 0.95], [0.1, -0.62, 0], body, 0.62);
  add([1.05, 0.16, 4.6], [0.15, 0.1, 0], wing);
  const cursorBlock = add([1.35, 0.42, 0.8], [-1.75, -1.25, 0], cursor);
  const propeller = new THREE.Group();
  propeller.position.set(1.42, 0, 0);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 0.28), cursor);
  const crossBlade = blade.clone();
  crossBlade.rotation.x = Math.PI / 2;
  propeller.add(blade, crossBlade);
  plane.add(propeller);
  return { plane, propeller, cursorBlock, materials: { body, wing, cursor } };
};

const createSky = (material: THREE.Material): { sky: THREE.Group; words: THREE.InstancedMesh } => {
  const random = createRandom(29);
  const matrices: THREE.Matrix4[] = [];
  const word = new THREE.Object3D();
  const voxel = new THREE.Object3D();
  word.add(voxel);
  WORDS.forEach((text, index) => {
    const angle = (index / WORDS.length) * Math.PI * 2 + random() * 0.25;
    const radius = RADIUS + 8.5 + random() * 5;
    word.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -13 - random() * 9);
    word.rotation.set(0, 0, angle - Math.PI / 2);
    word.scale.setScalar(0.34 + random() * 0.16);
    for (const { x, y } of voxelsFor(text)) {
      voxel.position.set(x, y, 0);
      word.updateMatrixWorld(true);
      matrices.push(voxel.matrixWorld.clone());
    }
  });
  const words = new THREE.InstancedMesh(new THREE.BoxGeometry(0.94, 0.94, 1.4), material, matrices.length);
  matrices.forEach((matrix, index) => words.setMatrixAt(index, matrix));
  const sky = new THREE.Group();
  sky.add(words);
  return { sky, words };
};

export const createCodeScene = (canvas: HTMLCanvasElement, isCentered: boolean): CodeScene => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
  const fog = new THREE.Fog(0xffffff, isCentered ? 16 : 26, isCentered ? 44 : 62);
  scene.fog = fog;

  const ambient = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.7);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-9, 20, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 1, far: 60 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  scene.add(ambient, sun);

  const world = new THREE.Group();
  world.position.y = -RADIUS;
  scene.add(world);

  const groundMaterial = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true });
  world.add(createDrum(groundMaterial));

  const blockMaterial = new THREE.MeshStandardMaterial({ roughness: 0.65 });
  const code = layOutCode();
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), blockMaterial, code.matrices.length);
  code.matrices.forEach((matrix, index) => blocks.setMatrixAt(index, matrix));
  blocks.castShadow = true;
  blocks.receiveShadow = true;
  world.add(blocks);

  const skyMaterial = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const { sky, words } = createSky(skyMaterial);
  sky.position.y = -RADIUS;
  scene.add(sky);

  const { plane, propeller, cursorBlock, materials } = createPlane();
  scene.add(plane);

  const trail = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), blockMaterial, TRAIL_LENGTH);
  trail.frustumCulled = false;
  scene.add(trail);
  const particles: (Particle | undefined)[] = Array.from({ length: TRAIL_LENGTH });
  const trailFade = isCentered ? 0.55 : 0.85;
  let nextParticle = 0;

  const colors = new Map<ColorName, THREE.Color>();
  const colorOf = (name: ColorName): THREE.Color => colors.get(name) ?? new THREE.Color();

  const restingX = () => (isCentered ? 0 : camera.aspect > 1.4 ? 9 : 1.5);
  const restingY = isCentered ? 5 : 7.2;
  let speed = 0;
  let targetSpeed = 0;
  let steerX = 0;
  let steerY = 0;
  let shake = 0;
  let emitDelay = 0;
  let elapsed = 0;
  let frame = 0;
  let lastTime = 0;

  const emit = (color: ColorName, velocity: THREE.Vector3, length = 0.5 + Math.random() * 0.6) => {
    particles[nextParticle] = {
      position: plane.position.clone().add(new THREE.Vector3(-2.4, -1.2, 0)),
      velocity,
      color,
      length,
      life: 1,
    };
    trail.setColorAt(nextParticle, colorOf(color));
    if (trail.instanceColor) trail.instanceColor.needsUpdate = true;
    nextParticle = (nextParticle + 1) % TRAIL_LENGTH;
  };

  const emitTrail = (color: ColorName) =>
    emit(color, new THREE.Vector3(-7 - speed * 14, -0.5 + Math.random(), (Math.random() - 0.5) * 1.2));

  const placeParticle = new THREE.Object3D();
  const moveParticles = (step: number) => {
    particles.forEach((particle, index) => {
      if (particle) {
        particle.life -= step * trailFade;
        particle.position.addScaledVector(particle.velocity, step);
        placeParticle.position.copy(particle.position);
      }
      const scale = particle && particle.life > 0 ? Math.min(1, particle.life * 2) : 0;
      placeParticle.scale.set((particle?.length ?? 0) * scale, 0.26 * scale, 0.26 * scale);
      placeParticle.updateMatrix();
      trail.setMatrixAt(index, placeParticle.matrix);
    });
    trail.instanceMatrix.needsUpdate = true;
  };

  const advance = (step: number) => {
    elapsed += step;
    const ease = 1 - Math.exp(-step * 3);
    speed += (targetSpeed - speed) * ease;
    shake *= Math.exp(-step * 5);
    const spin = (BASE_SPIN + TOP_SPIN * speed) * step;
    world.rotation.z += spin;
    sky.rotation.z += spin * 0.55;

    const goalX = restingX() + steerX * 1.6 + speed * 2;
    const goalY = restingY - steerY * 1.8 + speed * 1.2 + Math.sin(elapsed * 1.4) * 0.25;
    plane.position.x += (goalX - plane.position.x) * ease;
    const climb = goalY - plane.position.y;
    plane.position.y += climb * ease;
    plane.rotation.z = climb * 0.12 + Math.sin(elapsed * 42) * shake * 0.18;
    plane.rotation.x = Math.sin(elapsed * 0.9) * 0.08 - climb * 0.08 + Math.sin(elapsed * 31) * shake * 0.3;
    propeller.rotation.x += step * (14 + speed * 34);
    cursorBlock.visible = elapsed % 1.1 < 0.62;

    emitDelay -= step;
    if (emitDelay <= 0 && !isCentered) {
      emitTrail(LINE_PALETTE[Math.floor(Math.random() * LINE_PALETTE.length)]);
      emitDelay = 0.16;
    }
    moveParticles(step);
  };

  const render = () => renderer.render(scene, camera);

  const loop = (time: number) => {
    frame = requestAnimationFrame(loop);
    advance(Math.min(MAX_STEP_SECONDS, (time - lastTime) / 1000));
    lastTime = time;
    render();
  };

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.position.set(0, isCentered ? 6.6 : 10.5, isCentered ? 17 : 30);
    camera.lookAt(0, isCentered ? 4 : 7.4, 0);
    camera.updateProjectionMatrix();
    if (!frame) {
      plane.position.x = restingX();
      render();
    }
  };

  const refreshColors = () => {
    const theme = readTheme();
    const isDark = theme === "dark";
    TOKEN_COLORS.forEach((name) => colors.set(name, new THREE.Color(COLORS[theme][name])));
    const background = readSurface("bg");
    fog.color.copy(background);
    ambient.groundColor.copy(readSurface("bg3"));
    ambient.intensity = isDark ? 1.5 : 1.9;
    sun.intensity = isDark ? 1.9 : 2;
    groundMaterial.color.copy(readSurface("bg3"));
    skyMaterial.color.copy(readSurface(isDark ? "border" : "bg3"));
    materials.body.color.copy(colorOf("blue"));
    materials.wing.color.copy(colorOf("purple"));
    materials.cursor.color.copy(colorOf("orange"));
    code.colors.forEach((name, index) => blocks.setColorAt(index, colorOf(name)));
    particles.forEach((particle, index) => trail.setColorAt(index, colorOf(particle?.color ?? "fg")));
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
    if (trail.instanceColor) trail.instanceColor.needsUpdate = true;
    if (!frame) render();
  };

  const setRunning = (isRunning: boolean) => {
    if (isRunning === Boolean(frame)) return;
    if (isRunning) {
      lastTime = performance.now();
      frame = requestAnimationFrame(loop);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
  };

  plane.position.set(restingX(), restingY, 0);
  world.rotation.z = 0.4;
  moveParticles(0);
  resize();
  refreshColors();

  return {
    resize,
    refreshColors,
    setRunning,
    setSpeed: (value) => {
      targetSpeed = Math.min(1, Math.max(0, value));
    },
    steer: (x, y) => {
      steerX = x;
      steerY = y;
    },
    type: (kind) => emitTrail(COLOR_BY_KIND[kind]),
    stumble: () => {
      shake = 1;
      for (let count = 0; count < 5; count += 1) {
        emit("red", new THREE.Vector3(-4 - Math.random() * 6, 3 - Math.random() * 8, (Math.random() - 0.5) * 8), 0.35);
      }
    },
    dispose: () => {
      setRunning(false);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      words.dispose();
      blocks.dispose();
      trail.dispose();
      [groundMaterial, blockMaterial, skyMaterial, ...Object.values(materials)].forEach((material) => material.dispose());
      renderer.dispose();
    },
  };
};
