import { ease, easeOut, hop, lerp, progress } from "./easing";
import { THETA_PILE, THETA_STACK } from "./layout";
import { PHASE } from "./timeline";

export type CharacterPose = {
  /** Root offset and heading. */
  x: number;
  y: number;
  rotY: number;
  /** Forward bend at the hips. */
  lean: number;
  /** Arm rotations at the shoulder: X swings forward (negative), Z swings out. */
  lArmX: number;
  lArmZ: number;
  rArmX: number;
  rArmZ: number;
  headTilt: number;
  hatLift: number;
  surprised: boolean;
  /** 0 = neutral, 1 = one eyebrow raised. */
  brow: number;
  mark: "" | "!" | "?";
  markOpacity: number;
};

/** Arm angle and lean when setting down each block (higher for higher slots). */
const PLACE_ARM = [-0.9, -1.45, -2.1];
const PLACE_LEAN = [0.35, 0.1, -0.05];

const restPose = (): CharacterPose => ({
  x: 0,
  y: 0,
  rotY: 0,
  lean: 0,
  lArmX: 0,
  lArmZ: 0,
  rArmX: 0,
  rArmZ: 0,
  headTilt: 0,
  hatLift: 0,
  surprised: false,
  brow: 0,
  mark: "",
  markOpacity: 0,
});

/**
 * One block's pick-up-and-place cycle. `u` is seconds into the cycle, which
 * lines up with the block's own path in blockPose.ts.
 */
function stackingPose(p: CharacterPose, i: number, u: number) {
  const from = i === 0 ? 0 : THETA_STACK;
  const pile = THETA_PILE[i];
  let arms = 0;

  if (u < 0.45) {
    // Turn to the pile and reach down
    const e = ease(u / 0.45);
    p.rotY = lerp(from, pile, e);
    p.lean = lerp(0, 0.45, e);
    arms = lerp(0, -0.9, e);
  } else if (u < 0.8) {
    // Lift
    const e = ease((u - 0.45) / 0.35);
    p.rotY = pile;
    p.lean = lerp(0.45, 0.1, e);
    arms = lerp(-0.9, -1.35, e);
  } else if (u < 1.3) {
    // Carry it around to the tower
    p.rotY = lerp(pile, THETA_STACK, ease((u - 0.8) / 0.5));
    p.lean = 0.1;
    arms = -1.35;
  } else if (u < 1.75) {
    // Place it
    const e = ease((u - 1.3) / 0.45);
    p.rotY = THETA_STACK;
    p.lean = lerp(0.1, PLACE_LEAN[i], e);
    arms = lerp(-1.35, PLACE_ARM[i], e);
    if (i === 2) p.y = 0.1 * e; // tiptoes for the top block
  } else {
    // Settle back
    const e = ease((u - 1.75) / 0.25);
    p.rotY = THETA_STACK;
    p.lean = lerp(PLACE_LEAN[i], 0, e);
    arms = lerp(PLACE_ARM[i], 0, e);
    if (i === 2) p.y = 0.1 * (1 - e);
  }

  p.lArmX = p.rArmX = arms;
}

export function characterPose(t: number): CharacterPose {
  const p = restPose();

  if (t < PHASE.stackStart) return p;

  if (t < PHASE.cheer) {
    const into = t - PHASE.stackStart;
    const i = Math.floor(into / PHASE.perBlock);
    stackingPose(p, i, into - i * PHASE.perBlock);
    return p;
  }

  // Victory hops (the landings jolt the tower)
  if (t < PHASE.wobble) {
    p.rotY = lerp(THETA_STACK, 0.3, ease(progress(t, 6.5, 6.8)));
    const up = ease(progress(t, 6.5, 6.7)) * (1 - ease(progress(t, 7.15, 7.4)));
    p.lArmZ = 2.5 * up;
    p.rArmZ = -2.5 * up;
    p.y = hop(t, 6.6, 0.3, 0.3) + hop(t, 7.0, 0.3, 0.3);
    return p;
  }

  // Watching it wobble, leaning back a little
  if (t < PHASE.fall) {
    p.rotY = lerp(0.3, 0.6, ease(progress(t, 7.4, 7.8)));
    p.lean = -0.06 * ease(progress(t, 7.6, 8.2));
    return p;
  }

  p.surprised = true;

  // Startled: jump back, arms up, hard hat pops
  if (t < PHASE.scratch) {
    p.x = -0.3 * easeOut(progress(t, 8.2, 8.5));
    p.y = hop(t, 8.2, 0.35, 0.25);
    p.rotY = lerp(0.6, 0.9, ease(progress(t, 8.2, 8.4)));
    const up = ease(progress(t, 8.2, 8.3)) * (1 - ease(progress(t, 8.6, 8.9)));
    p.lArmZ = 2.2 * up;
    p.rArmZ = -2.2 * up;
    p.hatLift = hop(t, 8.22, 0.4, 0.2);
    p.mark = "!";
    p.markOpacity = progress(t, 8.2, 8.3) * (1 - progress(t, 8.75, 8.9));
    return p;
  }

  p.x = -0.3;
  const scratchWiggle = 0.15 * Math.sin(t * 20);

  // Head scratch while looking at the mess
  if (t < PHASE.shrug) {
    const s = ease(progress(t, 8.9, 9.2));
    p.rotY = 0.9;
    p.headTilt = 0.3 * s;
    p.rArmZ = (-2.75 + scratchWiggle) * s;
    p.rArmX = -0.35 * s;
    p.brow = s;
    p.mark = "?";
    p.markOpacity = progress(t, 9.0, 9.2);
    return p;
  }

  // Turn to the camera and shrug
  if (t < PHASE.reset) {
    const e = ease(progress(t, 10.0, 10.3));
    p.rotY = lerp(0.9, 0, e);
    p.headTilt = lerp(0.3, -0.22, e);
    p.rArmZ = lerp(-2.75 + scratchWiggle, -1.0, e);
    p.rArmX = lerp(-0.35, -0.3, e);
    p.lArmZ = lerp(0, 1.0, e);
    p.lArmX = lerp(0, -0.3, e);
    p.brow = 1;
    p.mark = "?";
    p.markOpacity = 1 - progress(t, 10.6, 10.9);
    return p;
  }

  // Walk back to the start
  p.surprised = false;
  const e = ease(progress(t, 10.9, 11.6));
  p.x = lerp(-0.3, 0, e);
  p.y = 0.04 * Math.abs(Math.sin(e * Math.PI * 3));
  p.headTilt = lerp(-0.22, 0, e);
  p.rArmZ = lerp(-1.0, 0, e);
  p.lArmZ = lerp(1.0, 0, e);
  p.rArmX = p.lArmX = lerp(-0.3, 0, e);
  p.brow = 1 - e;
  return p;
}
