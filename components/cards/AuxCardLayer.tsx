import type { AuxCardEntry, PanelSection } from "@/types/spatial";
import { AuxCard } from "@/components/cards/AuxCard";

type AuxCardLayerProps = {
  cards: Record<string, AuxCardEntry>;
  sections: PanelSection[];
  onClose: (sectionId: string) => void;
  onDragStart: (
    entry: AuxCardEntry,
    element: HTMLElement,
    clientX: number,
    clientY: number,
  ) => void;
};

export function AuxCardLayer({ cards, sections, onClose, onDragStart }: AuxCardLayerProps) {
  const entries = Object.values(cards);
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {entries.map((entry) => {
        const section = sections.find((item) => item.id === entry.sectionId);
        if (!section) {
          return null;
        }

        return (
          <AuxCard
            key={entry.sectionId}
            entry={entry}
            section={section}
            onClose={() => onClose(entry.sectionId)}
            onDragStart={onDragStart}
          />
        );
      })}
    </div>
  );
}
