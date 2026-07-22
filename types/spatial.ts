export type NodeId = "travel" | "soundbites" | "skylight" | "about";

export type HorizontalQuadrant = "left" | "right";
export type VerticalQuadrant = "up" | "down";

export type Quadrant = {
  h: HorizontalQuadrant;
  v: VerticalQuadrant;
};

export type Point = {
  x: number;
  y: number;
};

export type CardPosition = {
  x: number;
  y: number;
};

export type ConnectorLine = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type SummaryCardMeta = {
  label: string;
  value: string;
};

export type SummaryCardStat = {
  num: string;
  desc: string;
};

export type SummaryCardData = {
  tag: string;
  title: string;
  meta: SummaryCardMeta[];
  lede: string;
  stats: SummaryCardStat[];
};

export type NodeConfig = {
  id: NodeId;
  label: string;
  positionClass: string;
  labelClass: string;
  quadrant: Quadrant;
  card: SummaryCardData;
  hasCaseStudy?: boolean;
};

export type CardPhysicsState = {
  px: number;
  py: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  prevTx: number;
  prevTy: number;
};

export type CardEntry = {
  nodeId: NodeId;
  nodeOrigin: Point;
  position: CardPhysicsState;
  connector: ConnectorLine | null;
  connFade: number;
  revealed: boolean;
  dragging: boolean;
  hidden: boolean;
  closing: boolean;
  cardHeight: number;
};

export type PanelStat = {
  num: string;
  label: string;
};

export type SectionImage = {
  label: string;
  caption: string;
  palette: "olive" | "amber";
};

export type SectionQuote = {
  text: string;
  attr: string;
};

export type PanelSection = {
  id: string;
  heading: string;
  body: string;
  inlineImage?: SectionImage;
  splitImage?: SectionImage;
  stats?: PanelStat[];
  quote?: SectionQuote;
  aTag: string;
  aTitle: string;
  aLabel: string;
  aSub: string;
  palette: "olive" | "amber";
  aW: number;
  aH: number;
};

export type PanelData = {
  tag: string;
  title: string;
  stats: PanelStat[];
  lede: string;
  sections: PanelSection[];
  closing: string;
};

export type PanelRect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type AuxCardEntry = {
  sectionId: string;
  nodeOrigin: Point;
  position: CardPhysicsState;
  connector: ConnectorLine | null;
  connFade: number;
  dragging: boolean;
  cardW: number;
  cardH: number;
  retracting: boolean;
};

export type GhostConnector = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
};
