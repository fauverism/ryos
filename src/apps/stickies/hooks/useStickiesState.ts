import { useState, useEffect, useCallback } from "react";
import type { StickyNote, StickyColor } from "../types";
import { STICKY_COLORS, STICKY_COLOR_HEX } from "../types";

const STORAGE_KEY = "ryos-stickies";

const DEFAULT_NOTE_SIZE = { width: 250, height: 250 };
const DEFAULT_NOTE_POSITION = { x: 50, y: 50 };

function generateId(): string {
  return `sticky-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function loadStickiesFromStorage(): StickyNote[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to load stickies from storage:", error);
  }
  return [];
}

function saveStickiesToStorage(stickies: StickyNote[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stickies));
  } catch (error) {
    console.error("Failed to save stickies to storage:", error);
  }
}

export function useStickiesState(instanceId?: string) {
  const [stickies, setStickies] = useState<StickyNote[]>(() => {
    // If instanceId is provided, load instance-specific stickies
    // Otherwise, load global stickies
    const stored = loadStickiesFromStorage();
    return stored.length > 0 ? stored : [];
  });

  // Save to localStorage whenever stickies change
  useEffect(() => {
    saveStickiesToStorage(stickies);
  }, [stickies]);

  const createSticky = useCallback(
    (color?: StickyColor) => {
      const newSticky: StickyNote = {
        id: generateId(),
        content: "",
        color: color || STICKY_COLORS[0],
        position: DEFAULT_NOTE_POSITION,
        size: DEFAULT_NOTE_SIZE,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setStickies((prev) => [...prev, newSticky]);
      return newSticky.id;
    },
    []
  );

  const updateSticky = useCallback((id: string, updates: Partial<StickyNote>) => {
    setStickies((prev) =>
      prev.map((sticky) =>
        sticky.id === id
          ? { ...sticky, ...updates, updatedAt: Date.now() }
          : sticky
      )
    );
  }, []);

  const deleteSticky = useCallback((id: string) => {
    setStickies((prev) => prev.filter((sticky) => sticky.id !== id));
  }, []);

  const changeStickyColor = useCallback(
    (id: string, color: StickyColor) => {
      updateSticky(id, { color });
    },
    [updateSticky]
  );

  return {
    stickies,
    createSticky,
    updateSticky,
    deleteSticky,
    changeStickyColor,
  };
}

