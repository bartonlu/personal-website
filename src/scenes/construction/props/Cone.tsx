import type { ThreeElements } from "@react-three/fiber";

/** Traffic cone with a white reflective band. */
export function Cone(props: ThreeElements["group"]) {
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
