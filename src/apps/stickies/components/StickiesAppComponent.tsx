import { useState, useCallback, useRef } from "react";
import { AppProps } from "@/apps/base/types";
import { WindowFrame } from "@/components/layout/WindowFrame";
import { StickiesMenuBar } from "./StickiesMenuBar";
import { StickyNoteComponent } from "./StickyNote";
import { HelpDialog } from "@/components/dialogs/HelpDialog";
import { AboutDialog } from "@/components/dialogs/AboutDialog";
import { ConfirmDialog } from "@/components/dialogs/ConfirmDialog";
import { useStickiesState } from "../hooks/useStickiesState";
import { useTranslatedHelpItems } from "@/hooks/useTranslatedHelpItems";
import { useThemeStore } from "@/stores/useThemeStore";
import { getTranslatedAppName } from "@/utils/i18n";
import { useTranslation } from "react-i18next";
import { helpItems, appMetadata } from "../index";
import { STICKY_COLORS } from "../types";

export function StickiesAppComponent({
  isWindowOpen,
  onClose,
  isForeground,
  skipInitialSound,
  instanceId,
  onNavigateNext,
  onNavigatePrevious,
}: AppProps) {
  const { t } = useTranslation();
  const translatedHelpItems = useTranslatedHelpItems("stickies", helpItems || []);
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);
  const [isAboutDialogOpen, setIsAboutDialogOpen] = useState(false);
  const [isDeleteAllDialogOpen, setIsDeleteAllDialogOpen] = useState(false);
  const [focusedStickyId, setFocusedStickyId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentTheme = useThemeStore((state) => state.current);
  const isXpTheme = currentTheme === "xp" || currentTheme === "win98";

  const {
    stickies,
    createSticky,
    updateSticky,
    deleteSticky,
    changeStickyColor,
  } = useStickiesState(instanceId);

  const handleCreateNote = useCallback(() => {
    // Cycle through colors for variety
    const colorIndex = stickies.length % STICKY_COLORS.length;
    const newId = createSticky(STICKY_COLORS[colorIndex]);
    setFocusedStickyId(newId);
  }, [stickies.length, createSticky]);

  const handleDeleteAll = useCallback(() => {
    stickies.forEach((sticky) => deleteSticky(sticky.id));
    setIsDeleteAllDialogOpen(false);
  }, [stickies, deleteSticky]);

  const handleFocusSticky = useCallback((id: string) => {
    setFocusedStickyId(id);
  }, []);

  // Get z-index for each sticky (focused one on top)
  const getZIndex = useCallback(
    (id: string, index: number) => {
      if (id === focusedStickyId) {
        return 1000 + stickies.length;
      }
      return 10 + index;
    },
    [focusedStickyId, stickies.length]
  );

  const menuBar = (
    <StickiesMenuBar
      onClose={onClose}
      onShowHelp={() => setIsHelpDialogOpen(true)}
      onShowAbout={() => setIsAboutDialogOpen(true)}
      onCreateNote={handleCreateNote}
      onDeleteAll={() => setIsDeleteAllDialogOpen(true)}
    />
  );

  if (!isWindowOpen) return null;

  return (
    <>
      {!isXpTheme && isForeground && menuBar}
      <WindowFrame
        title={getTranslatedAppName("stickies")}
        onClose={onClose}
        isForeground={isForeground}
        appId="stickies"
        skipInitialSound={skipInitialSound}
        instanceId={instanceId}
        onNavigateNext={onNavigateNext}
        onNavigatePrevious={onNavigatePrevious}
        menuBar={isXpTheme ? menuBar : undefined}
        transparentBackground={true}
        windowConstraints={{
          minWidth: 400,
          minHeight: 300,
        }}
      >
        <div
          ref={containerRef}
          className="w-full h-full relative overflow-auto bg-transparent"
          style={{
            background: currentTheme === "macosx" 
              ? "transparent" 
              : "rgba(0, 0, 0, 0.05)",
            minHeight: "100%",
            minWidth: "100%",
          }}
          onClick={(e) => {
            // Create a new note when clicking on empty space
            if (containerRef.current && e.target === containerRef.current) {
              handleCreateNote();
            }
          }}
        >
          {stickies.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm pointer-events-none">
              {t("apps.stickies.emptyMessage") || "Click anywhere to create a new note"}
          </div>
          )}

          {stickies.map((sticky, index) => (
            <StickyNoteComponent
              key={sticky.id}
              sticky={sticky}
              onUpdate={updateSticky}
              onDelete={deleteSticky}
              onColorChange={changeStickyColor}
              zIndex={getZIndex(sticky.id, index)}
              onFocus={() => handleFocusSticky(sticky.id)}
            />
          ))}
        </div>

        <HelpDialog
          isOpen={isHelpDialogOpen}
          onOpenChange={setIsHelpDialogOpen}
          helpItems={translatedHelpItems}
          appId="stickies"
        />
        <AboutDialog
          isOpen={isAboutDialogOpen}
          onOpenChange={setIsAboutDialogOpen}
          metadata={
            appMetadata || {
              name: "Stickies",
              version: "1.0.0",
              creator: { name: "Ryo Lu", url: "https://ryo.lu" },
              github: "https://github.com/ryokun6/ryos",
              icon: "/icons/default/textedit.png",
            }
          }
          appId="stickies"
        />
        <ConfirmDialog
          isOpen={isDeleteAllDialogOpen}
          onOpenChange={setIsDeleteAllDialogOpen}
          onConfirm={handleDeleteAll}
          title={t("apps.stickies.deleteAllTitle") || "Delete All Notes"}
          description={
            t("apps.stickies.deleteAllDescription") ||
            "Are you sure you want to delete all notes? This cannot be undone."
          }
        />
      </WindowFrame>
    </>
  );
}

