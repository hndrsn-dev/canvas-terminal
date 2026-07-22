import { dashedSegments } from "@/lib/connector/dashedSegments";
import { CONNECTOR_STROKE_OPACITY } from "@/lib/spatial/constants";

export function easeInOutQuad(progress: number): number {
  return progress < 0.5
    ? 2 * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 2) / 2;
}

export type AnimateLineOptions = {
  ctx: CanvasRenderingContext2D;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  duration: number;
  onFrame?: () => void;
  beforeDraw?: () => void;
  onComplete?: () => void;
  opacity?: number;
};

export function animateLine({
  ctx,
  x1,
  y1,
  x2,
  y2,
  duration,
  onFrame,
  beforeDraw,
  onComplete,
  opacity = CONNECTOR_STROKE_OPACITY,
}: AnimateLineOptions): () => void {
  const start = performance.now();
  let animationId: number | null = null;

  const tick = (now: number) => {
    const rawProgress = Math.min((now - start) / duration, 1);
    const easedProgress = easeInOutQuad(rawProgress);

    onFrame?.();
    beforeDraw?.();
    dashedSegments(ctx, x1, y1, x2, y2, easedProgress, opacity);

    if (rawProgress < 1) {
      animationId = requestAnimationFrame(tick);
      return;
    }

    animationId = null;
    onComplete?.();
  };

  animationId = requestAnimationFrame(tick);

  return () => {
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  };
}
