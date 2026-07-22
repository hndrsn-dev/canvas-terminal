import type { PanelSection } from "@/types/spatial";

type InlineNodeProps = {
  section: PanelSection;
  active?: boolean;
  burstKey?: number;
  onClick: (sectionId: string, element: HTMLElement) => void;
};

export function InlineNode({
  section,
  active = false,
  burstKey = 0,
  onClick,
}: InlineNodeProps) {
  return (
    <button
      type="button"
      data-inline-id={section.id}
      className={`group absolute -right-12 top-1 z-[2] flex h-[30px] w-[30px] cursor-pointer items-center justify-center ${
        active ? "scale-[1.02]" : ""
      }`}
      onClick={(event) => onClick(section.id, event.currentTarget)}
      aria-label={section.aTitle}
    >
      <span
        className={`node-breathe relative h-full w-full border border-[rgba(92,102,69,0.3)] bg-[rgba(247,244,238,0.9)] ${
          active ? "border-[var(--olive)] bg-[rgba(92,102,69,0.08)]" : ""
        }`}
      >
        <span className="node-pulse-idle pointer-events-none absolute -inset-1 border border-[rgba(92,102,69,0.2)]" />
        {burstKey > 0 ? (
          <span key={`burst-${burstKey}`} className="contents">
            <span className="node-pulse-burst pointer-events-none absolute -inset-1 border border-[rgba(92,102,69,0.35)]" />
            <span
              className="node-pulse-burst pointer-events-none absolute -inset-1 border border-[rgba(92,102,69,0.25)]"
              style={{ animationDelay: "0.22s" }}
            />
          </span>
        ) : null}
        <span className="absolute inset-[5px] flex items-center justify-center border border-[rgba(92,102,69,0.15)]">
          <span
            className={`h-[7px] w-[7px] border border-[var(--olive)] ${
              active ? "rotate-45 opacity-100" : "opacity-70 group-hover:rotate-45 group-hover:opacity-100"
            }`}
          />
        </span>
      </span>
      <span className="font-mono pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 whitespace-nowrap text-[0.5rem] uppercase tracking-[0.12em] text-[var(--olive)] opacity-0 transition-opacity group-hover:opacity-100">
        {section.aTitle}
      </span>
    </button>
  );
}
