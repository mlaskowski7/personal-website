import * as THREE from "three";
import type { TokenKind } from "@/lib/highlight";
import { readTheme } from "@/lib/theme";
import { createCodeTexture, monoFont } from "./codeTexture";
import { createExhaust } from "./exhaust";
import { createLightTrail } from "./lightTrail";
import { PALETTES, type ScenePalette } from "./palette";
import { createShip } from "./ship";

const RADIUS = 46;
const NEAR_EDGE = 16;
const FAR_EDGE = -56;
const ANGLE_STEPS = 220;
const DEPTH_STEPS = 48;
const REPEATS_AROUND = 5;
const TILE_WIDTH = (Math.PI * 2 * RADIUS) / REPEATS_AROUND;
const TILE_DEPTH = TILE_WIDTH / 2;
const CRUISE_SPIN = 0.045;
const TOP_SPIN = 0.34;
const MAX_STEP_SECONDS = 0.05;
const ROLL_SECONDS = 0.9;
const IDLE_ROLL_EVERY = 11;
const TRAIL_FLOW = 14;
const STAR_COUNT = 150;
const IDLE_CHARACTERS: [string, TokenKind][] = [
  ["{", "plain"], ["}", "plain"], ["(", "plain"], [")", "plain"], [";", "comment"], ["=", "plain"],
  ["<", "keyword"], [">", "keyword"], ["/", "function"], ["0", "number"], ["1", "number"], ["&", "keyword"],
  ["#", "comment"], ["$", "string"], ["*", "type"], ["_", "string"],
];

export interface CodeScene {
  resize: () => void;
  refreshColors: () => void;
  setRunning: (isRunning: boolean) => void;
  /** 0 is cruising, 1 is the fastest typing the scene shows */
  setSpeed: (speed: number) => void;
  /** pointer position from -1 to 1 on both axes */
  steer: (x: number, y: number) => void;
  type: (character: string, kind: TokenKind) => void;
  stumble: (character: string) => void;
  /** a barrel roll, for a finished snippet */
  roll: () => void;
  dispose: () => void;
}

const hillHeight = (angle: number, z: number): number =>
  Math.sin(angle * 7 + z * 0.12) * 1.1 + Math.sin(angle * 11 - z * 0.2) * 0.6;

const createPlanetGeometry = (): THREE.BufferGeometry => {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let ring = 0; ring <= DEPTH_STEPS; ring += 1) {
    const z = NEAR_EDGE + ((FAR_EDGE - NEAR_EDGE) * ring) / DEPTH_STEPS;
    for (let step = 0; step <= ANGLE_STEPS; step += 1) {
      const angle = (step / ANGLE_STEPS) * Math.PI * 2;
      const radius = RADIUS + hillHeight(angle, z);
      positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
      uvs.push(-(step / ANGLE_STEPS) * REPEATS_AROUND, -z / TILE_DEPTH);
      if (ring === DEPTH_STEPS || step === ANGLE_STEPS) continue;
      const corner = ring * (ANGLE_STEPS + 1) + step;
      const behind = corner + ANGLE_STEPS + 1;
      indices.push(corner, corner + 1, behind, corner + 1, behind + 1, behind);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const createStars = (): THREE.Points => {
  const positions = Array.from({ length: STAR_COUNT }, () => {
    const angle = Math.random() * Math.PI * 2;
    const radius = RADIUS + 9 + Math.random() * 26;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, -22 - Math.random() * 22];
  }).flat();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.22, transparent: true, opacity: 0.55, fog: false }));
};

const smoothStep = (value: number): number => value * value * (3 - 2 * value);

