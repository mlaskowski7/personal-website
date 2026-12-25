import * as THREE from "three";
import { createBallTexture } from "./ballTexture";

export type ShotResult = "goal" | "saved";
export type SceneTheme = "light" | "dark";

interface PoolSceneOptions {
  canvas: HTMLCanvasElement;
  theme: SceneTheme;
  prefersReducedMotion: boolean;
  onShotEnd: (result: ShotResult) => void;
}

export interface PoolScene {
  resize: () => void;
  setTheme: (theme: SceneTheme) => void;
  setRunning: (isRunning: boolean) => void;
  aimAt: (clientX: number, clientY: number) => void;
  shoot: () => boolean;
  shootAtRandom: () => boolean;
  dispose: () => void;
}

const GOAL = { width: 3.4, height: 1.55, depth: 0.9, z: -4 };
const BALL_RADIUS = 0.46;
const BALL_REST_Z = 1.5;
const FLIGHT_SECONDS = 0.72;
const REPLAY_DELAY_SECONDS = 1.3;
const KEEPER_REACH = 0.62;
const KEEPER_REACTION_SECONDS = 0.16;
const KEEPER_SPEED = 1.3;
const DROPLET_COUNT = 46;
const CURVE = { x: 0.011, z: 0.0021 };
const MAX_PIXEL_RATIO = 1.75;

const PALETTES = {
  light: {
    haze: "#8fd6f2", water: "#0a9fd8", deep: "#0077b0", sun: "#fff1cc", sunPower: 3.1,
    ambient: "#bfeaff", ambientPower: 1.5, cloud: "#ffffff", cloudGlow: "#7cb9d6", skyline: "#5aa9cd", windows: 0,
  },
  dark: {
    haze: "#1f5a80", water: "#07597a", deep: "#04304d", sun: "#c9e6ff", sunPower: 2.6,
    ambient: "#6fb2dd", ambientPower: 1.0, cloud: "#4a7a9c", cloudGlow: "#163b57", skyline: "#0a2a44", windows: 1,
  },
} as const;

const waveHeight = (x: number, z: number, time: number): number =>
  Math.sin(x * 0.9 + time * 1.1) * 0.12 +
  Math.sin(z * 1.15 - time * 0.9 + x * 0.35) * 0.15 +
  Math.sin((x + z) * 2.1 + time * 1.7) * 0.055;

const curvedDrop = (x: number, z: number): number => x * x * CURVE.x + z * z * CURVE.z;

const seaLevel = (x: number, z: number, time: number): number =>
  waveHeight(x, z, time) - curvedDrop(x, z);

const WAVE_SHADER = `
  #include <begin_vertex>
  vec4 seaPosition = modelMatrix * vec4(position, 1.0);
  float seaX = seaPosition.x;
  float seaZ = seaPosition.z;
  float swell = sin(seaX * 0.9 + uTime * 1.1) * 0.12
    + sin(seaZ * 1.15 - uTime * 0.9 + seaX * 0.35) * 0.15
    + sin((seaX + seaZ) * 2.1 + uTime * 1.7) * 0.055;
  vCrest = swell;
  transformed.z += swell - seaX * seaX * ${CURVE.x} - seaZ * seaZ * ${CURVE.z};
`;

const CREST_SHADER = `
  #include <color_fragment>
  diffuseColor.rgb *= 0.78 + smoothstep(-0.28, 0.12, vCrest) * 0.3;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.95, 1.0), smoothstep(0.13, 0.3, vCrest) * 0.34);
`;

const createSea = (time: { value: number }) => {
  const geometry = new THREE.PlaneGeometry(64, 46, 76, 56);
  const material = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0, flatShading: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = `uniform float uTime;\nvarying float vCrest;\n${shader.vertexShader}`.replace(
      "#include <begin_vertex>",
      WAVE_SHADER
    );
    shader.fragmentShader = `varying float vCrest;\n${shader.fragmentShader}`.replace(
      "#include <color_fragment>",
      CREST_SHADER
    );
  };
  const sea = new THREE.Mesh(geometry, material);
  sea.rotation.x = -Math.PI / 2;
  sea.position.z = -14;
  return { sea, material };
};

