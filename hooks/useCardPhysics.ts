"use client";

import { useCallback, useEffect, useRef } from "react";
import { stepPhysics } from "@/lib/spatial/physics";
import type { CardPhysicsState } from "@/types/spatial";

export type DragHandle = {
  position: CardPhysicsState;
  dragging: boolean;
  offX: number;
  offY: number;
  cardW: number;
  cardH: number;
  element: HTMLElement | null;
  onTick: () => void;
  onDragEnd?: () => void;
};

export function useCardPhysics() {
  const dragRef = useRef<DragHandle | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runLoop = useRef(() => {
    const entry = dragRef.current;
    if (!entry?.element) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const shouldContinue = stepPhysics(entry.position, entry.dragging, {
      maxX: window.innerWidth - entry.cardW,
      maxY: window.innerHeight - entry.cardH,
    });

    entry.element.style.left = `${entry.position.px}px`;
    entry.element.style.top = `${entry.position.py}px`;
    entry.onTick();

    if (entry.dragging || shouldContinue) {
      rafRef.current = requestAnimationFrame(() => runLoop.current());
    } else {
      rafRef.current = null;
      if (dragRef.current === entry) {
        dragRef.current = null;
      }
    }
  });

  const ensureLoop = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => runLoop.current());
    }
  }, []);

  const startDrag = useCallback(
    (entry: DragHandle, clientX: number, clientY: number) => {
      const rect = entry.element?.getBoundingClientRect();
      if (!rect) {
        return;
      }

      entry.position.px = rect.left;
      entry.position.py = rect.top;
      entry.position.tx = rect.left;
      entry.position.ty = rect.top;
      entry.position.prevTx = rect.left;
      entry.position.prevTy = rect.top;
      entry.position.vx = 0;
      entry.position.vy = 0;
      entry.offX = clientX - rect.left;
      entry.offY = clientY - rect.top;
      entry.dragging = true;

      if (entry.element) {
        entry.element.style.transition = "none";
      }

      dragRef.current = entry;
      document.body.style.cursor = "grabbing";
      ensureLoop();
    },
    [ensureLoop],
  );

  const endDrag = useCallback(() => {
    const entry = dragRef.current;
    if (!entry?.dragging) {
      return;
    }

    entry.dragging = false;
    document.body.style.cursor = "";
    entry.onDragEnd?.();
    ensureLoop();
  }, [ensureLoop]);

  useEffect(() => {
    const handleMove = (clientX: number, clientY: number) => {
      const entry = dragRef.current;
      if (!entry?.dragging) {
        return;
      }
      entry.position.tx = clientX - entry.offX;
      entry.position.ty = clientY - entry.offY;
    };

    const onMouseMove = (event: MouseEvent) => {
      handleMove(event.clientX, event.clientY);
    };

    const onTouchMove = (event: TouchEvent) => {
      const entry = dragRef.current;
      if (!entry?.dragging) {
        return;
      }
      handleMove(event.touches[0].clientX, event.touches[0].clientY);
      event.preventDefault();
    };

    const onEnd = () => endDrag();

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onEnd);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onEnd);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onEnd);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onEnd);
      stopLoop();
    };
  }, [endDrag, stopLoop]);

  return { startDrag, stopLoop };
}
