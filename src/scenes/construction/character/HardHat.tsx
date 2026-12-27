import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { characterPose } from "../animation/characterPose";
import { loopTime } from "../animation/timeline";
import { PALETTE } from "./palette";

/** Yellow hard hat that pops up when the character is startled. */
export function HardHat() {
  const ref = useRef<Group>(null!);

  useFrame(({ clock }) => {
    const { hatLift } = characterPose(loopTime(clock.getElapsedTime()));
    ref.current.position.y = hatLift;
    ref.current.rotation.z = hatLift * 0.8;
  });

  return (
    <group ref={ref}>
      <group position={[0, 0.11, -0.01]} rotation={[-0.15, 0, 0]}>
        {/* Dome */}
        <mesh castShadow>
          <sphereGeometry args={[0.345, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={PALETTE.hat} roughness={0.35} />
        </mesh>
        {/* Brim */}
        <mesh position={[0, 0, 0.02]} castShadow>
          <cylinderGeometry args={[0.41, 0.41, 0.03, 40]} />
          <meshStandardMaterial color={PALETTE.hat} roughness={0.35} />
        </mesh>
        {/* Front peak */}
        <mesh position={[0, 0, 0.38]} scale={[1.6, 0.25, 1]}>
          <sphereGeometry args={[0.1, 16, 8]} />
          <meshStandardMaterial color={PALETTE.hat} roughness={0.35} />
        </mesh>
        {/* Ridge running front-to-back over the dome */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.345, 0.03, 8, 40, Math.PI]} />
          <meshStandardMaterial color={PALETTE.hatRidge} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}