const createNet = () => {
  const columns = 18;
  const rows = 8;
  const at = (column: number, row: number): [number, number] => [
    (column / columns - 0.5) * GOAL.width,
    (row / rows) * GOAL.height,
  ];
  const points: number[] = [];
  const line = (from: [number, number], to: [number, number]) =>
    points.push(from[0], from[1], 0, to[0], to[1], 0);
  for (let column = 0; column <= columns; column++) {
    for (let row = 0; row < rows; row++) line(at(column, row), at(column, row + 1));
  }
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column < columns; column++) line(at(column, row), at(column + 1, row));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const material = new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.62 });
  const net = new THREE.LineSegments(geometry, material);
  const rest = Float32Array.from(points);

  const bulge = (centerX: number, centerY: number, strength: number) => {
    const position = geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let index = 0; index < position.count; index++) {
      const x = rest[index * 3];
      const y = rest[index * 3 + 1];
      const slope = -GOAL.depth * (1 - (y / GOAL.height) * 0.55);
      const distance = (x - centerX) ** 2 + (y - centerY) ** 2;
      position.setZ(index, slope - Math.exp(-distance * 2.4) * strength);
    }
    position.needsUpdate = true;
  };
  bulge(0, 0, 0);
  return { net, bulge };
};

const createGoal = () => {
  const group = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 });
  const post = (length: number) =>
    new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, length, 12), paint);
  for (const side of [-1, 1]) {
    const upright = post(GOAL.height + 0.9);
    upright.position.set((side * GOAL.width) / 2, GOAL.height / 2 - 0.45, 0);
    const float = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.15, 1, 6, 12),
      new THREE.MeshStandardMaterial({ color: "#e4402f", roughness: 0.5 })
    );
    float.rotation.x = Math.PI / 2;
    float.position.set((side * GOAL.width) / 2, 0.02, -0.5);
    group.add(upright, float);
  }
  const crossbar = post(GOAL.width + 0.1);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = GOAL.height;
  const { net, bulge } = createNet();
  group.add(crossbar, net);
  return { group, bulge };
};

const createKeeper = () => {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#d79a72", roughness: 0.7 });
  const cap = new THREE.MeshStandardMaterial({ color: "#d9342b", roughness: 0.5 });
  const white = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 });
  const ink = new THREE.MeshStandardMaterial({ color: "#10222e", roughness: 0.5 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.35, 8, 18), skin);
  torso.scale.set(1.2, 1, 0.75);
  torso.position.y = 0.05;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 18), skin);
  head.position.y = 0.68;
  const hat = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    cap
  );
  hat.position.y = 0.7;
  hat.rotation.x = -0.28;
  group.add(torso, head, hat);
  for (const side of [-1, 1]) {
    const earGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16), white);
    earGuard.rotation.z = Math.PI / 2;
    earGuard.position.set(side * 0.245, 0.66, 0);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), ink);
    eye.position.set(side * 0.08, 0.68, 0.225);
    group.add(earGuard, eye);
  }
  const arms = [-1, 1].map((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.28, 0.33, 0.03);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.5, 6, 12), skin);
    arm.position.y = 0.32;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 10), skin);
    hand.position.y = 0.68;
    shoulder.add(arm, hand);
    group.add(shoulder);
    return { shoulder, side };
  });
  return { group, arms };
};

const GROUND = -7;

