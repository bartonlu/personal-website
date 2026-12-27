import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { characterPose } from "../animation/characterPose";
import { loopTime } from "../animation/timeline";
import { Arm } from "./Arm";
import { Head } from "./Head";
import { ReactionMark } from "./ReactionMark";
import { PALETTE } from "./palette";

/**
 * The little builder. Stands at the origin facing +z. Body motion is driven
 * here; the head, hat and "!"/"?" each read the same pose themselves.
 */
export function Character() {
  const root = useRef<Group>(null!);
  const upperBody = useRef<Group>(null!);
  const leftArm = useRef<Group>(null!);
  const rightArm = useRef<Group>(null!);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const p = characterPose(loopTime(elapsed));
    const breathe = 0.012 * Math.sin(elapsed * 2.6);

    root.current.position.set(p.x, p.y + breathe, 0);
    root.current.rotation.y = p.rotY;
    upperBody.current.rotation.x = p.lean;
    leftArm.current.rotation.set(p.lArmX, 0, p.lArmZ);
    rightArm.current.rotation.set(p.rArmX, 0, p.rArmZ);
  });

  return (
    <group ref={root}>
      <Legs />

      {/* Upper body pivots at the hips so it can bend */}
      <group ref={upperBody} position={[0, 0.45, 0]}>
        <Torso />
        <Arm ref={leftArm} side={1} />
        <Arm ref={rightArm} side={-1} />
        <Head position={[0, 0.88, 0]} />
      </group>

      <ReactionMark />
    </group>
  );
}

function Legs() {
  return (
    <>
      {[-0.12, 0.12].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.25, 6, 12]} />
            <meshStandardMaterial color={PALETTE.pants} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, 0.04]} scale={[1, 0.6, 1.4]} castShadow>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color={PALETTE.shoes} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Safety vest with reflective stripes, and a shirt collar. */
function Torso() {
  return (
    <>
      <mesh position={[0, 0.27, 0]} castShadow>
        <capsuleGeometry args={[0.25, 0.22, 8, 20]} />
        <meshStandardMaterial color={PALETTE.vest} roughness={0.65} />
      </mesh>
      {[0.2, 0.36].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.256, 0.256, 0.04, 28, 1, true]} />
          <meshStandardMaterial
            color={PALETTE.reflective}
            emissive={PALETTE.reflective}
            emissiveIntensity={0.25}
            metalness={0.3}
            roughness={0.3}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.5, 0.02]}>
        <cylinderGeometry args={[0.13, 0.16, 0.06, 20]} />
        <meshStandardMaterial color={PALETTE.shirt} />
      </mesh>
    </>
  );
}
