import type { NodeConfig } from "@/types/spatial";

export const NODES: NodeConfig[] = [
  {
    id: "travel",
    label: "Travel Mode",
    positionClass: "top-[18%] left-[8%]",
    labelClass: "top-[calc(100%+12px)] left-0",
    quadrant: { h: "right", v: "down" },
    hasCaseStudy: true,
    card: {
      tag: "01 — Professional · Shipped",
      title: "United Airlines\nTravel Mode",
      meta: [
        { label: "Timeline", value: "Mar – Sep 2025" },
        { label: "Platform", value: "iOS" },
        { label: "Status", value: "Shipped" },
      ],
      lede: "Travel day is the highest-stakes moment in a traveler's relationship with an airline — redesigned from the information architecture up.",
      stats: [
        { num: "96%", desc: "Preference" },
        { num: "80", desc: "NPS" },
        { num: "4.97", desc: "Confidence" },
      ],
    },
  },
  {
    id: "soundbites",
    label: "SoundBites",
    positionClass: "bottom-[18%] right-[8%]",
    labelClass: "bottom-[calc(100%+12px)] right-0 text-right",
    quadrant: { h: "left", v: "up" },
    hasCaseStudy: true,
    card: {
      tag: "02 — Personal · Mac App",
      title: "SoundBites",
      meta: [
        { label: "Stack", value: "Electron · Fuse.js" },
        { label: "Sounds", value: "764 effects" },
        { label: "Status", value: "Phases 1–3" },
      ],
      lede: "A keyboard-first soundboard launcher built to teach AI-assisted design workflows — menu bar only, search-first, zero dock icons.",
      stats: [
        { num: "764", desc: "Sounds" },
        { num: "3", desc: "Phases done" },
        { num: "0", desc: "Dock icons" },
      ],
    },
  },
  {
    id: "skylight",
    label: "Skylight DS",
    positionClass: "bottom-[18%] left-[8%]",
    labelClass: "bottom-[calc(100%+12px)] left-0",
    quadrant: { h: "right", v: "up" },
    hasCaseStudy: true,
    card: {
      tag: "03 — Systems Thinking",
      title: "Skylight\nDesign System",
      meta: [
        { label: "Type", value: "Design System" },
        { label: "Focus", value: "Architecture" },
        { label: "Scope", value: "Systems" },
      ],
      lede: "A custom design system for PennyMac — component architecture that held up across loan conditions and pricing workflows alike.",
      stats: [
        { num: "1", desc: "Source of truth" },
        { num: "∞", desc: "Scale" },
        { num: "0", desc: "Happy-path-only" },
      ],
    },
  },
  {
    id: "about",
    label: "About",
    positionClass: "top-[18%] right-[8%]",
    labelClass: "top-[calc(100%+12px)] right-0 text-right",
    quadrant: { h: "left", v: "down" },
    card: {
      tag: "— Designer · Builder",
      title: "Eron\nHenderson",
      meta: [
        { label: "Base", value: "Los Angeles" },
        { label: "Tools", value: "Figma · Cursor" },
        { label: "Stack", value: "Next.js · Framer" },
      ],
      lede: "I design technology that respects the people using it. Intentional, considered, and worth having.",
      stats: [
        { num: "3", desc: "Projects" },
        { num: "1", desc: "Philosophy" },
        { num: "∞", desc: "States" },
      ],
    },
  },
];

export function getNodeById(id: string) {
  return NODES.find((node) => node.id === id);
}
