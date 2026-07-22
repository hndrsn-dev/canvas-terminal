import { drawDashedLine } from "@/lib/connector/drawDashedLine";
import { CONNECTOR_STROKE_OPACITY } from "@/lib/spatial/constants";
import type { CardEntry, ConnectorLine, NodeId } from "@/types/spatial";

export function drawConnector(
  ctx: CanvasRenderingContext2D,
  connector: ConnectorLine,
  connFade: number,
): void {
  if (connFade <= 0.01) {
    return;
  }
  drawDashedLine(
    ctx,
    connector.x1,
    connector.y1,
    connector.x2,
    connector.y2,
    connFade * CONNECTOR_STROKE_OPACITY,
  );
}

export function drawAllConnectors(
  ctx: CanvasRenderingContext2D,
  cards: Partial<Record<NodeId, CardEntry>>,
  excludeNodeId?: NodeId,
): void {
  (Object.entries(cards) as [NodeId, CardEntry][]).forEach(([nodeId, entry]) => {
    if (nodeId === excludeNodeId || entry.hidden || entry.closing) {
      return;
    }
    if (entry.connector && entry.connFade > 0.01) {
      drawConnector(ctx, entry.connector, entry.connFade);
    }
  });
}
