"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, RoundedBox } from "@react-three/drei";

/* ------------------------------------------------------------------ */
/*  Timeline                                                           */
/*                                                                     */
/*  0.5 – 6.5   pick up three blocks and stack them (2s each)          */
/*  6.5 – 7.4   proud little victory hops                              */
/*  7.4 – 8.2   tower wobbles...                                       */
/*  8.2 – 9.1   ...and topples. Startled jump, hard hat pops up        */
/*  8.9 – 10.9  confused: head scratch, then a shrug at the camera     */
/*  10.9 – 12   blocks poof back to the pile, loop                     */
/* ------------------------------------------------------------------ */

const LOOP = 12;
const S0 = 0.5; // first pickup starts
const SEG = 2; // seconds per block
const BLOCK = 0.5;
const HALF = BLOCK / 2;

const COLORS = ["#CBACF9", "#7dd3fc", "#fb923c"];

const PILE = [
  new THREE.Vector3(-0.95, HALF, 0.55),
  new THREE.Vector3(-1.0, HALF, -0.05),
  new THREE.Vector3(-0.9, HALF, -0.6),
];
const PILE_ROT = [0.35, -0.25, 0.6];

const STACK_X = 0.9;
const STACK_Z = 0.1;
const STACK_ROT = [Math.PI / 2 + 0.06, Math.PI / 2 - 0.09, Math.PI / 2 + 0.12];
const slot = (k: number) =>
  new THREE.Vector3(STACK_X, HALF + k * BLOCK, STACK_Z);

const THETA_PILE = PILE.map((p) => Math.atan2(p.x, p.z));
const THETA_STACK = Math.atan2(STACK_X, STACK_Z);
const HOLD_DIST = 0.62;
const HOLD_Y = 0.85;
const held = (theta: number) =>
  new THREE.Vector3(
    Math.sin(theta) * HOLD_DIST,
    HOLD_Y,
    Math.cos(theta) * HOLD_DIST,
  );

const PLACE_ARM = [-0.9, -1.45, -2.1];
const PLACE_LEAN = [0.35, 0.1, -0.05];

const FALL_T0 = 8.2;
const FALL_DELAY = [0.12, 0.05, 0];
const FALL_DUR = [0.45, 0.6, 0.72];
const FALL_END = [
  new THREE.Vector3(1.45, HALF, 0.35),
  new THREE.Vector3(2.05, HALF, -0.4),
  new THREE.Vector3(2.7, HALF, 0.6),
];
const FALL_ROTZ = [-Math.PI / 2, -Math.PI, (-3 * Math.PI) / 2];
const FALL_ROTY = [0.4, -0.6, 0.9];
const RESET_T0 = 10.9;

/* ------------------------------------------------------------------ */
/*  Easing helpers                                                     */
/* ------------------------------------------------------------------ */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const ease = (x: number) => x * x * (3 - 2 * x);
const easeIn = (x: number) => x * x;
const easeOut = (x: number) => 1 - (1 - x) * (1 - x);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const backOut = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
/** Parabolic hop: 0 → h → 0 over [start, start + dur]. */
const hop = (t: number, start: number, dur: number, h: number) => {
  const q = (t - start) / dur;
  return q > 0 && q < 1 ? h * 4 * q * (1 - q) : 0;
};

/* ------------------------------------------------------------------ */
/*  Character pose                                                     */
/* ------------------------------------------------------------------ */

type Pose = {
  x: number;
  y: number;
  rotY: number;
  lean: number;
  lArmX: number;
  lArmZ: number;
  rArmX: number;
  rArmZ: number;
  headZ: number;
  hatY: number;
  surprised: boolean;
  brow: number;
  mark: "" | "!" | "?";
  markOpacity: number;
};