export const createCodeScene = (canvas: HTMLCanvasElement, isGame: boolean): CodeScene => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 140);
  const fog = new THREE.Fog(0xffffff, isGame ? 20 : 30, isGame ? 50 : 66);
  scene.fog = fog;

  const ambient = new THREE.HemisphereLight(0xffffff, 0x8890b8, 2);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-6, 22, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.normalBias = 0.05;
  scene.add(ambient, sun);

  const isSmallScreen = window.innerWidth < 768;
  const code = createCodeTexture(isSmallScreen ? 2048 : 4096);
  code.texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const planetMaterial = new THREE.MeshStandardMaterial({
    map: code.texture,
    emissiveMap: code.texture,
    emissive: 0xffffff,
    roughness: 1,
    side: THREE.DoubleSide,
  });
  const planet = new THREE.Mesh(createPlanetGeometry(), planetMaterial);
  planet.position.y = -RADIUS;
  planet.receiveShadow = true;
  planet.rotation.z = 0.35;
  scene.add(planet);

  const stars = createStars();
  stars.position.y = -RADIUS;
  scene.add(stars);

  const ship = createShip();
  const rig = new THREE.Group();
  rig.add(ship.group);
  if (!isGame && !isSmallScreen) rig.scale.setScalar(1.25);
  scene.add(rig);
  const trails = ship.engines.map((engine) => ({ engine, trail: createLightTrail(isGame ? 0.9 : 0.42, 0.26) }));
  trails.forEach(({ trail }) => scene.add(trail.mesh));
  const exhaust = createExhaust();
  scene.add(exhaust.group);

  let palette: ScenePalette = PALETTES[readTheme()];
  let speed = 0;
  let targetSpeed = 0;
  let steerX = 0;
  let steerY = 0;
  let shake = 0;
  let rollProgress = 1;
  let nextIdleRoll = 3;
  let exhaustDelay = 0;
  let elapsed = 0;
  let frame = 0;
  let lastTime = 0;

  const restingX = (): number => {
    if (isGame) return 0;
    return camera.aspect > 1.4 ? 10.8 : 1.8;
  };
  const restingY = isGame ? 5 : 7.6;
  const engine = new THREE.Vector3();
  const trailHead = new THREE.Vector3();
  const spread = (amount: number): number => (Math.random() - 0.5) * amount;

  const emitExhaust = (character: string, color: string, size: number) => {
    ship.group.localToWorld(engine.set(-2.9, 0, 0));
    exhaust.emit({
      character,
      color,
      size,
      from: engine,
      velocity: new THREE.Vector3(-6.5 - speed * 9, spread(1.6) - 0.3, spread(1.6)),
      lifetime: isGame ? 2.1 : 0.85,
    });
  };

  const advance = (step: number) => {
    elapsed += step;
    const ease = 1 - Math.exp(-step * 3);
    speed += (targetSpeed - speed) * ease;
    shake *= Math.exp(-step * 4.5);
    planet.rotation.z += (CRUISE_SPIN + TOP_SPIN * speed) * step;
    stars.rotation.z += (CRUISE_SPIN + TOP_SPIN * speed) * step * 0.25;

    if (!isGame && elapsed > nextIdleRoll) {
      rollProgress = 0;
      nextIdleRoll = elapsed + IDLE_ROLL_EVERY;
    }
    rollProgress = Math.min(1, rollProgress + step / ROLL_SECONDS);

    const goalX = restingX() + steerX * 1.4 + speed * 2.4;
    const goalY = restingY - steerY * 1.6 + speed * 0.7 + Math.sin(elapsed * 1.3) * 0.28;
    const climb = goalY - rig.position.y;
    rig.position.x += (goalX - rig.position.x) * ease;
    rig.position.y += climb * ease + Math.sin(elapsed * 40) * shake * 0.06;
    rig.rotation.set(0.62 - climb * 0.1, 0.3 - steerX * 0.12, 0.12 + climb * 0.1 + Math.sin(elapsed * 34) * shake * 0.16);
    ship.group.rotation.x = Math.sin(elapsed * 0.8) * 0.16 + smoothStep(rollProgress) * Math.PI * 2;
    ship.animate(elapsed, speed);
    rig.updateMatrixWorld(true);
    trails.forEach(({ engine: outlet, trail }) => {
      trail.update(ship.group.localToWorld(trailHead.copy(outlet)), TRAIL_FLOW * (1 + speed * 0.7), step);
    });

    camera.fov = 38 + speed * 4;
    camera.updateProjectionMatrix();

    exhaustDelay -= step;
    if (exhaustDelay <= 0 && !isGame) {
      const [character, kind] = IDLE_CHARACTERS[Math.floor(Math.random() * IDLE_CHARACTERS.length)];
      emitExhaust(character, palette.tokens[kind], 0.7);
      exhaustDelay = 0.11;
    }
    exhaust.animate(step);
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
    camera.position.set(0, isGame ? 7.4 : 11.5, isGame ? 17 : 30);
    camera.lookAt(0, isGame ? 3.6 : 7.2, 0);
    camera.updateProjectionMatrix();
    if (!frame) {
      rig.position.x = restingX();
      render();
    }
  };

  const refreshColors = () => {
    const theme = readTheme();
    const isDark = theme === "dark";
    palette = PALETTES[theme];
    fog.color.set(palette.sky);
    code.draw(palette);
    planetMaterial.emissiveIntensity = isDark ? 0.75 : 0.12;
    ambient.intensity = isDark ? 1.1 : 1.5;
    sun.intensity = isDark ? 1.7 : 1.5;
    ship.applyPalette(palette);
    trails.forEach(({ trail }) => trail.setColor(palette.glow));
    if (stars.material instanceof THREE.PointsMaterial) stars.material.color.set(palette.tokens.comment);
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

  let isDisposed = false;
  rig.position.set(restingX(), restingY, 0);
  advance(0);
  resize();
  refreshColors();
  document.fonts
    .load(monoFont(32))
    .then(() => {
      if (!isDisposed) refreshColors();
    })
    .catch(() => {
      // The code on the planet then keeps the fallback monospace font.
    });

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
    type: (character, kind) => {
      if (character.trim()) emitExhaust(character, palette.tokens[kind], 1.05);
    },
    stumble: (character) => {
      shake = 1;
      for (let count = 0; count < 4; count += 1) {
        exhaust.emit({
          character: character.trim() || "!",
          color: palette.mistake,
          size: 0.95,
          from: ship.group.localToWorld(engine.set(-1.6, 0, 0)),
          velocity: new THREE.Vector3(-4 + spread(5), spread(9), spread(5)),
          lifetime: 1,
        });
      }
    },
    roll: () => {
      rollProgress = 0;
    },
    dispose: () => {
      isDisposed = true;
      setRunning(false);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) object.geometry.dispose();
      });
      if (stars.material instanceof THREE.Material) stars.material.dispose();
      planetMaterial.dispose();
      code.texture.dispose();
      ship.dispose();
      trails.forEach(({ trail }) => trail.dispose());
      exhaust.dispose();
      renderer.dispose();
    },
  };
};
