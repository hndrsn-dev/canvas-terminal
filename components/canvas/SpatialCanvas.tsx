"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AuxCardLayer } from "@/components/cards/AuxCardLayer";
import { CardLayer } from "@/components/cards/CardLayer";
import { AmbientCanvas } from "@/components/canvas/AmbientCanvas";
import { AuxConnectorCanvas } from "@/components/canvas/AuxConnectorCanvas";
import { ConnectorCanvas } from "@/components/canvas/ConnectorCanvas";
import { Hero } from "@/components/hero/Hero";
import { NodeLayer } from "@/components/nodes/NodeLayer";
import { CaseStudyPanel } from "@/components/panel/CaseStudyPanel";
import { useAuxCards } from "@/hooks/useAuxCards";
import { useCanvasCards } from "@/hooks/useCanvasCards";
import { type DragHandle, useCardPhysics } from "@/hooks/useCardPhysics";
import { usePanelState } from "@/hooks/usePanelState";
import { getPanelData } from "@/lib/panel/panelDataRegistry";
import type { AuxCardEntry, CardEntry, NodeId } from "@/types/spatial";

export function SpatialCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelHeaderRef = useRef<HTMLDivElement>(null);
  const [heroVisible, setHeroVisible] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);

  const {
    cards,
    cardsRef,
    activeNodeIds,
    burstNodeId,
    burstKey,
    toggleCard,
    closeCard,
    closeAllCards,
    hideCard,
    restoreCard,
    getCardEntry,
    syncCardConnector,
    updateCard,
    redrawAllConnectors,
  } = useCanvasCards(canvasRef);

  const closeOtherCards = useCallback(
    (exceptNodeId: NodeId) => {
      (Object.keys(cardsRef.current) as NodeId[]).forEach((nodeId) => {
        if (nodeId !== exceptNodeId) {
          closeCard(nodeId);
        }
      });
    },
    [cardsRef, closeCard],
  );

  const {
    panelOpen,
    panelVisible,
    panelWidth,
    panelStyle,
    contentVisible,
    activeNodeId,
    openPanel,
    closePanel,
    closePanelThen,
    handleResize: handlePanelResize,
  } = usePanelState({
    getCardEntry,
    hideCard,
    restoreCard,
    closeOtherCards,
  });

  const panelData = activeNodeId ? getPanelData(activeNodeId) : null;

  const getPanelHeaderBottom = useCallback(
    () => panelHeaderRef.current?.getBoundingClientRect().bottom ?? 0,
    [],
  );

  const {
    auxCards,
    setCanvasRef,
    toggleAuxCard,
    closeAuxCard,
    closeAllAuxCards,
    syncAuxConnector,
    updateAuxNodeOrigin,
    drawAllAuxConnectors,
    handleResize: handleAuxResize,
  } = useAuxCards({
    panelOpen,
    panelWidth,
    panelData,
    getPanelHeaderBottom,
  });

  const { startDrag } = useCardPhysics();
  const summaryDragRef = useRef<DragHandle | null>(null);
  const auxDragRef = useRef<DragHandle | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setHeroVisible(true), 200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      if (panelOpen) {
        closeAllAuxCards();
        closePanel();
        return;
      }

      if (Object.keys(cards).length > 0) {
        closeAllCards();
        return;
      }

      if (Object.keys(auxCards).length > 0) {
        closeAllAuxCards();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    auxCards,
    cards,
    closeAllAuxCards,
    closeAllCards,
    closePanel,
    panelOpen,
  ]);

  useEffect(() => {
    const handleResize = () => {
      redrawAllConnectors();
      handlePanelResize();
      handleAuxResize();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [handleAuxResize, handlePanelResize, redrawAllConnectors]);

  useEffect(() => {
    if (!panelVisible || !panelHeaderRef.current) {
      return;
    }

    const measure = () => {
      if (panelHeaderRef.current) {
        setHeaderHeight(panelHeaderRef.current.offsetHeight);
      }
    };

    measure();
    const timer = window.setTimeout(measure, 450);
    return () => window.clearTimeout(timer);
  }, [contentVisible, panelVisible]);

  const handleNodeClick = useCallback(
    (nodeId: NodeId, element: HTMLElement) => {
      if (panelOpen) {
        closeAllAuxCards();
        closePanelThen(() => toggleCard(nodeId, element));
        return;
      }
      toggleCard(nodeId, element);
    },
    [closeAllAuxCards, closePanelThen, panelOpen, toggleCard],
  );

  const handleSummaryDragStart = useCallback(
    (entry: CardEntry, element: HTMLElement, clientX: number, clientY: number) => {
      const dragHandle: DragHandle = {
        position: entry.position,
        dragging: false,
        offX: 0,
        offY: 0,
        cardW: 380,
        cardH: entry.cardHeight,
        element,
        onTick: () => syncCardConnector(entry.nodeId, false),
        onDragEnd: () => {
          syncCardConnector(entry.nodeId, true);
          updateCard(entry.nodeId, { dragging: false, position: entry.position });
        },
      };

      summaryDragRef.current = dragHandle;
      startDrag(dragHandle, clientX, clientY);
      updateCard(entry.nodeId, { dragging: true }, false);
    },
    [startDrag, syncCardConnector, updateCard],
  );

  const handleAuxDragStart = useCallback(
    (
      entry: AuxCardEntry,
      element: HTMLElement,
      clientX: number,
      clientY: number,
    ) => {
      const dragHandle: DragHandle = {
        position: entry.position,
        dragging: false,
        offX: 0,
        offY: 0,
        cardW: entry.cardW,
        cardH: entry.cardH,
        element,
        onTick: () => syncAuxConnector(entry.sectionId, false),
        onDragEnd: () => syncAuxConnector(entry.sectionId, true),
      };

      auxDragRef.current = dragHandle;
      startDrag(dragHandle, clientX, clientY);
    },
    [startDrag, syncAuxConnector],
  );

  const handlePanelScroll = useCallback(() => {
    Object.keys(auxCards).forEach((sectionId) => {
      const nodeElement = document.querySelector<HTMLElement>(
        `[data-inline-id="${sectionId}"]`,
      );
      updateAuxNodeOrigin(sectionId, nodeElement);
    });
    drawAllAuxConnectors();
  }, [auxCards, drawAllAuxConnectors, updateAuxNodeOrigin]);

  const handleInlineNodeClick = useCallback(
    (sectionId: string, element: HTMLElement) => {
      toggleAuxCard(sectionId, element);
    },
    [toggleAuxCard],
  );

  const handleClosePanel = useCallback(() => {
    closeAllAuxCards();
    closePanel();
  }, [closeAllAuxCards, closePanel]);

  const hasOpenCards = Object.keys(cards).length > 0;

  return (
    <div
      className={`fixed inset-0 overflow-hidden bg-[var(--bg)] text-[var(--ink)] select-none ${
        panelOpen ? "panel-open" : ""
      }`}
    >
      <AmbientCanvas dimmed={panelOpen} />

      <div className="hero-layer pointer-events-none absolute inset-0 z-[1] flex items-center justify-center transition-opacity duration-500">
        <Hero visible={heroVisible} />
      </div>

      <NodeLayer
        activeNodeIds={activeNodeIds}
        burstNodeId={burstNodeId}
        burstKey={burstKey}
        onNodeClick={handleNodeClick}
      />

      <ConnectorCanvas canvasRef={canvasRef} />

      <CardLayer
        cards={cards}
        onClose={closeCard}
        onOpenPanel={openPanel}
        onDragStart={handleSummaryDragStart}
      />

      {panelData ? (
        <CaseStudyPanel
          data={panelData}
          visible={panelVisible}
          panelOpen={panelOpen}
          contentVisible={contentVisible}
          panelStyle={panelStyle}
          headerHeight={headerHeight}
          activeAuxIds={Object.keys(auxCards)}
          onClose={handleClosePanel}
          onInlineNodeClick={handleInlineNodeClick}
          onScroll={handlePanelScroll}
          headerRef={panelHeaderRef}
        />
      ) : null}

      <AuxConnectorCanvas setCanvasRef={setCanvasRef} />
      <AuxCardLayer
        cards={auxCards}
        sections={panelData?.sections ?? []}
        onClose={closeAuxCard}
        onDragStart={handleAuxDragStart}
      />

      <p
        className={`font-mono pointer-events-none fixed bottom-7 left-7 z-[2] text-[0.58rem] tracking-[0.1em] text-[var(--ink-muted)] transition-opacity duration-700 ${
          heroVisible ? "opacity-50" : "opacity-0"
        }`}
        style={{ transitionDelay: "1.2s" }}
      >
        hndrsn.design — 2026
      </p>
      <p
        className={`font-mono pointer-events-none fixed bottom-7 right-7 z-[2] text-[0.58rem] tracking-[0.1em] text-[var(--ink-muted)] transition-opacity duration-700 ${
          heroVisible && !hasOpenCards ? "opacity-40" : "opacity-0"
        }`}
        style={{ transitionDelay: "1.8s" }}
      >
        select a node to begin ?
      </p>
    </div>
  );
}
