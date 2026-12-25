import * as THREE from "three";
import { splitIntoLines, tokenize, type Token } from "@/lib/highlight";
import { snippetLanguages } from "@/lib/snippets";
import type { ScenePalette } from "./palette";

const ROWS = 24;
const COLUMN_STARTS = [0.012, 0.51];
const TEXT_SCALE = 0.68;

const sourceLines: Token[][] = snippetLanguages.flatMap(({ language, snippets }) =>
  snippets.flatMap((snippet) => [...splitIntoLines(tokenize(snippet, language)), []])
);

export const monoFont = (size: number): string =>
  `600 ${size}px ${getComputedStyle(document.body).fontFamily || "monospace"}`;

const contextOf = (canvas: HTMLCanvasElement): CanvasRenderingContext2D => {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is not available");
  return context;
};

export interface CodeTexture {
  texture: THREE.CanvasTexture;
  draw: (palette: ScenePalette) => void;
}

export const createCodeTexture = (width: number): CodeTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = width / 2;
  const context = contextOf(canvas);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;

  const drawLine = (tokens: Token[], left: number, baseline: number, palette: ScenePalette) => {
    let x = left;
    for (const { text, kind } of tokens) {
      context.fillStyle = palette.tokens[kind];
      context.fillText(text, x, baseline);
      x += context.measureText(text).width;
    }
  };

  const draw = (palette: ScenePalette) => {
    const lineHeight = canvas.height / ROWS;
    const columnWidth = canvas.width * 0.475;
    context.fillStyle = palette.ground;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = monoFont(lineHeight * TEXT_SCALE);
    context.textBaseline = "middle";
    COLUMN_STARTS.forEach((start, column) => {
      for (let row = 0; row < ROWS; row += 1) {
        const line = sourceLines[(column * ROWS + row) % sourceLines.length];
        const left = canvas.width * start;
        context.save();
        context.beginPath();
        context.rect(left, row * lineHeight, columnWidth, lineHeight);
        context.clip();
        drawLine(line, left, (row + 0.5) * lineHeight, palette);
        context.restore();
      }
    });
    texture.needsUpdate = true;
  };

  return { texture, draw };
};

const GLYPH_SIZE = 64;

/** White glyphs, one texture for each character, so a sprite can tint them. */
export const createGlyphs = () => {
  const textures = new Map<string, THREE.CanvasTexture>();
  const get = (character: string): THREE.CanvasTexture => {
    const known = textures.get(character);
    if (known) return known;
    const canvas = document.createElement("canvas");
    canvas.width = GLYPH_SIZE;
    canvas.height = GLYPH_SIZE;
    const context = contextOf(canvas);
    context.font = monoFont(GLYPH_SIZE * 0.8);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "white";
    context.fillText(character, GLYPH_SIZE / 2, GLYPH_SIZE / 2);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.set(character, texture);
    return texture;
  };
  return { get, dispose: () => textures.forEach((texture) => texture.dispose()) };
};

export const createScreenTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = contextOf(canvas);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const draw = (palette: ScenePalette, hasCursor: boolean) => {
    context.fillStyle = palette.screen;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = monoFont(92);
    context.textBaseline = "middle";
    context.fillStyle = palette.screenText;
    context.fillText(">", 62, 68);
    if (hasCursor) context.fillRect(130, 90, 56, 12);
    texture.needsUpdate = true;
  };
  return { texture, draw };
};
