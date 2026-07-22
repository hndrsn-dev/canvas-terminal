import type { NodeConfig, NodeId } from "@/types/spatial";

type PeripheralNodeProps = {
  node: NodeConfig;
  active?: boolean;
  burstKey?: number;
  onClick: (nodeId: NodeId, element: HTMLElement) => void;
};

export function PeripheralNode({
  node,
  active = false,
  burstKey = 0,
  onClick,
}: PeripheralNodeProps) {
  return (
    <button
      type="button"
      aria-label={node.label}
      data-node-id={node.id}
      onClick={(event) => onClick(node.id, event.currentTarget)}
      className={`group absolute z-[2] flex h-14 w-14 cursor-pointer items-center justify-center transition-transform duration-300 hover:scale-[1.12] ${node.positionClass} ${
        active ? "scale-[1.02]" : ""
      }`}
    >
      <span
        className={`node-breathe relative h-full w-full border-[1.5px] bg-[rgba(247,244,238,0.85)] backdrop-blur-[4px] transition-colors duration-250 ${
          active
            ? "border-[var(--olive)] bg-[rgba(92,102,69,0.08)]"
            : "border-[rgba(92,102,69,0.3)] group-hover:border-[var(--olive)] group-hover:bg-[rgba(92,102,69,0.06)]"
        }`}
      >
        <span className="node-pulse-idle pointer-events-none absolute -inset-1 rounded-none border border-[rgba(92,102,69,0.2)]" />
        {burstKey > 0 ? (
          <span key={`burst-${burstKey}`} className="contents">
            <span className="node-pulse-burst pointer-events-none absolute -inset-1 border border-[rgba(92,102,69,0.35)]" />
            <span
              className="node-pulse-burst pointer-events-none absolute -inset-1 border border-[rgba(92,102,69,0.25)]"
              style={{ animationDelay: "0.22s" }}
            />
          </span>
        ) : null}
        <span className="absolute inset-2 flex items-center justify-center border border-[rgba(92,102,69,0.15)]">
          <span
            className={`h-3 w-3 border-[1.5px] border-[var(--olive)] transition-all duration-300 ${
              active
                ? "rotate-45 opacity-100"
                : "opacity-70 group-hover:rotate-45 group-hover:opacity-100"
            }`}
            style={{
              transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          />
        </span>
      </span>
      <span
        className={`font-mono pointer-events-none absolute whitespace-nowrap text-[0.62rem] uppercase tracking-[0.14em] text-[var(--olive)] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 ${node.labelClass}`}
      >
        {node.label}
      </span>
    </button>
  );
}
