import * as THREE from "three";

const POINTS = 44;
const VERTICES_PER_POINT = 2;
const RGBA = 4;

export interface LightTrail {
  mesh: THREE.Mesh;
  setColor: (color: string) => void;
  /** adds the newest point and lets the older ones drift back */
  update: (head: THREE.Vector3, flow: number, step: number) => void;
  dispose: () => void;
}

/** A ribbon of light that remembers where the engine has been, so a barrel roll draws a spiral. */
export const createLightTrail = (seconds: number, width: number): LightTrail => {
  const interval = seconds / (POINTS - 1);
  const points = Array.from({ length: POINTS }, () => new THREE.Vector3());
  const positions = new Float32Array(POINTS * VERTICES_PER_POINT * 3);
  const colors = new Float32Array(POINTS * VERTICES_PER_POINT * RGBA);
  const indices = Array.from({ length: POINTS - 1 }, (_, index) => {
    const corner = index * VERTICES_PER_POINT;
    return [corner, corner + 1, corner + 2, corner + 1, corner + 3, corner + 2];
  }).flat();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, RGBA));
  geometry.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  let isStarted = false;
  let sinceLastPoint = 0;

  const setColor = (value: string) => {
    const { r, g, b } = new THREE.Color(value);
    for (let vertex = 0; vertex < POINTS * VERTICES_PER_POINT; vertex += 1) {
      const progress = Math.floor(vertex / VERTICES_PER_POINT) / (POINTS - 1);
      colors.set([r, g, b, (1 - progress) ** 1.6 * 0.85], vertex * RGBA);
    }
    geometry.attributes.color.needsUpdate = true;
  };

  const writeGeometry = () => {
    points.forEach(({ x, y, z }, index) => {
      const half = (width / 2) * (1 - (index / (POINTS - 1)) * 0.75);
      positions.set([x, y + half, z, x, y - half, z], index * VERTICES_PER_POINT * 3);
    });
    geometry.attributes.position.needsUpdate = true;
  };

  return {
    mesh,
    setColor,
    update: (head, flow, step) => {
      if (!isStarted) {
        points.forEach((point, index) => point.copy(head).setX(head.x - flow * interval * index));
        isStarted = true;
      }
      points.forEach((point) => point.setX(point.x - flow * step));
      sinceLastPoint += step;
      while (sinceLastPoint >= interval) {
        sinceLastPoint -= interval;
        const oldest = points.pop();
        if (oldest) points.unshift(oldest.copy(head));
      }
      points[0].copy(head);
      writeGeometry();
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
};