function characterPose(t: number): Pose {
  const p: Pose = {
    x: 0,
    y: 0,
    rotY: 0,
    lean: 0,
    lArmX: 0,
    lArmZ: 0,
    rArmX: 0,
    rArmZ: 0,
    headZ: 0,
    hatY: 0,
    surprised: false,
    brow: 0,
    mark: "",
    markOpacity: 0,
  };

  if (t < S0) return p;

  // Stacking
  if (t < S0 + 3 * SEG) {
    const i = Math.floor((t - S0) / SEG);
    const u = t - S0 - i * SEG;
    const prev = i === 0 ? 0 : THETA_STACK;
    const tp = THETA_PILE[i];
    let arms = 0;
    if (u < 0.45) {
      const e = ease(u / 0.45);
      p.rotY = lerp(prev, tp, e);
      p.lean = lerp(0, 0.45, e);
      arms = lerp(0, -0.9, e);
    } else if (u < 0.8) {
      const e = ease((u - 0.45) / 0.35);
      p.rotY = tp;
      p.lean = lerp(0.45, 0.1, e);
      arms = lerp(-0.9, -1.35, e);
    } else if (u < 1.3) {
      const e = ease((u - 0.8) / 0.5);
      p.rotY = lerp(tp, THETA_STACK, e);
      p.lean = 0.1;
      arms = -1.35;
    } else if (u < 1.75) {
      const e = ease((u - 1.3) / 0.45);
      p.rotY = THETA_STACK;
      p.lean = lerp(0.1, PLACE_LEAN[i], e);
      arms = lerp(-1.35, PLACE_ARM[i], e);
      if (i === 2) p.y = 0.1 * e; // tiptoes for the top block
    } else {
      const e = ease((u - 1.75) / 0.25);
      p.rotY = THETA_STACK;
      p.lean = lerp(PLACE_LEAN[i], 0, e);
      arms = lerp(PLACE_ARM[i], 0, e);
      if (i === 2) p.y = 0.1 * (1 - e);
    }
    p.lArmX = p.rArmX = arms;
    return p;
  }

  // Victory hops
  if (t < 7.4) {
    p.rotY = lerp(THETA_STACK, 0.3, ease(prog(t, 6.5, 6.8)));
    const up = ease(prog(t, 6.5, 6.7)) * (1 - ease(prog(t, 7.15, 7.4)));
    p.lArmZ = 2.5 * up;
    p.rArmZ = -2.5 * up;
    p.y = hop(t, 6.6, 0.3, 0.3) + hop(t, 7.0, 0.3, 0.3);
    return p;
  }

  // Watching it wobble
  if (t < FALL_T0) {
    p.rotY = lerp(0.3, 0.6, ease(prog(t, 7.4, 7.8)));
    p.lean = -0.06 * ease(prog(t, 7.6, 8.2));
    return p;
  }

  p.surprised = true;

  // Startled
  if (t < 8.9) {
    p.x = -0.3 * easeOut(prog(t, 8.2, 8.5));
    p.y = hop(t, 8.2, 0.35, 0.25);
    p.rotY = lerp(0.6, 0.9, ease(prog(t, 8.2, 8.4)));
    const up = ease(prog(t, 8.2, 8.3)) * (1 - ease(prog(t, 8.6, 8.9)));
    p.lArmZ = 2.2 * up;
    p.rArmZ = -2.2 * up;
    p.hatY = hop(t, 8.22, 0.4, 0.2);
    p.mark = "!";
    p.markOpacity = prog(t, 8.2, 8.3) * (1 - prog(t, 8.75, 8.9));
    return p;
  }

  p.x = -0.3;

  // Head scratch
  if (t < 10.0) {
    const s = ease(prog(t, 8.9, 9.2));
    p.rotY = 0.9;
    p.headZ = 0.3 * s;
    p.rArmZ = -2.75 * s + 0.15 * Math.sin(t * 20) * s;
    p.rArmX = -0.35 * s;
    p.brow = s;
    p.mark = "?";
    p.markOpacity = prog(t, 9.0, 9.2);
    return p;
  }

  // Shrug at the camera
  if (t < RESET_T0) {
    const e = ease(prog(t, 10.0, 10.3));
    p.rotY = lerp(0.9, 0, e);
    p.headZ = lerp(0.3, -0.22, e);
    p.rArmZ = lerp(-2.75 + 0.15 * Math.sin(t * 20), -1.0, e);
    p.rArmX = lerp(-0.35, -0.3, e);
    p.lArmZ = lerp(0, 1.0, e);
    p.lArmX = lerp(0, -0.3, e);
    p.brow = 1;
    p.mark = "?";
    p.markOpacity = 1 - prog(t, 10.6, 10.9);
    return p;
  }

  // Walk back and reset
  p.surprised = false;
  const e = ease(prog(t, RESET_T0, 11.6));
  p.x = lerp(-0.3, 0, e);
  p.y = 0.04 * Math.abs(Math.sin(e * Math.PI * 3));
  p.headZ = lerp(-0.22, 0, e);
  p.rArmZ = lerp(-1.0, 0, e);
  p.lArmZ = lerp(1.0, 0, e);
  p.rArmX = p.lArmX = lerp(-0.3, 0, e);
  p.brow = 1 - e;
  return p;
}

