import { useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import type { Group } from "three";
import { loopTime, PHASE } from "../animation/timeline";
import { useCanvasTexture } from "./useCanvasTexture";

/** Roughly when the falling blocks hit the ground. */
const JOLT_AT = PHASE.fall + 0.5;

function drawSign(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.fillStyle = "#111";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 92px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText("UNDER", w / 2, 118);
  ctx.font = "900 70px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText("CONSTRUCTION", w / 2, 215);
}

/** "Under construction" road sign on two posts. Jiggles when the tower crashes. */
export function Sign(props: ThreeElements["group"]) {
  const face = useCanvasTexture(640, 320, drawSign, 8);
  const board = useRef<Group>(null!);

  useFrame(({ clock }) => {
    const d = loopTime(clock.getElapsedTime()) - JOLT_AT;
    const jiggle = d > 0 ? 0.06 * Math.sin(d * 28) * Math.exp(-d * 5) : 0;
    board.current.rotation.z = 0.04 + jiggle;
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
