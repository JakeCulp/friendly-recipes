const CARD_WIDTH = 180;
const CARD_HEIGHT = 300;
const GAP = 60;
const COLS = 8;
const ORIGIN_X = 400;
const ORIGIN_Y = 400;

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export function computeCanvasPosition(index: number) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const jitterX = pseudoRandom(index) * 40 - 20;
  const jitterY = pseudoRandom(index + 1000) * 40 - 20;

  return {
    x: ORIGIN_X + col * (CARD_WIDTH + GAP) + jitterX,
    y: ORIGIN_Y + row * (CARD_HEIGHT + GAP) + jitterY,
  };
}

export const CANVAS_SIZE = 8000;

export function getCanvasCenter(recipes: { canvas_x: number; canvas_y: number }[]) {
  if (recipes.length === 0) {
    return { x: CANVAS_SIZE / 2, y: CANVAS_SIZE / 2 };
  }

  const x =
    recipes.reduce((sum, recipe) => sum + recipe.canvas_x, 0) / recipes.length;
  const y =
    recipes.reduce((sum, recipe) => sum + recipe.canvas_y, 0) / recipes.length;

  return { x, y };
}