/* ------------------------------------------------------------------ */
/*  Block poses                                                        */
/* ------------------------------------------------------------------ */

type BlockPose = {
  pos: THREE.Vector3;
  rotY: number;
  rotZ: number;
  scale: number;
};

/** Tower lean (radians, negative = tipping toward +x). */
function stackLean(t: number) {
  if (t < 6.9) return 0;
  let phi = 0;
  // Little jolts each time the character lands a hop
  for (const land of [6.9, 7.3]) {
    if (t > land) {
      const d = t - land;
      phi += 0.04 * Math.sin(d * 30) * Math.exp(-d * 6);
    }
  }
  const w = prog(t, 7.4, FALL_T0);
  phi += 0.06 * Math.sin(w * 6 * Math.PI) * w - 0.2 * easeIn(w);
  return phi;
}

function stackedPose(k: number, phi: number): BlockPose {
  const base = slot(k);
  const pivotX = STACK_X + HALF;
  const dx = base.x - pivotX;
  const dy = base.y;
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  return {
    pos: new THREE.Vector3(pivotX + dx * c - dy * s, dx * s + dy * c, STACK_Z),
    rotY: STACK_ROT[k],
    rotZ: phi,
    scale: 1,
  };
}

const PHI_END = stackLean(FALL_T0);

function fallPose(k: number, t: number): BlockPose {
  const start = stackedPose(k, PHI_END);
  const t0 = FALL_T0 + FALL_DELAY[k];
  const u = prog(t, t0, t0 + FALL_DUR[k]);
  const end = FALL_END[k];
  const pos = new THREE.Vector3(
    lerp(start.pos.x, end.x, easeOut(u)),
    lerp(start.pos.y, end.y, easeIn(u)),
    lerp(start.pos.z, end.z, ease(u)),
  );
  // Settle bounce after landing
  const b = prog(t, t0 + FALL_DUR[k], t0 + FALL_DUR[k] + 0.4);
  if (b > 0 && b < 1) pos.y += 0.12 * Math.abs(Math.sin(b * Math.PI * 2)) * (1 - b);
  return {
    pos,
    rotY: lerp(start.rotY, start.rotY + FALL_ROTY[k], ease(u)),
    rotZ: lerp(start.rotZ, FALL_ROTZ[k], Math.pow(u, 1.3)),
    scale: 1,
  };
}

