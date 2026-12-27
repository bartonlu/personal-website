import { Vector3 } from "three";

/**
 * Where things are in the scene. The character stands at the origin facing +z
 * (toward the camera); its left is +x.
 */

export const BLOCK_SIZE = 0.5;
export const HALF = BLOCK_SIZE / 2;

/** Blocks lying around before they get stacked. */
export const PILE = [
  new Vector3(-0.95, HALF, 0.55),
  new Vector3(-1.0, HALF, -0.05),
  new Vector3(-0.9, HALF, -0.6),
];
export const PILE_ROT = [0.35, -0.25, 0.6];

/** The tower, built to the character's left. */
export const STACK_X = 0.9;
export const STACK_Z = 0.1;
// Blocks are symmetric every 90°, so ~π/2 means little spin when placing.
export const STACK_ROT = [
  Math.PI / 2 + 0.06,
  Math.PI / 2 - 0.09,
  Math.PI / 2 + 0.12,
];
export const stackSlot = (k: number) =>
  new Vector3(STACK_X, HALF + k * BLOCK_SIZE, STACK_Z);

/** Heading (rotation about y) the character uses to face each spot. */
export const THETA_PILE = PILE.map((p) => Math.atan2(p.x, p.z));
export const THETA_STACK = Math.atan2(STACK_X, STACK_Z);

/** Where a carried block sits: in front of the character's chest. */
const HOLD_DIST = 0.62;
const HOLD_Y = 0.85;
export const heldPosition = (theta: number) =>
  new Vector3(Math.sin(theta) * HOLD_DIST, HOLD_Y, Math.cos(theta) * HOLD_DIST);

/** How each block falls when the tower topples (bottom → top). */
export const FALL_DELAY = [0.12, 0.05, 0];
export const FALL_DURATION = [0.45, 0.6, 0.72];
export const FALL_END = [
  new Vector3(1.45, HALF, 0.35),
  new Vector3(2.05, HALF, -0.4),
  new Vector3(2.7, HALF, 0.6),
];
// Multiples of 90° so each block lands flat.
export const FALL_ROT_Z = [-Math.PI / 2, -Math.PI, (-3 * Math.PI) / 2];
export const FALL_SPIN_Y = [0.4, -0.6, 0.9];
