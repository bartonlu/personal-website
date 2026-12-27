import { Vector3 } from "three";
import { backOut, ease, easeIn, easeOut, lerp, progress } from "./easing";
import {
  FALL_DELAY,
  FALL_DURATION,
  FALL_END,
  FALL_ROT_Z,
  FALL_SPIN_Y,
  HALF,
  PILE,
  PILE_ROT,
  STACK_ROT,
  STACK_X,
  STACK_Z,
  THETA_PILE,
  THETA_STACK,
  heldPosition,
  stackSlot,
} from "./layout";
import { PHASE } from "./timeline";

export type BlockPose = {
  pos: Vector3;
  rotY: number;
  /** Applied after rotY, about the world z axis (tipping over). */
  rotZ: number;
  scale: number;
};

/** Tower lean in radians (negative = tipping toward +x, away from the character). */
function towerLean(t: number) {
  if (t < 6.9) return 0;
  let lean = 0;
  // A little jolt each time the character lands a victory hop
  for (const landing of [6.9, 7.3]) {
    if (t > landing) {
      const d = t - landing;
      lean += 0.04 * Math.sin(d * 30) * Math.exp(-d * 6);
    }
  }
  // Then a growing wobble that ends tipped over
  const w = progress(t, PHASE.wobble, PHASE.fall);
  lean += 0.06 * Math.sin(w * 6 * Math.PI) * w - 0.2 * easeIn(w);
  return lean;
}

/** Block `k` in the tower, with the whole tower rotated about its bottom-right edge. */
function stackedPose(k: number, lean: number): BlockPose {
  const base = stackSlot(k);
  const pivotX = STACK_X + HALF;
  const dx = base.x - pivotX;
  const dy = base.y;
  const c = Math.cos(lean);
  const s = Math.sin(lean);
  return {
    pos: new Vector3(pivotX + dx * c - dy * s, dx * s + dy * c, STACK_Z),
    rotY: STACK_ROT[k],
    rotZ: lean,
    scale: 1,
  };
}

const LEAN_AT_FALL = towerLean(PHASE.fall);

function fallPose(k: number, t: number): BlockPose {
  const start = stackedPose(k, LEAN_AT_FALL);
  const t0 = PHASE.fall + FALL_DELAY[k];
  const landAt = t0 + FALL_DURATION[k];
  const u = progress(t, t0, landAt);
  const end = FALL_END[k];

  const pos = new Vector3(
    lerp(start.pos.x, end.x, easeOut(u)),
    lerp(start.pos.y, end.y, easeIn(u)), // accelerates like gravity
    lerp(start.pos.z, end.z, ease(u)),
  );
  // Small bounce after landing
  const b = progress(t, landAt, landAt + 0.4);
  if (b > 0 && b < 1) {
    pos.y += 0.12 * Math.abs(Math.sin(b * Math.PI * 2)) * (1 - b);
  }

  return {
    pos,
    rotY: lerp(start.rotY, start.rotY + FALL_SPIN_Y[k], ease(u)),
    rotZ: lerp(start.rotZ, FALL_ROT_Z[k], Math.pow(u, 1.3)),
    scale: 1,
  };
}

/** Shrink away where it landed, then pop back into the pile. */
function resetPose(k: number, t: number): BlockPose {
  const d = k * 0.08;
  const shrink = progress(t, PHASE.reset + d, PHASE.reset + 0.25 + d);
  if (shrink < 1) {
    const pose = fallPose(k, t);
    pose.scale = 1 - ease(shrink);
    return pose;
  }
  const grow = progress(t, PHASE.reset + 0.35 + d, PHASE.reset + 0.7 + d);
  return {
    pos: PILE[k].clone(),
    rotY: PILE_ROT[k],
    rotZ: 0,
    scale: Math.max(0, backOut(grow)),
  };
}

/** Lifted, carried around the character, and set on the tower. `u` matches characterPose. */
function carriedPose(k: number, u: number): BlockPose {
  const pile = THETA_PILE[k];

  if (u < 0.8) {
    const e = ease((u - 0.45) / 0.35);
    const pos = PILE[k].clone().lerp(heldPosition(pile), e);
    pos.y += 0.15 * Math.sin(Math.PI * e);
    return { pos, rotY: lerp(PILE_ROT[k], pile, e), rotZ: 0, scale: 1 };
  }

  if (u < 1.3) {
    const theta = lerp(pile, THETA_STACK, ease((u - 0.8) / 0.5));
    return { pos: heldPosition(theta), rotY: theta, rotZ: 0, scale: 1 };
  }

  // Arc up and over onto the tower (quadratic Bézier)
  const e = ease((u - 1.3) / 0.45);
  const p0 = heldPosition(THETA_STACK);
  const p2 = stackSlot(k);
  const p1 = p0.clone().add(p2).multiplyScalar(0.5);
  p1.y = Math.max(p0.y, p2.y) + 0.4;
  const pos = p0
    .multiplyScalar((1 - e) * (1 - e))
    .add(p1.multiplyScalar(2 * (1 - e) * e))
    .add(p2.multiplyScalar(e * e));
  return { pos, rotY: lerp(THETA_STACK, STACK_ROT[k], e), rotZ: 0, scale: 1 };
}

export function blockPose(k: number, t: number): BlockPose {
  const cycleStart = PHASE.stackStart + k * PHASE.perBlock;

  if (t >= PHASE.reset) return resetPose(k, t);
  if (t >= PHASE.fall) return fallPose(k, t);
  if (t >= cycleStart + 1.75) return stackedPose(k, towerLean(t));
  if (t >= cycleStart + 0.45) return carriedPose(k, t - cycleStart);
  return { pos: PILE[k].clone(), rotY: PILE_ROT[k], rotZ: 0, scale: 1 };
}
