"use client";

import { useCallback, useRef, useState } from "react";
import { animateLine } from "@/lib/connector/animateLine";
import { drawAllConnectors } from "@/lib/connector/drawAllConnectors";
import { retractLine } from "@/lib/connector/retractLine";
import { getNodeById } from "@/lib/nodes/nodeConfig";
import {
  CONNECTOR_ANIMATION_MS,
  CONNECTOR_RETRACT_MS,
} from "@/lib/spatial/constants";
import {
  computeCardPosition,
  computeConnectorEndpoint,
  getNodeCenter,
  updateConnectorFromCard,
} from "@/lib/spatial/positioning";
import { createPhysicsState } from "@/lib/spatial/physics";
import type { CardEntry, ConnectorLine, NodeId } from "@/types/spatial";

export function useCanvasCards(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
) {
  const [cards, setCards] = useState<Partial<Record<NodeId, CardEntry>>>({});
  const cardsRef = useRef<Partial<Record<NodeId, CardEntry>>>({});
  const cancelAnimationRef = useRef<(() => void) | null>(null);
  const [burstNodeId, setBurstNodeId] = useState<NodeId | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const commitCards = useCallback(
    (next: Partial<Record<NodeId, CardEntry>>) => {
      cardsRef.current = next;
      setCards(next);
    },
    [],
  );

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [canvasRef]);

  const redrawAllConnectors = useCallback(
    (excludeNodeId?: NodeId) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        return;
      }
      clearCanvas();
      drawAllConnectors(ctx, cardsRef.current, excludeNodeId);
    },
    [canvasRef, clearCanvas],
  );

  const drawSiblings = useCallback(
    (excludeNodeId?: NodeId) => {
      redrawAllConnectors(excludeNodeId);
    },
    [redrawAllConnectors],
  );

  const updateCard = useCallback(
    (nodeId: NodeId, patch: Partial<CardEntry>, commitState = true) => {
      const existing = cardsRef.current[nodeId];
      if (!existing) {
        return;
      }
      const next = {
        ...cardsRef.current,
        [nodeId]: { ...existing, ...patch },
      };
      cardsRef.current = next;
      if (commitState) {
        setCards(next);
      }
    },
    [],
  );

  const openCard = useCallback(
    (nodeId: NodeId, nodeElement: HTMLElement) => {
      const node = getNodeById(nodeId);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");

      if (!node || !canvas || !ctx) {
        return;
      }

      cancelAnimationRef.current?.();
      cancelAnimationRef.current = null;

      setBurstNodeId(nodeId);
      setBurstKey((current) => current + 1);
      window.setTimeout(() => setBurstNodeId(null), 1500);

      const nodeRect = nodeElement.getBoundingClientRect();
      const nodeCenter = getNodeCenter(nodeRect);
      const cardPosition = computeCardPosition(
        nodeRect,
        node.quadrant,
        window.innerWidth,
        window.innerHeight,
      );
      const connectorEnd = computeConnectorEndpoint(node.quadrant, {
        x: cardPosition.x,
        y: cardPosition.y,
      });
      const connector: ConnectorLine = {
        x1: nodeCenter.x,
        y1: nodeCenter.y,
        x2: connectorEnd.x,
        y2: connectorEnd.y,
      };

      const entry: CardEntry = {
        nodeId,
        nodeOrigin: nodeCenter,
        position: createPhysicsState(cardPosition.x, cardPosition.y),
        connector,
        connFade: 1,
        revealed: false,
        dragging: false,
        hidden: false,
        closing: false,
        cardHeight: 320,
      };

      commitCards({ ...cardsRef.current, [nodeId]: entry });

      cancelAnimationRef.current = animateLine({
        ctx,
        x1: connector.x1,
        y1: connector.y1,
        x2: connector.x2,
        y2: connector.y2,
        duration: CONNECTOR_ANIMATION_MS,
        beforeDraw: () => drawSiblings(nodeId),
        onComplete: () => {
          const existing = cardsRef.current[nodeId];
          if (existing) {
            commitCards({
              ...cardsRef.current,
              [nodeId]: {
                ...existing,
                connector,
                connFade: 1,
                revealed: true,
              },
            });
          }
          redrawAllConnectors();
          cancelAnimationRef.current = null;
        },
      });
    },
    [canvasRef, commitCards, drawSiblings, redrawAllConnectors],
  );

  const closeCard = useCallback(
    (nodeId: NodeId) => {
      const entry = cardsRef.current[nodeId];
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");

      if (!entry || entry.closing || !canvas || !ctx) {
        return;
      }

      cancelAnimationRef.current?.();
      cancelAnimationRef.current = null;

      const connector = entry.connector ? { ...entry.connector } : null;

      const closingCards = {
        ...cardsRef.current,
        [nodeId]: {
          ...entry,
          closing: true,
          revealed: false,
          connector: null,
        },
      };
      commitCards(closingCards);

      if (!connector) {
        const next = { ...cardsRef.current };
        delete next[nodeId];
        commitCards(next);
        redrawAllConnectors();
        return;
      }

      cancelAnimationRef.current = retractLine({
        ctx,
        x1: connector.x1,
        y1: connector.y1,
        x2: connector.x2,
        y2: connector.y2,
        duration: CONNECTOR_RETRACT_MS,
        beforeDraw: () => drawSiblings(nodeId),
        onComplete: () => {
          const next = { ...cardsRef.current };
          delete next[nodeId];
          commitCards(next);
          redrawAllConnectors();
          cancelAnimationRef.current = null;
        },
      });
    },
    [canvasRef, commitCards, drawSiblings, redrawAllConnectors],
  );

  const toggleCard = useCallback(
    (nodeId: NodeId, nodeElement: HTMLElement) => {
      if (cardsRef.current[nodeId]) {
        closeCard(nodeId);
        return;
      }
      openCard(nodeId, nodeElement);
    },
    [closeCard, openCard],
  );

  const closeAllCards = useCallback(() => {
    const ids = Object.keys(cardsRef.current) as NodeId[];
    ids.forEach((nodeId) => closeCard(nodeId));
  }, [closeCard]);

  const hideCard = useCallback(
    (nodeId: NodeId) => {
      updateCard(nodeId, { hidden: true, connector: null });
      redrawAllConnectors();
    },
    [redrawAllConnectors, updateCard],
  );

  const restoreCard = useCallback(
    (nodeId: NodeId) => {
      const entry = cardsRef.current[nodeId];
      if (!entry) {
        return;
      }

      const connector = updateConnectorFromCard(
        entry.nodeOrigin,
        entry.position.px,
        entry.position.py,
      );

      updateCard(nodeId, { hidden: false, connector, connFade: 1 });
      redrawAllConnectors();
    },
    [redrawAllConnectors, updateCard],
  );

  const getCardEntry = useCallback(
    (nodeId: NodeId) => cardsRef.current[nodeId] ?? null,
    [],
  );

  const syncCardConnector = useCallback(
    (nodeId: NodeId, commitState = false) => {
      const entry = cardsRef.current[nodeId];
      if (!entry || entry.hidden || entry.closing) {
        return;
      }

      const connector = updateConnectorFromCard(
        entry.nodeOrigin,
        entry.position.px,
        entry.position.py,
      );

      cardsRef.current = {
        ...cardsRef.current,
        [nodeId]: { ...entry, connector },
      };

      redrawAllConnectors();

      if (commitState) {
        setCards({ ...cardsRef.current });
      }
    },
    [redrawAllConnectors],
  );

  const activeNodeIds = (Object.keys(cards) as NodeId[]).filter(
    (nodeId) => !cards[nodeId]?.hidden,
  );

  return {
    cards,
    cardsRef,
    activeNodeIds,
    burstNodeId,
    burstKey,
    toggleCard,
    openCard,
    closeCard,
    closeAllCards,
    hideCard,
    restoreCard,
    getCardEntry,
    syncCardConnector,
    updateCard,
    redrawAllConnectors,
    clearCanvas,
  };
}
