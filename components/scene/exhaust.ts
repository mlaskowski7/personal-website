import * as THREE from "three";
import { createGlyphs } from "./codeTexture";

const POOL_SIZE = 72;

interface Spark {
  sprite: THREE.Sprite;
  material: THREE.SpriteMaterial;
  velocity: THREE.Vector3;
  spin: number;
  size: number;
  life: number;
  lifetime: number;
}

export interface Emission {
  character: string;
  color: string;
  from: THREE.Vector3;
  velocity: THREE.Vector3;
  size: number;
  lifetime: number;
}

/** Characters that leave the engine and fade out behind the rocket. */
export const createExhaust = () => {
  const glyphs = createGlyphs();
  const group = new THREE.Group();
  const sparks: Spark[] = Array.from({ length: POOL_SIZE }, () => {
    const material = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false });
    const sprite = new THREE.Sprite(material);
    sprite.visible = false;
    group.add(sprite);
    return { sprite, material, velocity: new THREE.Vector3(), spin: 0, size: 1, life: 0, lifetime: 1 };
  });
  let next = 0;

  return {
    group,
    emit: ({ character, color, from, velocity, size, lifetime }: Emission) => {
      const spark = sparks[next];
      next = (next + 1) % POOL_SIZE;
      const isFirstUse = spark.material.map === null;
      spark.material.map = glyphs.get(character);
      if (isFirstUse) spark.material.needsUpdate = true;
      spark.material.color.set(color);
      spark.material.rotation = 0;
      spark.sprite.position.copy(from);
      spark.velocity.copy(velocity);
      spark.spin = (Math.random() - 0.5) * 2.4;
      Object.assign(spark, { size, lifetime, life: lifetime });
    },
    animate: (step: number) => {
      for (const spark of sparks) {
        spark.life -= step;
        spark.sprite.visible = spark.life > 0;
        if (spark.life <= 0) continue;
        const progress = 1 - spark.life / spark.lifetime;
        spark.sprite.position.addScaledVector(spark.velocity, step);
        spark.material.rotation += spark.spin * step;
        spark.material.opacity = Math.min(1, (1 - progress) * 1.8);
        spark.sprite.scale.setScalar(spark.size * (0.55 + Math.min(progress * 4, 1) * 0.45));
      }
    },
    dispose: () => {
      glyphs.dispose();
      sparks.forEach(({ material }) => material.dispose());
    },
  };
};
