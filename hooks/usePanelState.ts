"use client";

import { useCallback, useRef, useState } from "react";
import {
  CARD_WIDTH,
  PANEL_COLLAPSE_MS,
  PANEL_EXPAND_MS,
  PANEL_WIDTH_RATIO,
} from "@/lib/spatial/constants";
import type { CardEntry, NodeId, PanelRect } from "@/types/spatial";

type UsePanelStateOptions = {
  getCardEntry: (nodeId: NodeId) => CardEntry | null;
  hideCard: (nodeId: NodeId) => void;
  restoreCard: (nodeId: NodeId) => void;
  closeOtherCards: (exceptNodeId: NodeId) => void;
};

export function usePanelState({
  getCardEntry,
  hideCard,
  restoreCard,
  closeOtherCards,
}: UsePanelStateOptions) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelVisible, setPanelVisible] = useState(false);
  const [panelRect, setPanelRect] = useState<PanelRect | null>(null);
  const [contentVisible, setContentVisible] = useState(false);
  const [panelWidth, setPanelWidth] = useState(0);
  const [activeNodeId, setActiveNodeId] = useState<NodeId | null>(null);
  const pendingAfterCloseRef = useRef<(() => void) | null>(null);
  const cardPosAtExpandRef = useRef<PanelRect | null>(null);
  const activeNodeIdRef = useRef<NodeId | null>(null);

  const openPanel = useCallback(
    (nodeId: NodeId) => {
      const cardEntry = getCardEntry(nodeId);
      if (panelOpen || !cardEntry || typeof window === "undefined") {
        return;
      }

      closeOtherCards(nodeId);

      const cardRect: PanelRect = {
        x: cardEntry.position.px,
        y: cardEntry.position.py,
        w: CARD_WIDTH,
        h: cardEntry.cardHeight,
      };

      cardPosAtExpandRef.current = cardRect;
      activeNodeIdRef.current = nodeId;
      const targetWidth = Math.round(window.innerWidth * PANEL_WIDTH_RATIO);
      setPanelWidth(targetWidth);
      setPanelRect(cardRect);
      setPanelVisible(true);
      setPanelOpen(true);
      setActiveNodeId(nodeId);
      setContentVisible(false);
      hideCard(nodeId);

      window.setTimeout(() => {
        setPanelRect({
          x: 0,
          y: 0,
          w: targetWidth,
          h: window.innerHeight,
        });
        window.setTimeout(() => setContentVisible(true), 430);
      }, 20);
    },
    [closeOtherCards, getCardEntry, hideCard, panelOpen],
  );

  const closePanel = useCallback(() => {
    if (!panelOpen || !cardPosAtExpandRef.current) {
      return;
    }

    const nodeId = activeNodeIdRef.current;
    setContentVisible(false);
    setPanelRect(cardPosAtExpandRef.current);

    window.setTimeout(() => {
      setPanelVisible(false);
      setPanelOpen(false);
      setActiveNodeId(null);
      activeNodeIdRef.current = null;
      if (nodeId) {
        restoreCard(nodeId);
      }
      const pending = pendingAfterCloseRef.current;
      pendingAfterCloseRef.current = null;
      if (pending) {
        window.setTimeout(pending, 60);
      }
    }, PANEL_COLLAPSE_MS);
  }, [panelOpen, restoreCard]);

  const closePanelThen = useCallback(
    (callback: () => void) => {
      pendingAfterCloseRef.current = callback;
      closePanel();
    },
    [closePanel],
  );

  const handleResize = useCallback(() => {
    if (!panelOpen || typeof window === "undefined") {
      return;
    }
    const width = Math.round(window.innerWidth * PANEL_WIDTH_RATIO);
    setPanelWidth(width);
    setPanelRect((current) =>
      current
        ? {
            ...current,
            w: width,
            h: window.innerHeight,
          }
        : current,
    );
  }, [panelOpen]);

  const panelStyle = panelRect
    ? {
        left: panelRect.x,
        top: panelRect.y,
        width: panelRect.w,
        height: panelRect.h,
        transition: panelOpen
          ? `left ${PANEL_EXPAND_MS}ms cubic-bezier(0.16,1,0.3,1), top ${PANEL_EXPAND_MS}ms cubic-bezier(0.16,1,0.3,1), width ${PANEL_EXPAND_MS}ms cubic-bezier(0.16,1,0.3,1), height ${PANEL_EXPAND_MS}ms cubic-bezier(0.16,1,0.3,1)`
          : `left ${PANEL_COLLAPSE_MS}ms cubic-bezier(0.4,0,0.2,1), top ${PANEL_COLLAPSE_MS}ms cubic-bezier(0.4,0,0.2,1), width ${PANEL_COLLAPSE_MS}ms cubic-bezier(0.4,0,0.2,1), height ${PANEL_COLLAPSE_MS}ms cubic-bezier(0.4,0,0.2,1)`,
      }
    : undefined;

  return {
    panelOpen,
    panelVisible,
    panelWidth,
    panelStyle,
    contentVisible,
    activeNodeId,
    openPanel,
    closePanel,
    closePanelThen,
    handleResize,
  };
}
