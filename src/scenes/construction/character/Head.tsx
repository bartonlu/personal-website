import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { characterPose } from "../animation/characterPose";
import { loopTime } from "../animation/timeline";
import { HardHat } from "./HardHat";
import { PALETTE } from "./palette";

const BLINK_EVERY = 3.3;
const BLINK_LENGTH = 0.12;

/** Head with black hair and bangs, a face that reacts, and the hard hat. */
export function Head(props: { position: [number, number, number] }) {
  const head = useRef<Group>(null!);
  const eyes = useRef<Group>(null!);
  const smile = useRef<Mesh>(null!);
  const oMouth = useRef<Mesh>(null!);
  const lBrow = useRef<Mesh>(null!);
  const rBrow = useRef<Mesh>(null!);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const p = characterPose(loopTime(elapsed));

    head.current.rotation.z = p.headTilt;

    const blinking = elapsed % BLINK_EVERY < BLINK_LENGTH;
    eyes.current.scale.y = p.surprised ? 1.25 : blinking ? 0.15 : 1;

    smile.current.visible = !p.surprised;
    oMouth.current.visible = p.surprised;

    // Raise one eyebrow when confused
    lBrow.current.position.y = 0.13 + 0.05 * p.brow;
    lBrow.current.rotation.z = -0.25 * p.brow;
    rBrow.current.rotation.z = 0.15 * p.brow;
  });

  return (
    <group ref={head} {...props}>
      <mesh castShadow>
        <sphereGeometry args={[0.32, 32, 32]} />
        <meshStandardMaterial color={PALETTE.skin} roughness={0.75} />
      </mesh>

      {/* Ears */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.31, -0.02, 0]} scale={[0.5, 1, 0.8]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color={PALETTE.skin} roughness={0.75} />
        </mesh>
      ))}

      <Hair />

      {/* Eyes */}
      <group ref={eyes} position={[0, 0, 0.295]}>
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, -0.01, 0]} scale={[0.85, 1.2, 0.6]}>
            <sphereGeometry args={[0.048, 16, 16]} />
            <meshStandardMaterial color={PALETTE.eyes} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Eyebrows */}
      <mesh ref={lBrow} position={[0.11, 0.13, 0.29]}>
        <boxGeometry args={[0.09, 0.018, 0.02]} />
        <meshStandardMaterial color={PALETTE.hair} />
      </mesh>
      <mesh ref={rBrow} position={[-0.11, 0.13, 0.29]}>
        <boxGeometry args={[0.09, 0.018, 0.02]} />
        <meshStandardMaterial color={PALETTE.hair} />
      </mesh>

      {/* Blush */}
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, -0.08, 0.25]} scale={[1, 0.6, 0.4]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={PALETTE.blush} transparent opacity={0.7} />
        </mesh>
      ))}

      {/* Mouth: a smile normally, a small "o" when surprised */}
      <mesh ref={smile} position={[0, -0.1, 0.3]} rotation={[0.2, 0, Math.PI]}>
        <torusGeometry args={[0.05, 0.012, 8, 16, Math.PI]} />
        <meshStandardMaterial color={PALETTE.mouth} />
      </mesh>
      <mesh ref={oMouth} position={[0, -0.13, 0.29]} visible={false}>
        <torusGeometry args={[0.028, 0.012, 8, 16]} />
        <meshStandardMaterial color={PALETTE.mouth} />
      </mesh>

      <HardHat />
    </group>
  );
}

function Hair() {
  return (
    <>
      {/* Cap tilted back so it covers the back of the head */}
      <mesh rotation={[-0.45, 0, 0]} position={[0, 0.01, -0.01]} castShadow>
        <sphereGeometry args={[0.335, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={PALETTE.hair} roughness={0.55} />
      </mesh>
      {/* Sides */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.27, 0.06, -0.04]} scale={[0.5, 1.1, 1]}>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color={PALETTE.hair} roughness={0.55} />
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
          <meshStandardMaterial color={PALETTE.hair} roughness={0.55} />
        </mesh>
      ))}
    </>
  );
}
