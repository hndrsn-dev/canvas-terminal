"use client";

import { useCallback, useRef, useState } from "react";
import { animateLine } from "@/lib/connector/animateLine";
import { retractLine } from "@/lib/connector/retractLine";
import {
  CONNECTOR_ANIMATION_MS,
  CONNECTOR_RETRACT_MS,
  CONNECTOR_STROKE_OPACITY,
  GHOST_CONNECTOR_MS,
  GHOST_CONNECTOR_OPACITY,
} from "@/lib/spatial/constants";
import {
  getOccupiedAuxSlots,
  pickAuxLeft,
  pickAuxTop,
} from "@/lib/spatial/auxPlacement";
import { createPhysicsState } from "@/lib/spatial/physics";
import type { AuxCardEntry, GhostConnector, PanelData } from "@/types/spatial";

type UseAuxCardsOptions = {
  panelOpen: boolean;
  panelWidth: number;
  panelData: PanelData | null;
  getPanelHeaderBottom: () => number;
};

export function useAuxCards({
  panelOpen,
  panelWidth,
  panelData,
  getPanelHeaderBottom,
}: UseAuxCardsOptions) {
  const [auxCards, setAuxCards] = useState<Record<string, AuxCardEntry>>({});
  const auxCardsRef = useRef<Record<string, AuxCardEntry>>({});
  const ghostConnectorsRef = useRef<GhostConnector[]>([]);
  const openCountRef = useRef(0);
  const cancelAnimationRef = useRef<(() => void) | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const commitAuxCards = useCallback((next: Record<string, AuxCardEntry>) => {
    auxCardsRef.current = next;
    setAuxCards(next);
  }, []);

  const setCanvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas;
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const applyPanelClip = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const headerBottom = getPanelHeaderBottom();
      if (headerBottom <= 0) {
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }

      const panelRight = panelWidth;
      ctx.beginPath();
      ctx.rect(panelRight, 0, canvas.width - panelRight, canvas.height);
      ctx.rect(0, headerBottom, panelRight, canvas.height - headerBottom);
      ctx.clip();
    },
    [getPanelHeaderBottom, panelWidth],
  );

  const drawAuxConnector = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      opacity: number,
    ) => {
      if (opacity <= 0) {
        return;
      }
      ctx.save();
      applyPanelClip(ctx);
      ctx.strokeStyle = `rgba(92, 102, 69, ${Math.min(1, opacity)})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    },
    [applyPanelClip],
  );

  const drawAllAuxConnectors = useCallback(
    (excludeSectionId?: string) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        return;
      }

      clearCanvas();
      const now = performance.now();

      ghostConnectorsRef.current.forEach((ghost) => {
        const age = now - ghost.t;
        drawAuxConnector(
          ctx,
          ghost.x1,
          ghost.y1,
          ghost.x2,
          ghost.y2,
          GHOST_CONNECTOR_OPACITY * (1 - age / GHOST_CONNECTOR_MS),
        );
      });

      Object.entries(auxCardsRef.current).forEach(([sectionId, entry]) => {
        if (sectionId === excludeSectionId || !entry.connector || entry.connFade <= 0.01) {
          return;
        }
        drawAuxConnector(
          ctx,
          entry.connector.x1,
          entry.connector.y1,
          entry.connector.x2,
          entry.connector.y2,
          entry.connFade * CONNECTOR_STROKE_OPACITY,
        );
      });
    },
    [clearCanvas, drawAuxConnector],
  );

  const startGhostDecay = useCallback(
    (connector: { x1: number; y1: number; x2: number; y2: number }) => {
      ghostConnectorsRef.current = [
        ...ghostConnectorsRef.current,
        { ...connector, t: performance.now() },
      ];

      const decay = () => {
        const now = performance.now();
        ghostConnectorsRef.current = ghostConnectorsRef.current.filter(
          (ghost) => now - ghost.t < GHOST_CONNECTOR_MS,
        );
        drawAllAuxConnectors();
        if (ghostConnectorsRef.current.length > 0) {
          requestAnimationFrame(decay);
        }
      };

      requestAnimationFrame(decay);
    },
    [drawAllAuxConnectors],
  );

  const openAuxCard = useCallback(
    (sectionId: string, nodeElement: HTMLElement) => {
      if (auxCardsRef.current[sectionId]) {
        return false;
      }

      const section = panelData?.sections.find(
        (item) => item.id === sectionId,
      );
      if (!section) {
        return false;
      }

      const nodeRect = nodeElement.getBoundingClientRect();
      const nodeOrigin = {
        x: nodeRect.left + nodeRect.width / 2,
        y: nodeRect.top + nodeRect.height / 2,
      };

      const cardW = section.aW;
      const cardH = section.aH;
      const auxLeft = pickAuxLeft(panelWidth, cardW, openCountRef.current);
      const auxTop = pickAuxTop(
        nodeOrigin.y - cardH / 2,
        cardH,
        getOccupiedAuxSlots(auxCardsRef.current),
      );
      openCountRef.current += 1;

      const entry: AuxCardEntry = {
        sectionId,
        nodeOrigin,
        position: createPhysicsState(auxLeft, auxTop),
        connector: null,
        connFade: 1,
        dragging: false,
        cardW,
        cardH,
        retracting: false,
      };

      commitAuxCards({ ...auxCardsRef.current, [sectionId]: entry });

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        return true;
      }

      const connX2 = auxLeft;
      const connY2 = auxTop + 32;
      const connector = {
        x1: nodeOrigin.x,
        y1: nodeOrigin.y,
        x2: connX2,
        y2: connY2,
      };

      cancelAnimationRef.current?.();
      cancelAnimationRef.current = animateLine({
        ctx,
        x1: connector.x1,
        y1: connector.y1,
        x2: connector.x2,
        y2: connector.y2,
        duration: CONNECTOR_ANIMATION_MS - 60,
        beforeDraw: () => drawAllAuxConnectors(sectionId),
        onComplete: () => {
          const existing = auxCardsRef.current[sectionId];
          if (existing) {
            commitAuxCards({
              ...auxCardsRef.current,
              [sectionId]: {
                ...existing,
                connector,
                connFade: 1,
              },
            });
          }
          drawAllAuxConnectors();
          cancelAnimationRef.current = null;
        },
      });

      return true;
    },
    [commitAuxCards, drawAllAuxConnectors, panelData, panelWidth],
  );

  const closeAuxCard = useCallback(
    (sectionId: string) => {
      const entry = auxCardsRef.current[sectionId];
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");

      if (!entry) {
        return;
      }

      const connector = entry.connector ? { ...entry.connector } : null;

      const next = { ...auxCardsRef.current };
      delete next[sectionId];
      commitAuxCards(next);

      if (!connector || !ctx) {
        if (connector) {
          startGhostDecay(connector);
        }
        drawAllAuxConnectors();
        return;
      }

      cancelAnimationRef.current?.();
      cancelAnimationRef.current = retractLine({
        ctx,
        x1: connector.x1,
        y1: connector.y1,
        x2: connector.x2,
        y2: connector.y2,
        duration: CONNECTOR_RETRACT_MS,
        beforeDraw: () => drawAllAuxConnectors(sectionId),
        onComplete: () => {
          startGhostDecay(connector);
          drawAllAuxConnectors();
          cancelAnimationRef.current = null;
        },
      });
    },
    [commitAuxCards, drawAllAuxConnectors, startGhostDecay],
  );

  const toggleAuxCard = useCallback(
    (sectionId: string, nodeElement: HTMLElement) => {
      if (auxCardsRef.current[sectionId]) {
        closeAuxCard(sectionId);
        return;
      }
      openAuxCard(sectionId, nodeElement);
    },
    [closeAuxCard, openAuxCard],
  );

  const closeAllAuxCards = useCallback(() => {
    auxCardsRef.current = {};
    ghostConnectorsRef.current = [];
    commitAuxCards({});
    clearCanvas();
    openCountRef.current = 0;
  }, [clearCanvas, commitAuxCards]);

  const syncAuxConnector = useCallback(
    (sectionId: string, commitState = false) => {
      const entry = auxCardsRef.current[sectionId];
      if (!entry) {
        return;
      }

      const connector = {
        x1: entry.nodeOrigin.x,
        y1: entry.nodeOrigin.y,
        x2: entry.position.px,
        y2: entry.position.py + 32,
      };

      auxCardsRef.current = {
        ...auxCardsRef.current,
        [sectionId]: { ...entry, connector },
      };

      drawAllAuxConnectors();

      if (commitState) {
        setAuxCards({ ...auxCardsRef.current });
      }
    },
    [drawAllAuxConnectors],
  );

  const updateAuxNodeOrigin = useCallback(
    (sectionId: string, nodeElement: HTMLElement | null) => {
      const entry = auxCardsRef.current[sectionId];
      if (!entry || !nodeElement) {
        return;
      }

      const rect = nodeElement.getBoundingClientRect();
      const inView = rect.top > -20 && rect.bottom < window.innerHeight + 20;
      const nodeOrigin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };

      auxCardsRef.current = {
        ...auxCardsRef.current,
        [sectionId]: {
          ...entry,
          nodeOrigin,
          connFade: inView ? 1 : Math.max(0, entry.connFade - 0.1),
        },
      };

      if (entry.connector) {
        auxCardsRef.current[sectionId].connector = {
          x1: nodeOrigin.x,
          y1: nodeOrigin.y,
          x2: entry.position.px,
          y2: entry.position.py + 32,
        };
      }

      drawAllAuxConnectors();
      setAuxCards({ ...auxCardsRef.current });
    },
    [drawAllAuxConnectors],
  );

  const handleResize = useCallback(() => {
    if (!panelOpen) {
      return;
    }

    requestAnimationFrame(() => {
      const minX = panelWidth - 80 - 20;
      const next: Record<string, AuxCardEntry> = {};

      Object.entries(auxCardsRef.current).forEach(([sectionId, entry]) => {
        const maxX = window.innerWidth - entry.cardW - 8;
        const maxY = window.innerHeight - entry.cardH - 8;
        const px = Math.max(minX, Math.min(entry.position.px, maxX));
        const py = Math.max(8, Math.min(entry.position.py, maxY));
        const connector = entry.connector
          ? {
              x1: entry.nodeOrigin.x,
              y1: entry.nodeOrigin.y,
              x2: px,
              y2: py + 32,
            }
          : entry.connector;

        next[sectionId] = {
          ...entry,
          position: {
            ...entry.position,
            px,
            py,
            tx: px,
            ty: py,
            prevTx: px,
            prevTy: py,
            vx: 0,
            vy: 0,
          },
          connector,
        };
      });

      commitAuxCards(next);
      drawAllAuxConnectors();
    });
  }, [commitAuxCards, drawAllAuxConnectors, panelOpen, panelWidth]);

  return {
    auxCards,
    auxCardsRef,
    setCanvasRef,
    toggleAuxCard,
    closeAuxCard,
    closeAllAuxCards,
    syncAuxConnector,
    updateAuxNodeOrigin,
    drawAllAuxConnectors,
    handleResize,
  };
}