function blockPose(k: number, t: number): BlockPose {
  const segStart = S0 + k * SEG;

  if (t >= RESET_T0) {
    const d = k * 0.08;
    const shrink = prog(t, RESET_T0 + d, RESET_T0 + 0.25 + d);
    if (shrink < 1) {
      const fp = fallPose(k, t);
      fp.scale = 1 - ease(shrink);
      return fp;
    }
    const grow = prog(t, RESET_T0 + 0.35 + d, RESET_T0 + 0.7 + d);
    return {
      pos: PILE[k].clone(),
      rotY: PILE_ROT[k],
      rotZ: 0,
      scale: Math.max(0, backOut(grow)),
    };
  }

  if (t >= FALL_T0) return fallPose(k, t);
  if (t >= segStart + 1.75) return stackedPose(k, stackLean(t));

  if (t >= segStart + 0.45) {
    const u = t - segStart;
    const tp = THETA_PILE[k];
    if (u < 0.8) {
      const e = ease((u - 0.45) / 0.35);
      const pos = PILE[k].clone().lerp(held(tp), e);
      pos.y += 0.15 * Math.sin(Math.PI * e);
      return { pos, rotY: lerp(PILE_ROT[k], tp, e), rotZ: 0, scale: 1 };
    }
    if (u < 1.3) {
      const th = lerp(tp, THETA_STACK, ease((u - 0.8) / 0.5));
      return { pos: held(th), rotY: th, rotZ: 0, scale: 1 };
    }
    const e = ease((u - 1.3) / 0.45);
    const p0 = held(THETA_STACK);
    const p2 = slot(k);
    const p1 = p0.clone().add(p2).multiplyScalar(0.5);
    p1.y = Math.max(p0.y, p2.y) + 0.4;
    const a = (1 - e) * (1 - e);
    const b = 2 * (1 - e) * e;
    const c = e * e;
    const pos = new THREE.Vector3(
      a * p0.x + b * p1.x + c * p2.x,
      a * p0.y + b * p1.y + c * p2.y,
      a * p0.z + b * p1.z + c * p2.z,
    );
    return { pos, rotY: lerp(THETA_STACK, STACK_ROT[k], e), rotZ: 0, scale: 1 };
  }

  return { pos: PILE[k].clone(), rotY: PILE_ROT[k], rotZ: 0, scale: 1 };
}

/* ------------------------------------------------------------------ */
/*  Scene pieces                                                       */
/* ------------------------------------------------------------------ */

const SKIN = "#f2cdb0";
const HAIR = "#101014";
const VEST = "#ff8a3d";
const SHIRT = "#334155";
const PANTS = "#28366b";
const SHOES = "#1f2430";
const HAT = "#facc15";

function Arm({ side }: { side: 1 | -1 }) {
  return (
    <>
      <mesh position={[0, -0.2, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.28, 6, 12]} />
        <meshStandardMaterial color={SHIRT} roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.44, 0]} castShadow>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.7} />
      </mesh>
      {/* sleeve cuff in vest color so arms read against the body */}
      <mesh position={[side * 0.005, -0.02, 0]}>
        <sphereGeometry args={[0.095, 16, 16]} />
        <meshStandardMaterial color={VEST} roughness={0.7} />
      </mesh>
    </>
  );
}

