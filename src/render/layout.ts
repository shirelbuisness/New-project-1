// Turns the 390 x 844 design into real screen pixels on any phone.
export interface Layout {
  /** Screen size in CSS pixels. */
  w: number; h: number;
  /** Device pixels per CSS pixel (limited, to stay fast on cheap phones). */
  dpr: number;
  /** CSS pixels per design pixel. */
  k: number;
  /** Top-left corner of the playing surface, and pixels per board unit. */
  boardX: number; boardY: number; unit: number;
  centerX: number;
  ringY: number;
  starsY: number;
}

const BOARD_SCALE = 0.9;

export function computeLayout(w: number, h: number, deviceRatio: number): Layout {
  // The board, ring and stars need at least 390 x 690 design pixels.
  const k = Math.min(w / 390, h / 690);
  const spare = h / k - 690;
  const boardTop = 168 + Math.min(40, spare * 0.24);
  const boardH = 480 * BOARD_SCALE;
  return {
    w, h, dpr: Math.min(2, Math.max(1, deviceRatio)), k,
    centerX: w / 2,
    boardX: w / 2 - (360 * BOARD_SCALE * k) / 2,
    boardY: boardTop * k,
    unit: BOARD_SCALE * k,
    ringY: (boardTop - 102) * k,
    starsY: (boardTop + boardH + 24 + Math.min(66, 30 + spare * 0.24)) * k,
  };
}
