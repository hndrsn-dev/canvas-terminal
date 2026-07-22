"use client";

import { useEffect, useRef, useState } from "react";
import { getNodeById } from "@/lib/nodes/nodeConfig";
import { CARD_WIDTH } from "@/lib/spatial/constants";
import type { CardEntry } from "@/types/spatial";

type SummaryCardProps = {
  entry: CardEntry;
  onClose: () => void;
  onOpenPanel?: () => void;
  onDragStart: (
    entry: CardEntry,
    element: HTMLElement,
    clientX: number,
    clientY: number,
  ) => void;
};

export function SummaryCard({
  entry,
  onClose,
  onOpenPanel,
  onDragStart,
}: SummaryCardProps) {
  const node = getNodeById(entry.nodeId);
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const showOpen = open && !entry.closing;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const element = cardRef.current;
    if (!element) {
      return;
    }
    element.style.left = `${entry.position.px}px`;
    element.style.top = `${entry.position.py}px`;
  }, [entry.position.px, entry.position.py]);

  if (!node) {
    return null;
  }

  const { card, hasCaseStudy } = node;

  return (
    <article
      ref={cardRef}
      className={`pointer-events-auto absolute border border-[var(--warm-border)] bg-[var(--bg)] shadow-[0_2px_8px_rgba(26,24,20,0.06),0_12px_32px_rgba(26,24,20,0.08)] ${
        entry.hidden ? "pointer-events-none opacity-0" : ""
      } ${
        showOpen
          ? "scale-100 opacity-100 blur-0"
          : "scale-[0.82] opacity-0 blur-[6px]"
      }`}
      style={{
        width: CARD_WIDTH,
        transition: showOpen || entry.closing
          ? "opacity 0.38s cubic-bezier(0.16,1,0.3,1), transform 0.38s cubic-bezier(0.16,1,0.3,1), filter 0.38s cubic-bezier(0.16,1,0.3,1)"
          : "none",
      }}
    >
      <header
        className="relative cursor-grab border-b border-[var(--warm-border)] px-[22px] pb-[18px] pt-[22px] active:cursor-grabbing"
        onMouseDown={(event) => {
          if ((event.target as HTMLElement).closest(".card-close")) {
            return;
          }
          if (cardRef.current) {
            onDragStart(entry, cardRef.current, event.clientX, event.clientY);
          }
          event.preventDefault();
        }}
        onTouchStart={(event) => {
          if ((event.target as HTMLElement).closest(".card-close")) {
            return;
          }
          if (cardRef.current) {
            onDragStart(
              entry,
              cardRef.current,
              event.touches[0].clientX,
              event.touches[0].clientY,
            );
          }
          event.preventDefault();
        }}
      >
        <button
          type="button"
          className="card-close font-mono absolute right-[18px] top-[18px] text-[0.7rem] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
          aria-label="Close card"
        >
          ✕
        </button>
        <span className="font-mono mb-2 block text-[0.55rem] uppercase tracking-[0.16em] text-[var(--olive)]">
          {card.tag}
        </span>
        <h2 className="whitespace-pre-line pr-7 text-[1.45rem] font-normal leading-tight text-[var(--ink)]">
          {card.title}
        </h2>
      </header>
      <div className="px-[22px] pb-[22px] pt-[18px]">
        <div className="mb-4 flex flex-wrap gap-4">
          {card.meta.map((item) => (
            <div key={item.label} className="flex flex-col gap-0.5">
              <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {item.label}
              </span>
              <span className="text-[0.85rem] text-[var(--ink)]">{item.value}</span>
            </div>
          ))}
        </div>
        <p className="mb-4 text-[0.88rem] italic leading-relaxed text-[var(--ink-mid)]">
          {card.lede}
        </p>
        <div className="flex gap-2">
          {card.stats.map((stat) => (
            <div
              key={stat.desc}
              className="flex-1 border border-[var(--warm-border)] bg-[rgba(92,102,69,0.03)] px-2 py-3 text-center"
            >
              <span className="mb-1 block text-[1.3rem] font-bold leading-none text-[var(--olive)]">
                {stat.num}
              </span>
              <span className="font-mono text-[0.5rem] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                {stat.desc}
              </span>
            </div>
          ))}
        </div>
        {hasCaseStudy ? (
          <button
            type="button"
            className="font-mono mt-5 flex w-full items-center justify-between border border-[var(--warm-border)] bg-[rgba(92,102,69,0.04)] px-4 py-3 text-[0.62rem] uppercase tracking-[0.12em] text-[var(--olive)] transition-colors hover:bg-[rgba(92,102,69,0.08)]"
            onClick={onOpenPanel}
          >
            View case study <span>→</span>
          </button>
        ) : null}
      </div>
    </article>
  );
}
