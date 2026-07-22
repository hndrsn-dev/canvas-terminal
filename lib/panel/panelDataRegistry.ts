import { SKYLIGHT_PANEL_DATA } from "@/lib/panel/skylightPanelData";
import { SOUNDBITES_PANEL_DATA } from "@/lib/panel/soundbitesPanelData";
import { TRAVEL_MODE_PANEL_DATA } from "@/lib/panel/travelModePanelData";
import type { NodeId, PanelData } from "@/types/spatial";

export const PANEL_DATA: Partial<Record<NodeId, PanelData>> = {
  travel: TRAVEL_MODE_PANEL_DATA,
  soundbites: SOUNDBITES_PANEL_DATA,
  skylight: SKYLIGHT_PANEL_DATA,
};

export function getPanelData(nodeId: NodeId): PanelData | null {
  return PANEL_DATA[nodeId] ?? null;
}