const createSkyline = () => {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ fog: false });
  const windowPoints: number[] = [];
  const block = (x: number, width: number, bottom: number, height: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, width), material);
    mesh.position.set(x, bottom + height / 2, 0);
    group.add(mesh);
    for (let y = bottom + 0.5; y < bottom + height - 0.2; y += 0.42) {
      for (let offset = -width / 2 + 0.2; offset < width / 2 - 0.1; offset += 0.34) {
        const isLit = Math.sin(x * 91 + y * 47 + offset * 133) > 0.35;
        if (isLit) windowPoints.push(x + offset, y, width / 2 + 0.05);
      }
    }
  };
  const spire = (x: number, bottom: number, height: number, radius: number) => {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 6), material);
    mesh.position.set(x, bottom + height / 2, 0);
    group.add(mesh);
  };
  const palaceOfCulture = (x: number) => {
    block(x, 4.4, GROUND, 1.1 - GROUND);
    block(x - 1.7, 0.7, 1, 0.9);
    block(x + 1.7, 0.7, 1, 0.9);
    block(x, 1.9, 1, 3.1);
    block(x, 1.3, 4, 0.9);
    block(x, 0.8, 4.8, 0.7);
    spire(x, 5.4, 2.4, 0.22);
  };
  const varsoTower = (x: number) => {
    block(x, 1.5, GROUND, 5.6 - GROUND);
    block(x + 0.25, 0.9, 5.5, 0.9);
    spire(x + 0.3, 6.3, 2.2, 0.1);
  };
  palaceOfCulture(0);
  varsoTower(-5.6);
  block(-3.6, 1.3, GROUND, 3.1 - GROUND);
  block(-8.2, 1.7, GROUND, 2.4 - GROUND);
  block(-10.4, 1.2, GROUND, 1.3 - GROUND);
  block(4.1, 1.2, GROUND, 3.6 - GROUND);
  block(5.9, 1.6, GROUND, 2.1 - GROUND);
  block(8, 1.1, GROUND, 1.2 - GROUND);

  const windowGeometry = new THREE.BufferGeometry();
  windowGeometry.setAttribute("position", new THREE.Float32BufferAttribute(windowPoints, 3));
  const windowMaterial = new THREE.PointsMaterial({
    color: "#ffd873", size: 0.15, transparent: true, fog: false,
  });
  group.add(new THREE.Points(windowGeometry, windowMaterial));
  return { group, material, windowMaterial };
};

const PUFFS = [
  [-3.4, -0.25, 0.7], [-2.5, 0.15, 1], [-1.4, 0.55, 1.3], [-0.2, 0.95, 1.6], [1.1, 0.7, 1.45],
  [2.3, 0.25, 1.15], [3.3, -0.2, 0.8], [-0.9, 0, 1.4], [0.7, -0.05, 1.5],
] as const;

const createClouds = () => {
  const group = new THREE.Group();
  const material = new THREE.MeshLambertMaterial({ fog: false });
  const puff = new THREE.SphereGeometry(1, 32, 24);
  const clouds = [
    { x: -20, y: -1, z: -32, scale: 1.4, drift: 0.16 },
    { x: 13, y: 0.6, z: -31, scale: 2, drift: 0.11 },
    { x: 1.5, y: -0.6, z: -34, scale: 1.3, drift: 0.2 },
  ].map((config) => {
    const cloud = new THREE.Group();
    PUFFS.forEach(([x, y, size], index) => {
      const mesh = new THREE.Mesh(puff, material);
      mesh.position.set(x, y, index % 2 === 0 ? 0.3 : -0.3);
      mesh.scale.set(size * 1.12, size * 0.92, size * 0.8);
      cloud.add(mesh);
    });
    cloud.scale.setScalar(config.scale);
    cloud.position.set(config.x, config.y, config.z);
    group.add(cloud);
    return { cloud, ...config };
  });
  return { group, material, clouds };
};

