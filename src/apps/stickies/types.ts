export interface StickyNote {
  id: string;
  content: string;
  color: StickyColor;
  position: { x: number; y: number };
  size: { width: number; height: number };
  createdAt: number;
  updatedAt: number;
}

export type StickyColor =
  | "yellow"
  | "green"
  | "blue"
  | "pink"
  | "purple"
  | "gray"
  | "orange";

export const STICKY_COLORS: StickyColor[] = [
  "yellow",
  "green",
  "blue",
  "pink",
  "purple",
  "gray",
  "orange",
];

export const STICKY_COLOR_HEX: Record<StickyColor, string> = {
  yellow: "#FFFC9B",
  green: "#9BFF9B",
  blue: "#9BFFFF",
  pink: "#FF9BFF",
  purple: "#D09BFF",
  gray: "#E8E8E8",
  orange: "#FFD09B",
};

