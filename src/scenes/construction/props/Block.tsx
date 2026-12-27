import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { Group } from "three";
import { blockPose } from "../animation/blockPose";
import { BLOCK_SIZE, HALF } from "../animation/layout";
import { loopTime } from "../animation/timeline";

const BLOCK_COLORS = ["#CBACF9", "#7dd3fc", "#fb923c"];

/** One of the three toy blocks. `index` 0 is the bottom of the tower. */
export function Block({ index }: { index: number }) {
  const ref = useRef<Group>(null!);

  useFrame(({ clock }) => {
    const b = blockPose(index, loopTime(clock.getElapsedTime()));
    ref.current.position.copy(b.pos);
    // "ZYX" order applies the y spin first, then the world-z tip-over
    ref.current.rotation.set(0, b.rotY, b.rotZ, "ZYX");
    ref.current.scale.setScalar(Math.max(0.0001, b.scale));
  });

  return (
    <group ref={ref}>
      <RoundedBox
        args={[BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE]}
        radius={0.06}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={BLOCK_COLORS[index]} roughness={0.45} />
      </RoundedBox>

      {/* Lighter square on each side so they read as toy blocks */}
      {[0, 1, 2, 3].map((face) => {
        const angle = (face * Math.PI) / 2;
        return (
          <mesh
            key={face}
            rotation={[0, angle, 0]}
            position={[Math.sin(angle) * (HALF + 0.001), 0, Math.cos(angle) * (HALF + 0.001)]}
          >
            <planeGeometry args={[0.3, 0.3]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.18} roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}