const createSplash = () => {
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 8, 6),
    new THREE.MeshStandardMaterial({ color: "#e8f8ff", roughness: 0.2 }),
    DROPLET_COUNT
  );
  mesh.frustumCulled = false;
  const drops = Array.from({ length: DROPLET_COUNT }, () => ({
    position: new THREE.Vector3(0, -50, 0),
    velocity: new THREE.Vector3(),
  }));
  const matrix = new THREE.Matrix4();

  const burst = (x: number, y: number, z: number, power: number) => {
    for (const drop of drops) {
      const angle = Math.random() * Math.PI * 2;
      const spread = (0.5 + Math.random() * 1.5) * power;
      drop.position.set(x + Math.cos(angle) * 0.32, y, z + Math.sin(angle) * 0.32);
      drop.velocity.set(
        Math.cos(angle) * spread,
        (0.9 + Math.random() * 2.9) * power,
        Math.sin(angle) * spread
      );
    }
  };
  const update = (delta: number) => {
    drops.forEach((drop, index) => {
      drop.velocity.y -= 9 * delta;
      drop.position.addScaledVector(drop.velocity, delta);
      matrix.makeTranslation(drop.position.x, drop.position.y, drop.position.z);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { mesh, burst, update };
};

interface Shot {
  from: THREE.Vector3;
  target: THREE.Vector3;
  elapsed: number;
  result?: ShotResult;
}

export const createPoolScene = ({
  canvas,
  theme,
  prefersReducedMotion,
  onShotEnd,
}: PoolSceneOptions): PoolScene => {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  const scene = new THREE.Scene();
  const fog = new THREE.Fog("#ffffff", 15, 42);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 90);

  const sun = new THREE.DirectionalLight();
  sun.position.set(-5, 8, 6);
  const ambient = new THREE.HemisphereLight();
  scene.add(sun, ambient);

  const time = { value: 0 };
  const { sea, material: seaMaterial } = createSea(time);
  const { group: goal, bulge } = createGoal();
  const { group: keeper, arms } = createKeeper();
  const { group: skyline, material: skylineMaterial, windowMaterial } = createSkyline();
  const { group: cloudGroup, material: cloudMaterial, clouds } = createClouds();
  const splash = createSplash();
  const ballTexture = createBallTexture();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_RADIUS, 48, 32),
    new THREE.MeshStandardMaterial({
      map: ballTexture, emissive: "#ffffff", emissiveMap: ballTexture, emissiveIntensity: 0.28, roughness: 0.55,
    })
  );
  const reticle = new THREE.Mesh(
    new THREE.RingGeometry(0.19, 0.25, 32),
    new THREE.MeshBasicMaterial({ color: "#ffd21f", fog: false, transparent: true, depthTest: false })
  );
  reticle.renderOrder = 5;
  goal.add(reticle);
  scene.add(sea, goal, keeper, skyline, cloudGroup, splash.mesh, ball);

  let goalX = 0;
  let ballRestX = 0;
  let isRunning = false;
  let frame = 0;
  let lastTimestamp = 0;
  let shot: Shot | undefined;
  let entrance = prefersReducedMotion ? 1 : 0;
  let hasEntranceSplashed = prefersReducedMotion;
  let netHit = { x: 0, y: 0, strength: 0 };
  let keeperOffset = 0;
  const aim = new THREE.Vector2(0.9, 1.1);
  const smoothAim = aim.clone();

  const goalBaseY = () => -curvedDrop(goalX, GOAL.z) + 0.02;

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const isWide = width / height > 1.05;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = isWide ? 38 : 44;
    camera.updateProjectionMatrix();
    camera.position.set(0, 2.15, isWide ? 9.4 : 10.4);
    const horizonFraction = isWide ? 0.58 : 0.6;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    camera.rotation.set(Math.atan((horizonFraction - 0.5) * 2 * Math.tan(halfFov)) - 0.03, 0, 0);
    goalX = isWide ? Math.min(3.1, camera.aspect * 1.55) : 0;
    ballRestX = isWide ? goalX - 2.1 : 0.75;
    skyline.position.set(isWide ? -3 : -1, -1.1, -29);
    skyline.scale.setScalar(isWide ? 0.92 : 0.62);
    render();
  };

  const poseKeeper = (delta: number) => {
    const sway = Math.sin(time.value * 1.15) * 0.75;
    const isReacting = shot && !shot.result && shot.elapsed > KEEPER_REACTION_SECONDS;
    const wanted = isReacting && shot ? shot.target.x - goalX : shot ? keeperOffset : sway;
    const step = (isReacting ? KEEPER_SPEED : 1.4) * delta;
    keeperOffset += THREE.MathUtils.clamp(wanted - keeperOffset, -step, step);
    const lean = isReacting ? THREE.MathUtils.clamp((wanted - keeperOffset) * 0.5, -0.5, 0.5) : 0;
    const x = goalX + keeperOffset;
    keeper.position.set(x, seaLevel(x, GOAL.z + 0.3, time.value) + (isReacting ? 0.18 : 0), GOAL.z + 0.3);
    keeper.rotation.z = THREE.MathUtils.lerp(keeper.rotation.z, -lean, Math.min(1, delta * 12));
    for (const { shoulder, side } of arms) {
      const raised = isReacting ? 0.5 : 0.85 + Math.sin(time.value * 2.4 + side) * 0.12;
      shoulder.rotation.z = -side * raised;
    }
  };

  const finishShot = (activeShot: Shot) => {
    const isSaved =
      Math.abs(activeShot.target.x - (goalX + keeperOffset)) < KEEPER_REACH &&
      activeShot.target.y - goalBaseY() < 1.42;
    activeShot.result = isSaved ? "saved" : "goal";
    if (!isSaved) {
      netHit = { x: activeShot.target.x - goalX, y: activeShot.target.y - goalBaseY(), strength: 0.75 };
    }
    splash.burst(activeShot.target.x, goalBaseY() + 0.1, GOAL.z + (isSaved ? 0.6 : -0.3), 0.9);
    onShotEnd(activeShot.result);
  };

  const moveShotBall = (activeShot: Shot, delta: number) => {
    activeShot.elapsed += delta;
    const progress = activeShot.elapsed / FLIGHT_SECONDS;
    ball.rotation.x -= delta * 11;
    if (progress < 1) {
      ball.position.lerpVectors(activeShot.from, activeShot.target, progress);
      ball.position.y += Math.sin(progress * Math.PI) * 1.05;
      return;
    }
    if (!activeShot.result) finishShot(activeShot);
    const after = activeShot.elapsed - FLIGHT_SECONDS;
    const isGoal = activeShot.result === "goal";
    const drift = isGoal ? -0.55 : 2.1;
    const floor = seaLevel(activeShot.target.x, GOAL.z, time.value) + 0.08;
    ball.position.set(
      activeShot.target.x,
      Math.max(floor, activeShot.target.y + (isGoal ? 0 : 1.6 * after) - 4.5 * after * after),
      activeShot.target.z + drift * Math.min(after, 0.8)
    );
    if (after > REPLAY_DELAY_SECONDS) {
      shot = undefined;
      entrance = prefersReducedMotion ? 1 : 0.35;
      hasEntranceSplashed = prefersReducedMotion;
    }
  };

  const floatBall = (delta: number) => {
    entrance = Math.min(1, entrance + delta * 0.95);
    const fall = 1 - Math.min(1, entrance / 0.62);
    const settle = Math.max(0, entrance - 0.62) / 0.38;
    const dip = entrance > 0.62 ? Math.sin(settle * Math.PI) * -0.3 * (1 - settle) : 0;
    const surface = seaLevel(ballRestX, BALL_REST_Z, time.value) + 0.16;
    ball.position.set(ballRestX, surface + fall * (2 - fall) * 5.4 + dip, BALL_REST_Z);
    if (!hasEntranceSplashed && fall === 0) {
      hasEntranceSplashed = true;
      splash.burst(ballRestX, surface, BALL_REST_Z, 1);
    }
    ball.rotation.x = Math.sin(time.value * 0.7) * 0.18 + fall * 5;
    ball.rotation.y += delta * 0.22;
    ball.rotation.z = Math.sin(time.value * 0.9) * 0.14;
  };

  const update = (delta: number) => {
    time.value += delta;
    goal.position.set(goalX, goalBaseY() + Math.sin(time.value * 1.1) * 0.03, GOAL.z);
    goal.rotation.z = Math.sin(time.value * 0.8) * 0.008;
    netHit.strength *= Math.exp(-delta * 4.2);
    bulge(netHit.x, netHit.y, netHit.strength * Math.cos(netHit.strength * 9));
    poseKeeper(delta);
    if (shot) moveShotBall(shot, delta);
    else floatBall(delta);
    splash.update(delta);
    smoothAim.lerp(aim, Math.min(1, delta * 14));
    reticle.position.set(smoothAim.x, smoothAim.y, 0.05);
    reticle.visible = !shot;
    for (const { cloud, drift } of clouds) {
      cloud.position.x += drift * delta;
      if (cloud.position.x > 24) cloud.position.x = -24;
    }
  };

  const render = () => renderer.render(scene, camera);

  const loop = (timestamp: number) => {
    const delta = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0);
    lastTimestamp = timestamp;
    update(delta);
    render();
    const isSettlingReducedMotion = !isRunning && shot !== undefined;
    frame = isRunning || isSettlingReducedMotion ? requestAnimationFrame(loop) : 0;
  };

  const startLoop = () => {
    if (frame) return;
    lastTimestamp = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const setRunning = (shouldRun: boolean) => {
    isRunning = shouldRun;
    if (isRunning) startLoop();
  };

  const setTheme = (nextTheme: SceneTheme) => {
    const palette = PALETTES[nextTheme];
    fog.color.set(palette.haze);
    seaMaterial.color.set(palette.water);
    sun.color.set(palette.sun);
    sun.intensity = palette.sunPower;
    ambient.color.set(palette.ambient);
    ambient.groundColor.set(palette.deep);
    ambient.intensity = palette.ambientPower;
    cloudMaterial.color.set(palette.cloud);
    cloudMaterial.emissive.set(palette.cloudGlow);
    skylineMaterial.color.set(palette.skyline);
    windowMaterial.opacity = palette.windows;
    render();
  };

  const raycaster = new THREE.Raycaster();
  const goalPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -GOAL.z);
  const pointerHit = new THREE.Vector3();

  const aimAt = (clientX: number, clientY: number) => {
    const bounds = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((clientY - bounds.top) / bounds.height) * 2
    );
    raycaster.setFromCamera(pointer, camera);
    if (!raycaster.ray.intersectPlane(goalPlane, pointerHit)) return;
    const reachX = GOAL.width / 2 - 0.3;
    aim.set(
      THREE.MathUtils.clamp(pointerHit.x - goalX, -reachX, reachX),
      THREE.MathUtils.clamp(pointerHit.y - goalBaseY(), 0.35, GOAL.height - 0.28)
    );
  };

  const shoot = (): boolean => {
    if (shot) return false;
    shot = {
      from: ball.position.clone(),
      target: new THREE.Vector3(goalX + aim.x, goalBaseY() + aim.y, GOAL.z),
      elapsed: 0,
    };
    splash.burst(ball.position.x, seaLevel(ballRestX, BALL_REST_Z, time.value), BALL_REST_Z, 0.55);
    startLoop();
    return true;
  };

  const shootAtRandom = (): boolean => {
    if (shot) return false;
    aim.set((Math.random() - 0.5) * (GOAL.width - 0.6), 0.4 + Math.random() * 0.8);
    return shoot();
  };

  const dispose = () => {
    cancelAnimationFrame(frame);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Points)) return;
      object.geometry.dispose();
      for (const material of [object.material].flat() as THREE.Material[]) material.dispose();
    });
    ballTexture.dispose();
    renderer.dispose();
  };

  resize();
  update(0);
  setTheme(theme);
  return { resize, setTheme, setRunning, aimAt, shoot, shootAtRandom, dispose };
};
