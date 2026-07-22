"use client";

import { useEffect, useRef } from "react";
import { useCanvasResize } from "@/hooks/useCanvasResize";

type AuxConnectorCanvasProps = {
  setCanvasRef: (canvas: HTMLCanvasElement | null) => void;
};

export function AuxConnectorCanvas({ setCanvasRef }: AuxConnectorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useCanvasResize(canvasRef);

  useEffect(() => {
    setCanvasRef(canvasRef.current);
    return () => setCanvasRef(null);
  }, [setCanvasRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[15] h-full w-full"
      aria-hidden="true"
    />
  );
}
