"use client";

import { useEffect, useRef, useState } from "react";
import type { AuxCardEntry, PanelSection } from "@/types/spatial";

type AuxCardProps = {
  entry: AuxCardEntry;
  section: PanelSection;
  onClose: () => void;
  onDragStart: (
    entry: AuxCardEntry,
    element: HTMLElement,
    clientX: number,
    clientY: number,
  ) => void;
};

export function AuxCard({ entry, section, onClose, onDragStart }: AuxCardProps) {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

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

  if (!section) {
    return null;
  }

  const isOlive = section.palette === "olive";
  const bg = isOlive ? "rgba(92,102,69,0.05)" : "rgba(196,137,10,0.05)";
  const lineC = isOlive ? "rgba(92,102,69,0.09)" : "rgba(196,137,10,0.08)";
  const bdr = isOlive ? "rgba(92,102,69,0.22)" : "rgba(196,137,10,0.22)";
  const imageH = Math.round(entry.cardH * 0.52);

  return (
    <article
      ref={cardRef}
      className={`pointer-events-auto absolute z-20 border border-[var(--warm-border)] bg-[var(--bg)] shadow-[0_2px_8px_rgba(26,24,20,0.06),0_12px_32px_rgba(26,24,20,0.08)] ${
        open ? "scale-100 opacity-100" : "scale-[0.96] opacity-0"
      }`}
      style={{
        width: entry.cardW,
        transition: open
          ? "opacity 0.32s cubic-bezier(0.16,1,0.3,1), transform 0.32s cubic-bezier(0.16,1,0.3,1)"
          : "none",
      }}
    >
      <header
        className="relative cursor-grab border-b border-[var(--warm-border)] px-[14px] pb-3 pt-[14px] active:cursor-grabbing"
        onMouseDown={(event) => {
          if ((event.target as HTMLElement).closest(".aux-close")) {
            return;
          }
          if (cardRef.current) {
            onDragStart(entry, cardRef.current, event.clientX, event.clientY);
          }
          event.preventDefault();
        }}
        onTouchStart={(event) => {
          if ((event.target as HTMLElement).closest(".aux-close")) {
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
          className="aux-close font-mono absolute right-3 top-3 text-[0.65rem] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
          aria-label="Close artifact card"
        >
          ✕
        </button>
        <span className="font-mono mb-1 block text-[0.48rem] uppercase tracking-[0.14em] text-[var(--olive)]">
          {section.aTag}
        </span>
        <h3 className="pr-6 text-[0.95rem] font-normal leading-tight text-[var(--ink)]">
          {section.aTitle}
        </h3>
      </header>
      <div
        className="mx-[14px] mt-[14px] flex items-center justify-center border border-dashed"
        style={{
          minHeight: imageH,
          borderColor: bdr,
          background: bg,
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 12px, ${lineC} 12px, ${lineC} 13px)`,
        }}
      >
        <span className="font-mono px-4 text-center text-[0.48rem] uppercase leading-[2.2] tracking-[0.1em] text-[var(--ink-muted)]">
          [ {section.aLabel} ]
        </span>
      </div>
      <p className="border-t border-[var(--warm-border)] px-[14px] py-3 text-[0.73rem] italic leading-[1.62] text-[var(--ink-mid)]">
        {section.aSub}
      </p>
    </article>
  );
}
