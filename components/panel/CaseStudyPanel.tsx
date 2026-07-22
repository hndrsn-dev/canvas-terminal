"use client";

import { useRef } from "react";
import type { PanelData } from "@/types/spatial";
import { InlineNode } from "@/components/panel/InlineNode";
import { SectionImageBlock } from "@/components/panel/SectionImageBlock";

type CaseStudyPanelProps = {
  data: PanelData;
  visible: boolean;
  panelOpen: boolean;
  contentVisible: boolean;
  panelStyle?: React.CSSProperties;
  headerHeight: number;
  activeAuxIds: string[];
  onClose: () => void;
  onInlineNodeClick: (sectionId: string, element: HTMLElement) => void;
  onScroll: () => void;
  headerRef: React.RefObject<HTMLDivElement | null>;
};

export function CaseStudyPanel({
  data,
  visible,
  panelOpen,
  contentVisible,
  panelStyle,
  headerHeight,
  activeAuxIds,
  onClose,
  onInlineNodeClick,
  onScroll,
  headerRef,
}: CaseStudyPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!visible) {
    return null;
  }

  return (
    <aside
      className={`fixed z-10 overflow-hidden border-r border-[var(--warm-border)] bg-[var(--bg)] shadow-[4px_0_40px_rgba(26,24,20,0.08)] ${
        panelOpen ? "opacity-100" : "opacity-0"
      }`}
      style={panelStyle}
    >
      <div
        ref={headerRef}
        id="panel-header-el"
        className="relative z-[2] border-b border-[var(--warm-border)] px-12 pb-[22px] pt-7"
      >
        <button
          type="button"
          className="font-mono absolute right-10 top-7 text-[0.7rem] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          onClick={onClose}
          aria-label="Close panel"
        >
          ✕
        </button>
        <span className="font-mono mb-2 block text-[0.55rem] uppercase tracking-[0.16em] text-[var(--olive)]">
          {data.tag}
        </span>
        <h2 className="pr-8 text-[clamp(1.4rem,2.2vw,2rem)] font-normal leading-tight text-[var(--ink)]">
          {data.title}
        </h2>
        <div className="mt-5 flex gap-6">
          {data.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <span className="text-[1.4rem] font-bold leading-none text-[var(--olive)]">
                {stat.num}
              </span>
              <span className="font-mono text-[0.5rem] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        id="panel-scroll"
        className="panel-scroll absolute inset-x-0 bottom-0 overflow-y-auto"
        style={{ top: headerHeight }}
        onScroll={onScroll}
      >
        <div
          className={`max-w-[90%] px-12 pb-[100px] pt-12 transition-opacity duration-300 ${
            contentVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <p className="mb-10 text-[1rem] italic leading-[1.75] text-[var(--ink-mid)]">
            {data.lede}
          </p>

          {data.sections.map((section) => (
            <section key={section.id} className="relative mb-12">
              <InlineNode
                section={section}
                active={activeAuxIds.includes(section.id)}
                onClick={onInlineNodeClick}
              />
              <h3 className="mb-4 text-[1.15rem] font-normal text-[var(--ink)]">
                {section.heading}
              </h3>

              {section.splitImage ? (
                <div className="grid grid-cols-2 gap-8">
                  <p className="text-[0.92rem] leading-[1.8] text-[var(--ink-mid)]">
                    {section.body}
                  </p>
                  <SectionImageBlock image={section.splitImage} />
                </div>
              ) : (
                <p className="text-[0.92rem] leading-[1.8] text-[var(--ink-mid)]">
                  {section.body}
                </p>
              )}

              {section.inlineImage ? <SectionImageBlock image={section.inlineImage} /> : null}

              {section.stats ? (
                <div className="mt-6 flex gap-6">
                  {section.stats.map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-1">
                      <span className="text-[1.2rem] font-bold text-[var(--olive)]">
                        {stat.num}
                      </span>
                      <span className="font-mono text-[0.5rem] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              {section.quote ? (
                <blockquote className="my-8 border-l-2 border-[var(--olive)] pl-5">
                  <p className="text-[0.95rem] italic leading-[1.75] text-[var(--ink-mid)]">
                    &ldquo;{section.quote.text}&rdquo;
                  </p>
                  <cite className="font-mono mt-3 block text-[0.52rem] uppercase tracking-[0.1em] text-[var(--ink-muted)] not-italic">
                    — {section.quote.attr}
                  </cite>
                </blockquote>
              ) : null}
            </section>
          ))}

          <p className="text-[0.95rem] italic leading-[1.75] text-[var(--ink-mid)]">
            {data.closing}
          </p>
        </div>
      </div>
    </aside>
  );
}
