import type { SectionImage } from "@/types/spatial";

function SectionImageBlock({ image }: { image: SectionImage }) {
  const isAmber = image.palette === "amber";
  const patternColor = isAmber ? "rgba(196,137,10,0.05)" : "rgba(92,102,69,0.05)";

  return (
    <div className="my-6">
      <div
        className={`flex min-h-[180px] items-center justify-center border border-dashed ${
          isAmber ? "border-[rgba(196,137,10,0.22)]" : "border-[rgba(92,102,69,0.22)]"
        }`}
        style={{
          background: isAmber ? "rgba(196,137,10,0.05)" : "rgba(92,102,69,0.05)",
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 12px, ${patternColor} 12px, ${patternColor} 13px)`,
        }}
      >
        <span className="font-mono px-4 text-center text-[0.48rem] uppercase leading-[2.2] tracking-[0.1em] text-[var(--ink-muted)]">
          {image.label}
        </span>
      </div>
      <p className="font-mono mt-2 text-[0.5rem] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
        {image.caption}
      </p>
    </div>
  );
}

export { SectionImageBlock };
