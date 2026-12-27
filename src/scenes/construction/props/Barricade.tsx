import type { ThreeElements } from "@react-three/fiber";
import { useCanvasTexture } from "./useCanvasTexture";

function drawStripes(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#facc15";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#111";
  for (let x = -h; x < w + h; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + 24, h);
    ctx.lineTo(x + 48, 0);
    ctx.lineTo(x + 24, 0);
    ctx.closePath();
    ctx.fill();
  }
}

/** Sawhorse barricade with yellow-and-black striped boards. */
export function Barricade(props: ThreeElements["group"]) {
  const stripes = useCanvasTexture(256, 32, drawStripes);

  return (
    <group {...props}>
      {/* A-frame legs */}
      {[-0.6, 0.6].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0, 0.35, s * 0.1]} rotation={[s * 0.2, 0, 0]} castShadow>
              <boxGeometry args={[0.06, 0.75, 0.06]} />
              <meshStandardMaterial color="#e5e7eb" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Boards */}
      {[0.62, 0.36].map((y) => (
        <mesh key={y} position={[0, y, 0.03]} castShadow>
          <boxGeometry args={[1.55, 0.16, 0.04]} />
          <meshStandardMaterial map={stripes} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}
