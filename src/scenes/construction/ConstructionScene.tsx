import { useLayoutEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { Character } from "./character/Character";
import { Barricade } from "./props/Barricade";
import { Block } from "./props/Block";
import { Cone } from "./props/Cone";
import { Sign } from "./props/Sign";

/**
 * The under-construction animation. The canvas is transparent, so whatever
 * is behind it on the page (the grid paper) shows through.
 */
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
      <FitCamera />
      <Lights />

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

/** Frame the scene tightly; pull back on narrow (portrait) boxes so it fits. */
function FitCamera() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  useLayoutEffect(() => {
    const aspect = size.width / size.height;
    const dist = aspect < 1.75 ? (6.2 * 1.75) / Math.max(aspect, 0.6) : 6.2;
    camera.position.set(0.75, 0.75 + dist * 0.3, dist);
    camera.lookAt(0.75, 1.0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

function Lights() {
  return (
    <>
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
      {/* Soft purple rim light from behind */}
      <directionalLight position={[-4, 3, -3]} intensity={0.8} color="#CBACF9" />
    </>
  );
}
