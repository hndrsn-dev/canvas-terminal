import {
  CONNECTOR_LINE_WIDTH,
  CONNECTOR_STROKE_COLOR,
  DASH_LENGTH,
  DASH_STEP,
} from "@/lib/spatial/constants";

export function dashedSegments(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
  opacity: number = 0.42,
): void {
  if (progress <= 0 || opacity <= 0) {
    return;
  }

  const totalLen = Math.hypot(x2 - x1, y2 - y1);
  const len = progress * totalLen;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  ctx.save();
  ctx.strokeStyle = `rgba(${CONNECTOR_STROKE_COLOR}, ${Math.min(1, opacity)})`;
  ctx.lineWidth = CONNECTOR_LINE_WIDTH;

  let pos = 0;
  ctx.beginPath();
  while (pos < len) {
    const segmentEnd = Math.min(pos + DASH_LENGTH, len);
    ctx.moveTo(x1 + cos * pos, y1 + sin * pos);
    ctx.lineTo(x1 + cos * segmentEnd, y1 + sin * segmentEnd);
    pos += DASH_STEP;
  }
  ctx.stroke();
  ctx.restore();
}
