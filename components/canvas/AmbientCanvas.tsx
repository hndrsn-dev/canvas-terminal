"use client";

import { useEffect, useRef } from "react";
import { useCanvasResize } from "@/hooks/useCanvasResize";

type AmbientCanvasProps = {
  dimmed?: boolean;
};

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  op: number;
};

export function AmbientCanvas({ dimmed = false }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -999, y: -999 });
  const particlesRef = useRef<Particle[]>([]);
  const timeRef = useRef(0);

  useCanvasResize(canvasRef);

  useEffect(() => {
    const handleMove = (event: MouseEvent) => {
      mouseRef.current = { x: event.clientX, y: event.clientY };
    };

    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const initParticles = () => {
      const count = Math.floor((canvas.width * canvas.height) / 12000);
      particlesRef.current = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.2 + 0.3,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        op: Math.random() * 0.4 + 0.1,
      }));
    };

    initParticles();

    let animationId = 0;

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      const mouse = mouseRef.current;
      timeRef.current += 0.003;
      const time = timeRef.current;

      ctx.clearRect(0, 0, W, H);

      const gradient = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.38);
      gradient.addColorStop(0, "rgba(196,137,10,0.045)");
      gradient.addColorStop(0.5, "rgba(92,102,69,0.03)");
      gradient.addColorStop(1, "rgba(247,244,238,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, W, H);

      const sx = Math.sin(time * 0.7) * W * 0.06;
      const sy = Math.cos(time * 0.5) * H * 0.05;
      const gradient2 = ctx.createRadialGradient(
        W * 0.3 + sx,
        H * 0.3 + sy,
        0,
        W * 0.3 + sx,
        H * 0.3 + sy,
        W * 0.3,
      );
      gradient2.addColorStop(0, "rgba(138,150,104,0.04)");
      gradient2.addColorStop(1, "rgba(247,244,238,0)");
      ctx.fillStyle = gradient2;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(92,102,69,0.07)";
      ctx.lineWidth = 0.5;
      for (let x = 0; x < W; x += 44) {
        const wave = Math.sin(time + x * 0.015) * 1.5;
        ctx.beginPath();
        ctx.moveTo(x + wave, 0);
        ctx.lineTo(x + wave, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 44) {
        const wave = Math.sin(time * 1.1 + y * 0.015) * 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y + wave);
        ctx.lineTo(W, y + wave);
        ctx.stroke();
      }

      particlesRef.current.forEach((particle) => {
        const dx = particle.x - mouse.x;
        const dy = particle.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - distance / 180);
        particle.x += particle.vx + influence * dx * 0.0015;
        particle.y += particle.vy + influence * dy * 0.0015;

        if (particle.x < 0) {
          particle.x = W;
        }
        if (particle.x > W) {
          particle.x = 0;
        }
        if (particle.y < 0) {
          particle.y = H;
        }
        if (particle.y > H) {
          particle.y = 0;
        }

        const opacity = particle.op * (0.8 + Math.sin(time * 2 + particle.x) * 0.2);
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(92,102,69,${opacity})`;
        ctx.fill();
      });

      animationId = requestAnimationFrame(draw);
    };

    const handleResize = () => initParticles();
    window.addEventListener("resize", handleResize);
    animationId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`ambient-layer pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-500 ${
        dimmed ? "opacity-10" : "opacity-[0.45]"
      }`}
      aria-hidden="true"
    />
  );
}
