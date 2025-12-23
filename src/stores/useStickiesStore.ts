import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { StickyNote, StickyColor } from "@/apps/stickies/types";
import { STICKY_COLORS, STICKY_COLOR_HEX } from "@/apps/stickies/types";

const DEFAULT_NOTE_SIZE = { width: 250, height: 250 };
const DEFAULT_NOTE_POSITION = { x: 50, y: 50 };

function generateId(): string {
  return `sticky-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

interface StickiesStoreState {
  stickies: StickyNote[];
  createSticky: (color?: StickyColor, position?: { x: number; y: number }) => string;
  updateSticky: (id: string, updates: Partial<StickyNote>) => void;
  deleteSticky: (id: string) => void;
  changeStickyColor: (id: string, color: StickyColor) => void;
  focusedStickyId: string | null;
  setFocusedStickyId: (id: string | null) => void;
}

export const useStickiesStore = create<StickiesStoreState>()(
  persist(
    (set, get) => ({
      stickies: [],
      focusedStickyId: null,

      createSticky: (color?: StickyColor, position?: { x: number; y: number }) => {
        const newSticky: StickyNote = {
          id: generateId(),
          content: "",
          color: color || STICKY_COLORS[0],
          position: position || DEFAULT_NOTE_POSITION,
          size: DEFAULT_NOTE_SIZE,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          stickies: [...state.stickies, newSticky],
          focusedStickyId: newSticky.id,
        }));
        return newSticky.id;
      },

      updateSticky: (id: string, updates: Partial<StickyNote>) => {
        set((state) => ({
          stickies: state.stickies.map((sticky) =>
            sticky.id === id
              ? { ...sticky, ...updates, updatedAt: Date.now() }
              : sticky
          ),
        }));
      },

      deleteSticky: (id: string) => {
        set((state) => ({
          stickies: state.stickies.filter((sticky) => sticky.id !== id),
          focusedStickyId: state.focusedStickyId === id ? null : state.focusedStickyId,
        }));
      },

      changeStickyColor: (id: string, color: StickyColor) => {
        get().updateSticky(id, { color });
      },

      setFocusedStickyId: (id: string | null) => {
        set({ focusedStickyId: id });
      },
    }),
    {
      name: "ryos-stickies-store",
    }
  )
);

