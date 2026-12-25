import * as THREE from "three";

const TEXTURE_WIDTH = 1024;
const TEXTURE_HEIGHT = 512;
const SEAM_WIDTH = 0.035;
const YELLOW = [255, 214, 30];
const BLUE = [0, 104, 176];
const SEAM = [22, 52, 70];

const directionAt = (column: number, row: number): [number, number, number] => {
  const longitude = (column / TEXTURE_WIDTH) * Math.PI * 2;
  const latitude = (row / TEXTURE_HEIGHT) * Math.PI;
  return [
    -Math.cos(longitude) * Math.sin(latitude),
    Math.cos(latitude),
    Math.sin(longitude) * Math.sin(latitude),
  ];
};

const panelColor = ([x, y, z]: [number, number, number]): number[] => {
  const [absX, absY, absZ] = [Math.abs(x), Math.abs(y), Math.abs(z)];
  const largest = Math.max(absX, absY, absZ);
  const [across, along] =
    largest === absX ? [y / absX, z / absX] : largest === absY ? [z / absY, x / absY] : [x / absZ, y / absZ];
  const strip = ((across + 1) * 3) / 2;
  const distanceToSeam = Math.min(Math.abs(strip - 1), Math.abs(strip - 2), (1 - Math.abs(along)) * 1.5, (1 - Math.abs(across)) * 1.5);
  if (distanceToSeam < SEAM_WIDTH) return SEAM;
  return strip > 1 && strip < 2 ? BLUE : YELLOW;
};

export const createBallTexture = (): THREE.CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_WIDTH;
  canvas.height = TEXTURE_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    const image = context.createImageData(TEXTURE_WIDTH, TEXTURE_HEIGHT);
    for (let row = 0; row < TEXTURE_HEIGHT; row++) {
      for (let column = 0; column < TEXTURE_WIDTH; column++) {
        const color = panelColor(directionAt(column, row));
        image.data.set([...color, 255], (row * TEXTURE_WIDTH + column) * 4);
      }
    }
    context.putImageData(image, 0, 0);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};