function Character() {
  const root = useRef<THREE.Group>(null!);
  const upper = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const hat = useRef<THREE.Group>(null!);
  const lArm = useRef<THREE.Group>(null!);
  const rArm = useRef<THREE.Group>(null!);
  const eyes = useRef<THREE.Group>(null!);
  const smile = useRef<THREE.Mesh>(null!);
  const oMouth = useRef<THREE.Mesh>(null!);
  const lBrow = useRef<THREE.Mesh>(null!);
  const rBrow = useRef<THREE.Mesh>(null!);
  const markEl = useRef<HTMLDivElement>(null!);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const t = elapsed % LOOP;
    const p = characterPose(t);

    root.current.position.set(p.x, p.y + 0.012 * Math.sin(elapsed * 2.6), 0);
    root.current.rotation.y = p.rotY;
    upper.current.rotation.x = p.lean;
    head.current.rotation.z = p.headZ;
    hat.current.position.y = p.hatY;
    hat.current.rotation.z = p.hatY * 0.8;

    lArm.current.rotation.set(p.lArmX, 0, p.lArmZ);
    rArm.current.rotation.set(p.rArmX, 0, p.rArmZ);

    // Blink every ~3.3s
    const blink = elapsed % 3.3 < 0.12 ? 0.15 : 1;
    eyes.current.scale.y = p.surprised ? 1.25 : blink;

    smile.current.visible = !p.surprised;
    oMouth.current.visible = p.surprised;

    lBrow.current.position.y = 0.13 + 0.05 * p.brow;
    lBrow.current.rotation.z = -0.25 * p.brow;
    rBrow.current.position.y = 0.13;
    rBrow.current.rotation.z = 0.15 * p.brow;

    if (markEl.current) {
      markEl.current.textContent = p.mark;
      markEl.current.style.opacity = String(p.markOpacity);
      const bob = Math.sin(elapsed * 6) * 4;
      markEl.current.style.transform = `translateY(${bob}px) rotate(${p.mark === "?" ? -10 : 0}deg)`;
    }
  });

  return (
    <group ref={root}>
      {/* Legs */}
      {[-0.12, 0.12].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.25, 6, 12]} />
            <meshStandardMaterial color={PANTS} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, 0.04]} scale={[1, 0.6, 1.4]} castShadow>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color={SHOES} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Upper body pivots at the hips so it can bend */}
      <group ref={upper} position={[0, 0.45, 0]}>
        {/* Safety vest torso */}
        <mesh position={[0, 0.27, 0]} castShadow>
          <capsuleGeometry args={[0.25, 0.22, 8, 20]} />
          <meshStandardMaterial color={VEST} roughness={0.65} />
        </mesh>
        {/* Reflective stripes */}
        {[0.2, 0.36].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.256, 0.256, 0.04, 28, 1, true]} />
            <meshStandardMaterial
              color="#e5e7eb"
              emissive="#e5e7eb"
              emissiveIntensity={0.25}
              metalness={0.3}
              roughness={0.3}
            />
          </mesh>
        ))}
        {/* Shirt collar peeking out */}
        <mesh position={[0, 0.5, 0.02]}>
          <cylinderGeometry args={[0.13, 0.16, 0.06, 20]} />
          <meshStandardMaterial color={SHIRT} />
        </mesh>

        {/* Arms (pivot at shoulders; the character's left is +x) */}
        <group ref={lArm} position={[0.31, 0.48, 0]}>
          <Arm side={1} />
        </group>
        <group ref={rArm} position={[-0.31, 0.48, 0]}>
          <Arm side={-1} />
        </group>

        {/* Head */}
        <group ref={head} position={[0, 0.88, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.32, 32, 32]} />
            <meshStandardMaterial color={SKIN} roughness={0.75} />
          </mesh>
          {/* Ears */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.31, -0.02, 0]} scale={[0.5, 1, 0.8]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color={SKIN} roughness={0.75} />
            </mesh>
          ))}

          {/* Black hair: cap tilted back so it covers the back of the head */}
          <mesh rotation={[-0.45, 0, 0]} position={[0, 0.01, -0.01]} castShadow>
            <sphereGeometry
              args={[0.335, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]}
            />
            <meshStandardMaterial color={HAIR} roughness={0.55} />
          </mesh>
          {/* Side hair */}
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * 0.27, 0.06, -0.04]}
              scale={[0.5, 1.1, 1]}
            >
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshStandardMaterial color={HAIR} roughness={0.55} />
            </mesh>
          ))}
          {/* Bangs */}
          {[-0.17, -0.06, 0.06, 0.17].map((x, i) => (
            <mesh
              key={x}
              position={[x, 0.17 - Math.abs(x) * 0.25, 0.25 - Math.abs(x) * 0.25]}
              rotation={[0.5, 0, (i - 1.5) * -0.25]}
              scale={[1, 1.3, 0.55]}
            >
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial color={HAIR} roughness={0.55} />
            </mesh>
          ))}

          {/* Face */}
          <group ref={eyes} position={[0, 0.0, 0.295]}>
            {[-0.11, 0.11].map((x) => (
              <mesh key={x} position={[x, -0.01, 0]} scale={[0.85, 1.2, 0.6]}>
                <sphereGeometry args={[0.048, 16, 16]} />
                <meshStandardMaterial color="#111" roughness={0.2} />
              </mesh>
            ))}
          </group>
          <mesh ref={lBrow} position={[0.11, 0.13, 0.29]}>
            <boxGeometry args={[0.09, 0.018, 0.02]} />
            <meshStandardMaterial color={HAIR} />
          </mesh>
          <mesh ref={rBrow} position={[-0.11, 0.13, 0.29]}>
            <boxGeometry args={[0.09, 0.018, 0.02]} />
            <meshStandardMaterial color={HAIR} />
          </mesh>
          {[-0.18, 0.18].map((x) => (
            <mesh key={x} position={[x, -0.08, 0.25]} scale={[1, 0.6, 0.4]}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial
                color="#f59e9e"
                transparent
                opacity={0.7}
              />
            </mesh>
          ))}
          <mesh
            ref={smile}
            position={[0, -0.1, 0.3]}
            rotation={[0.2, 0, Math.PI]}
          >
            <torusGeometry args={[0.05, 0.012, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#5b2a2a" />
          </mesh>
          <mesh ref={oMouth} position={[0, -0.13, 0.29]} visible={false}>
            <torusGeometry args={[0.028, 0.012, 8, 16]} />
            <meshStandardMaterial color="#5b2a2a" />
          </mesh>

          {/* Hard hat */}
          <group ref={hat}>
            <group position={[0, 0.11, -0.01]} rotation={[-0.15, 0, 0]}>
              <mesh castShadow>
                <sphereGeometry
                  args={[0.345, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]}
                />
                <meshStandardMaterial color={HAT} roughness={0.35} />
              </mesh>
              {/* Brim */}
              <mesh position={[0, 0.0, 0.02]} castShadow>
                <cylinderGeometry args={[0.41, 0.41, 0.03, 40]} />
                <meshStandardMaterial color={HAT} roughness={0.35} />
              </mesh>
              {/* Front peak */}
              <mesh position={[0, 0.0, 0.38]} scale={[1.6, 0.25, 1]}>
                <sphereGeometry args={[0.1, 16, 8]} />
                <meshStandardMaterial color={HAT} roughness={0.35} />
              </mesh>
              {/* Ridge running front-to-back over the dome */}
              <mesh rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.345, 0.03, 8, 40, Math.PI]} />
                <meshStandardMaterial color="#eab308" roughness={0.35} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* "!" / "?" bubble */}
      <Html position={[0.05, 2.15, 0]} center zIndexRange={[10, 0]}>
        <div
          ref={markEl}
          style={{
            fontFamily: "ui-rounded, system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 44,
            color: "#facc15",
            textShadow: "0 3px 0 #b45309, 0 0 18px rgba(250,204,21,0.45)",
            opacity: 0,
            userSelect: "none",
            pointerEvents: "none",
          }}
        />
      </Html>
    </group>
  );
}

