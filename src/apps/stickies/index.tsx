import { BaseApp } from "../base/types";
import { StickiesAppComponent } from "./components/StickiesAppComponent";

export const helpItems = [
  {
    icon: "📝",
    title: "Create Notes",
    description: "Click anywhere on the window or use File ▸ New Note to create a sticky note",
  },
  {
    icon: "🎨",
    title: "Change Colors",
    description: "Click the color button in the note header to change the note color",
  },
  {
    icon: "✏️",
    title: "Edit Text",
    description: "Click on a note and start typing to add or edit text",
  },
  {
    icon: "🖱️",
    title: "Move & Resize",
    description: "Drag the note header to move it, or drag the bottom-right corner to resize",
  },
  {
    icon: "🗑️",
    title: "Delete Notes",
    description: "Click the × button in the note header to delete a note",
  },
  {
    icon: "💾",
    title: "Auto-Save",
    description: "All notes are automatically saved and will persist between sessions",
  },
];

export const appMetadata = {
  name: "Stickies",
  version: "1.0",
  creator: {
    name: "Ryo Lu",
    url: "https://ryo.lu",
  },
  github: "https://github.com/ryokun6/ryos",
  icon: "/icons/default/textedit.png", // Using textedit icon as placeholder
};

export const StickiesApp: BaseApp = {
  id: "stickies",
  name: "Stickies",
  icon: { type: "image", src: appMetadata.icon },
  description: "Create and manage sticky notes",
  component: StickiesAppComponent,
  helpItems,
  metadata: appMetadata,
};

