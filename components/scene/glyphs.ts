const GLYPHS: Record<string, string[]> = {
  "{": ["..##", ".#..", ".#..", "#...", ".#..", ".#..", "..##"],
  "}": ["##..", "..#.", "..#.", "...#", "..#.", "..#.", "##.."],
  "(": ["..#", ".#.", "#..", "#..", "#..", ".#.", "..#"],
  ")": ["#..", ".#.", "..#", "..#", "..#", ".#.", "#.."],
  "<": ["...#", "..#.", ".#..", "#...", ".#..", "..#.", "...#"],
  ">": ["#...", ".#..", "..#.", "...#", "..#.", ".#..", "#..."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "=": ["....", "....", "####", "....", "####", "....", "...."],
  ";": [".#.", ".#.", "...", "...", ".#.", ".#.", "#.."],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
};

const LETTER_GAP = 1;
const ROWS = 7;

export interface Voxel {
  x: number;
  y: number;
}

export const voxelsFor = (word: string): Voxel[] => {
  const voxels: Voxel[] = [];
  let left = 0;
  for (const letter of word) {
    const rows = GLYPHS[letter] ?? [];
    rows.forEach((row, rowIndex) => {
      [...row].forEach((cell, column) => {
        if (cell === "#") voxels.push({ x: left + column, y: ROWS - 1 - rowIndex });
      });
    });
    left += (rows[0]?.length ?? 0) + LETTER_GAP;
  }
  const center = (left - LETTER_GAP) / 2;
  return voxels.map(({ x, y }) => ({ x: x - center, y }));
};
