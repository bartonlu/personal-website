import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

/**
 * Paint a texture with the 2D canvas API (no image files or font downloads).
 * `draw` should be a module-level function: it runs once per size.
 */
export function useCanvasTexture(
  width: number,
  height: number,
  draw: Draw,
  anisotropy = 4,
) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext("2d")!, width, height);
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = anisotropy;
    return tex;
  }, [width, height, draw, anisotropy]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
