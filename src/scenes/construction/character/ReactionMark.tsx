import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Sprite, SpriteMaterial } from "three";
import { characterPose } from "../animation/characterPose";
import { loopTime } from "../animation/timeline";
import { useCanvasTexture } from "../props/useCanvasTexture";

const drawGlyph = (glyph: string) =>
  function draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.font = "900 104px 'Helvetica Neue', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Darker drop for depth, then the yellow glyph with a soft glow
    ctx.fillStyle = "#b45309";
    ctx.fillText(glyph, w / 2, h / 2 + 6);
    ctx.shadowColor = "rgba(250, 204, 21, 0.5)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#facc15";
    ctx.fillText(glyph, w / 2, h / 2);
  };
const drawBang = drawGlyph("!");
const drawQuestion = drawGlyph("?");

const BASE_Y = 2.15;

/** The "!" or "?" that floats above the character's head. */
export function ReactionMark() {
  const bang = useCanvasTexture(128, 128, drawBang);
  const question = useCanvasTexture(128, 128, drawQuestion);
  const sprite = useRef<Sprite>(null!);
  const material = useRef<SpriteMaterial>(null!);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const { mark, markOpacity } = characterPose(loopTime(elapsed));

    sprite.current.visible = markOpacity > 0;
    if (!sprite.current.visible) return;

    const map = mark === "?" ? question : bang;
    if (material.current.map !== map) {
      material.current.map = map;
      material.current.needsUpdate = true;
    }
    material.current.opacity = markOpacity;
    material.current.rotation = mark === "?" ? -0.17 : 0;
    sprite.current.position.y = BASE_Y + 0.03 * Math.sin(elapsed * 6);
  });

  return (
    <sprite ref={sprite} position={[0.05, BASE_Y, 0]} scale={0.6} visible={false}>
      <spriteMaterial ref={material} map={bang} transparent depthWrite={false} />
    </sprite>
  );
}
