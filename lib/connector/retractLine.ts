import { dashedSegments } from "@/lib/connector/dashedSegments";
import { CONNECTOR_STROKE_OPACITY } from "@/lib/spatial/constants";

export type RetractLineOptions = {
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

export function retractLine({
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
}: RetractLineOptions): () => void {
  const start = performance.now();
  let animationId: number | null = null;

  const tick = (now: number) => {
    const rawProgress = Math.min((now - start) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - rawProgress, 3);
    const remainingProgress = 1 - easedProgress;

    onFrame?.();
    beforeDraw?.();
    dashedSegments(ctx, x1, y1, x2, y2, remainingProgress, opacity);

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