function Block({ index }: { index: number }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    const b = blockPose(index, clock.getElapsedTime() % LOOP);
    ref.current.position.copy(b.pos);
    ref.current.rotation.set(0, b.rotY, b.rotZ, "ZYX");
    ref.current.scale.setScalar(Math.max(0.0001, b.scale));
  });
  return (
    <group ref={ref}>
      <RoundedBox
        args={[BLOCK, BLOCK, BLOCK]}
        radius={0.06}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={COLORS[index]} roughness={0.45} />
      </RoundedBox>
      {/* Inset face detail so they read as toy blocks */}
      {[0, 1, 2, 3].map((f) => (
        <mesh
          key={f}
          rotation={[0, (f * Math.PI) / 2, 0]}
          position={[
            Math.sin((f * Math.PI) / 2) * (HALF + 0.001),
            0,
            Math.cos((f * Math.PI) / 2) * (HALF + 0.001),
          ]}
        >
          <planeGeometry args={[0.3, 0.3]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.18}
            roughness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function useStripeTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 32;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 0, 256, 32);
    ctx.fillStyle = "#111";
    for (let x = -32; x < 288; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 32);
      ctx.lineTo(x + 24, 32);
      ctx.lineTo(x + 48, 0);
      ctx.lineTo(x + 24, 0);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
}

function Barricade(props: JSX.IntrinsicElements["group"]) {
  const stripes = useStripeTexture();
  return (
    <group {...props}>
      {[-0.6, 0.6].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.35, 0.1]} rotation={[0.2, 0, 0]} castShadow>
            <boxGeometry args={[0.06, 0.75, 0.06]} />
            <meshStandardMaterial color="#e5e7eb" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.35, -0.1]} rotation={[-0.2, 0, 0]} castShadow>
            <boxGeometry args={[0.06, 0.75, 0.06]} />
            <meshStandardMaterial color="#e5e7eb" roughness={0.6} />
          </mesh>
        </group>
      ))}
      {[0.62, 0.36].map((y) => (
        <mesh key={y} position={[0, y, 0.03]} castShadow>
          <boxGeometry args={[1.55, 0.16, 0.04]} />
          <meshStandardMaterial map={stripes} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function useSignTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 320;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 14;
    ctx.strokeRect(22, 22, c.width - 44, c.height - 44);
    ctx.fillStyle = "#111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 92px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText("UNDER", c.width / 2, 118);
    ctx.font = "900 70px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText("CONSTRUCTION", c.width / 2, 215);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

/** Road sign on two posts. Jiggles when the falling blocks hit the ground. */
function Sign(props: JSX.IntrinsicElements["group"]) {
  const face = useSignTexture();
  const board = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() % LOOP;
    const d = t - 8.7;
    board.current.rotation.z =
      0.04 + (d > 0 ? 0.06 * Math.sin(d * 28) * Math.exp(-d * 5) : 0);
  });
  return (
    <group {...props}>
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.6, -0.04]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 1.2, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      <group ref={board} position={[0, 1.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.7, 0.04]} />
          <meshStandardMaterial color="#d97706" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[1.4, 0.7]} />
          <meshStandardMaterial map={face} roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

function Cone(props: JSX.IntrinsicElements["group"]) {
  return (
    <group {...props}>
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.38, 0.04, 0.38]} />
        <meshStandardMaterial color="#ea580c" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.27, 0]} castShadow>
        <coneGeometry args={[0.15, 0.5, 24]} />
        <meshStandardMaterial color="#f97316" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.083, 0.1, 0.08, 24, 1, true]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
    </group>
  );
}

