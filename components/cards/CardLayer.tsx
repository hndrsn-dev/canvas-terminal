import type { CardEntry, NodeId } from "@/types/spatial";
import { getNodeById } from "@/lib/nodes/nodeConfig";
import { SummaryCard } from "@/components/cards/SummaryCard";

type CardLayerProps = {
  cards: Partial<Record<NodeId, CardEntry>>;
  onClose: (nodeId: NodeId) => void;
  onOpenPanel?: (nodeId: NodeId) => void;
  onDragStart: (
    entry: CardEntry,
    element: HTMLElement,
    clientX: number,
    clientY: number,
  ) => void;
};

export function CardLayer({ cards, onClose, onOpenPanel, onDragStart }: CardLayerProps) {
  const entries = Object.values(cards).filter(
    (entry): entry is CardEntry => Boolean(entry && (entry.revealed || entry.closing)),
  );

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      {entries.map((entry) => {
        const node = getNodeById(entry.nodeId);
        return (
          <SummaryCard
            key={entry.nodeId}
            entry={entry}
            onClose={() => onClose(entry.nodeId)}
            onOpenPanel={
              node?.hasCaseStudy ? () => onOpenPanel?.(entry.nodeId) : undefined
            }
            onDragStart={onDragStart}
          />
        );
      })}
    </div>
  );
}
