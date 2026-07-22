import {
  AUX_DEFAULT_H,
  AUX_DEFAULT_W,
  AUX_GAP,
  AUX_PANEL_OVERLAP,
  AUX_X_OFFSETS,
} from "@/lib/spatial/constants";

export function pickAuxTop(
  preferredY: number,
  cardH: number,
  occupied: { top: number; bot: number }[],
): number {
  if (typeof window === "undefined") {
    return preferredY;
  }

  let top = Math.max(20, Math.min(window.innerHeight - cardH - 20, preferredY));
  let tries = 0;

  while (tries++ < 20) {
    const overlap = occupied.find(
      (slot) => top < slot.bot + AUX_GAP && top + cardH > slot.top - AUX_GAP,
    );
    if (!overlap) {
      break;
    }
    top = overlap.bot + AUX_GAP;
    if (top + cardH > window.innerHeight - 20) {
      top = 20;
    }
  }

  return Math.max(20, Math.min(window.innerHeight - cardH - 20, top));
}

export function pickAuxLeft(
  panelW: number,
  cardW: number,
  openCount: number,
): number {
  if (typeof window === "undefined") {
    return panelW;
  }

  const offset = AUX_X_OFFSETS[openCount % AUX_X_OFFSETS.length];
  const base = panelW - AUX_PANEL_OVERLAP + offset;
  return Math.max(
    panelW - AUX_PANEL_OVERLAP - 40,
    Math.min(window.innerWidth - cardW - 8, base),
  );
}

export function getOccupiedAuxSlots(
  cards: Record<string, { position: { py: number }; cardH: number }>,
): { top: number; bot: number }[] {
  return Object.values(cards).map((entry) => ({
    top: entry.position.py,
    bot: entry.position.py + (entry.cardH || AUX_DEFAULT_H),
  }));
}

export function getDefaultAuxSize(section?: { aW?: number; aH?: number }) {
  return {
    w: section?.aW ?? AUX_DEFAULT_W,
    h: section?.aH ?? AUX_DEFAULT_H,
  };
}