/** Frame the scene tightly; pull back on narrow (portrait) boxes so it fits. */
function ResponsiveCamera() {
  const { camera, size } = useThree();
  useMemo(() => {
    const aspect = size.width / size.height;
    const dist = aspect < 1.75 ? (6.2 * 1.75) / Math.max(aspect, 0.6) : 6.2;
    camera.position.set(0.75, 0.75 + dist * 0.3, dist);
    camera.lookAt(0.75, 1.0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/** Transparent canvas: the page behind it supplies the paper background. */
export default function ConstructionScene({
  shadowColor = "#000000",
}: {
  shadowColor?: string;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 32, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ResponsiveCamera />

      <hemisphereLight args={["#ffffff", "#c7d2fe", 0.9]} />
      <directionalLight
        position={[3, 6, 4]}
        intensity={2.2}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.8} color="#CBACF9" />

      {/* Invisible ground that only shows shadows */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial color={shadowColor} opacity={0.18} />
      </mesh>
      <ContactShadows
        position={[0.6, 0.005, 0]}
        color={shadowColor}
        opacity={0.35}
        scale={8}
        blur={2.4}
        far={2}
      />

      <Character />
      {[0, 1, 2].map((i) => (
        <Block key={i} index={i} />
      ))}

      <Barricade position={[-0.3, 0, -1.9]} rotation={[0, 0.15, 0]} />
      <Sign position={[2.25, 0, -1.6]} rotation={[0, -0.25, 0]} />
      <Cone position={[-1.65, 0, 0.6]} />
      <Cone position={[3.35, 0, -0.7]} rotation={[0, 0.4, 0]} />
    </Canvas>
  );
}
