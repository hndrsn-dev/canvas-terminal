import {
  CARD_GAP_X,
  CARD_INSET_V,
  CARD_WIDTH,
  CONNECTOR_ANCHOR_Y,
} from "@/lib/spatial/constants";
import type { CardPosition, Point, Quadrant } from "@/types/spatial";

export function getNodeCenter(nodeRect: DOMRect): Point {
  return {
    x: nodeRect.left + nodeRect.width / 2,
    y: nodeRect.top + nodeRect.height / 2,
  };
}

export function computeCardPosition(
  nodeRect: DOMRect,
  quadrant: Quadrant,
  viewportWidth: number,
  viewportHeight: number,
): CardPosition {
  let x: number;
  let y: number;

  if (quadrant.h === "right") {
    x = Math.min(nodeRect.right + CARD_GAP_X, viewportWidth - CARD_WIDTH - 16);
  } else {
    x = Math.max(nodeRect.left - CARD_GAP_X - CARD_WIDTH, 16);
  }

  if (quadrant.v === "down") {
    y = Math.max(nodeRect.top - 20, CARD_INSET_V);
  } else {
    y = Math.min(nodeRect.bottom - 220, viewportHeight - CARD_INSET_V - 20);
  }

  y = Math.max(16, Math.min(y, viewportHeight - 320));

  return { x, y };
}

export function computeConnectorEndpoint(
  quadrant: Quadrant,
  cardPosition: CardPosition,
): Point {
  return {
    x: quadrant.h === "right" ? cardPosition.x : cardPosition.x + CARD_WIDTH,
    y: cardPosition.y + CONNECTOR_ANCHOR_Y,
  };
}

export function updateConnectorFromCard(
  nodeOrigin: Point,
  px: number,
  py: number,
): { x1: number; y1: number; x2: number; y2: number } {
  return {
    x1: nodeOrigin.x,
    y1: nodeOrigin.y,
    x2: px + (px > nodeOrigin.x ? 0 : CARD_WIDTH),
    y2: py + CONNECTOR_ANCHOR_Y,
  };
}
