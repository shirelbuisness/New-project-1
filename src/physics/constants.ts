// All distances are in board units (the square board is 360 x 480 units).
// Every number that changes how a shot feels lives here.
export const BOARD_W = 360;
export const BOARD_H = 480;

export const DISC_R = 20;
export const STRIKER_R = 26;
export const KING_R = 27;
export const BABY_R = 14;
export const POCKET_R = 30;

export const DISC_MASS = 1;
export const STRIKER_MASS = 2;
export const SUPER_STRIKER_MASS = 3;
export const KING_MASS = 1.6;
export const BABY_MASS = 0.6;

export const MAX_PULL = 120;
/** Pulls shorter than this do nothing, so dragging back to the start cancels. */
export const MIN_PULL = 16;

/** Fixed time step, in seconds. The fastest disc moves about 5 units per step. */
export const DT = 1 / 240;
export const MAX_SHOT_SECONDS = 8;
export const MAX_SPEED = 1350;
export const MIN_SPEED = 170;

/** Constant slowing down (like wood friction), units per second squared. */
export const FRICTION = 230;
/** Extra slowing that depends on speed: fast shots calm down sooner. */
export const DRAG = 0.32;
/** Inside a puddle, friction is multiplied by this. */
export const PUDDLE_FACTOR = 0.22;

export const WALL_BOUNCE = 0.8;
export const DISC_BOUNCE = 0.92;
/** Above 1: a bumper gives speed instead of taking it. */
export const BUMPER_BOUNCE = 1.25;
/** Discs slower than this stop completely. */
export const STOP_SPEED = 4;
