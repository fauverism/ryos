import { useState, useCallback } from "react";
import { AppProps } from "@/apps/base/types";
import { WindowFrame } from "@/components/layout/WindowFrame";
import { StickiesMenuBar } from "./StickiesMenuBar";
import { HelpDialog } from "@/components/dialogs/HelpDialog";
import { AboutDialog } from "@/components/dialogs/AboutDialog";
import { ConfirmDialog } from "@/components/dialogs/ConfirmDialog";
import { useStickiesStore } from "@/stores/useStickiesStore";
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
  const currentTheme = useThemeStore((state) => state.current);
  const isXpTheme = currentTheme === "xp" || currentTheme === "win98";

  const {
    stickies,
    createSticky,
    deleteSticky,
  } = useStickiesStore();

  const handleCreateNote = useCallback(() => {
    // Cycle through colors for variety
    const colorIndex = stickies.length % STICKY_COLORS.length;
    createSticky(STICKY_COLORS[colorIndex]);
  }, [stickies.length, createSticky]);

  const handleDeleteAll = useCallback(() => {
    stickies.forEach((sticky) => deleteSticky(sticky.id));
    setIsDeleteAllDialogOpen(false);
  }, [stickies, deleteSticky]);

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
        windowConstraints={{
          minWidth: 300,
          minHeight: 200,
        }}
      >
        <div className="w-full h-full p-6 flex flex-col items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-lg font-semibold">
              {t("apps.stickies.controlPanel.title") || "Stickies Control Panel"}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t("apps.stickies.controlPanel.description") || 
                "Your sticky notes appear on the desktop. Double-click the desktop to create a new note."}
            </p>
            <div className="mt-4 space-y-2">
              <p className="text-xs text-gray-500">
                {t("apps.stickies.controlPanel.noteCount") || "Total notes:"} {stickies.length}
              </p>
            </div>
          </div>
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

