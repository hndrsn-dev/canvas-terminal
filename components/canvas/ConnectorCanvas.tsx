"use client";

import { useRef } from "react";
import { useCanvasResize } from "@/hooks/useCanvasResize";

type ConnectorCanvasProps = {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
};

export function ConnectorCanvas({ canvasRef }: ConnectorCanvasProps) {
  const localRef = useRef<HTMLCanvasElement>(null);
  const resolvedRef = canvasRef ?? localRef;

  useCanvasResize(resolvedRef);

  return (
    <canvas
      ref={resolvedRef}
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
      aria-hidden="true"
    />
  );
}
