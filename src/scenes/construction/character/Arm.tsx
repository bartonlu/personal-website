import type { Ref } from "react";
import type { Group } from "three";
import { PALETTE } from "./palette";

type ArmProps = {
  /** 1 for the character's left (+x), -1 for its right. */
  side: 1 | -1;
  /** The shoulder pivot. Rotate it to move the arm. */
  ref?: Ref<Group>;
};

/** An arm hanging from a shoulder pivot. */
export function Arm({ side, ref }: ArmProps) {
  return (
    <group ref={ref} position={[side * 0.31, 0.48, 0]}>
      <mesh position={[0, -0.2, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.28, 6, 12]} />
        <meshStandardMaterial color={PALETTE.shirt} roughness={0.8} />
      </mesh>
      {/* Hand */}
      <mesh position={[0, -0.44, 0]} castShadow>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshStandardMaterial color={PALETTE.skin} roughness={0.7} />
      </mesh>
      {/* Shoulder in vest color so arms read against the body */}
      <mesh position={[side * 0.005, -0.02, 0]}>
        <sphereGeometry args={[0.095, 16, 16]} />
        <meshStandardMaterial color={PALETTE.vest} roughness={0.7} />
      </mesh>
    </group>
  );
}
