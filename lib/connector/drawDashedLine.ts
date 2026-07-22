import { dashedSegments } from "@/lib/connector/dashedSegments";

export function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opacity: number = 0.42,
): void {
  dashedSegments(ctx, x1, y1, x2, y2, 1, opacity);
}
