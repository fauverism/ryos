import { useState, useRef, useEffect, useCallback } from "react";
import type { StickyNote, StickyColor } from "../types";
import { STICKY_COLOR_HEX, STICKY_COLORS } from "../types";
import { useThemeStore } from "@/stores/useThemeStore";

interface StickyNoteProps {
  sticky: StickyNote;
  onUpdate: (id: string, updates: Partial<StickyNote>) => void;
  onDelete: (id: string) => void;
  onColorChange: (id: string, color: StickyColor) => void;
  zIndex: number;
  onFocus: () => void;
}

export function StickyNoteComponent({
  sticky,
  onUpdate,
  onDelete,
  onColorChange,
  zIndex,
  onFocus,
}: StickyNoteProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [showColorMenu, setShowColorMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const currentTheme = useThemeStore((state) => state.current);
  const isMacTheme = currentTheme === "macosx";

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget || (e.target as HTMLElement).closest(".sticky-header")) {
        setIsDragging(true);
        setDragStart({
          x: e.clientX - sticky.position.x,
          y: e.clientY - sticky.position.y,
        });
        onFocus();
      }
    },
    [sticky.position, onFocus]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging) {
        onUpdate(sticky.id, {
          position: {
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
          },
        });
      } else if (isResizing) {
        const newWidth = Math.max(150, resizeStart.width + (e.clientX - resizeStart.x));
        const newHeight = Math.max(100, resizeStart.height + (e.clientY - resizeStart.y));
        onUpdate(sticky.id, {
          size: { width: newWidth, height: newHeight },
        });
      }
    },
    [isDragging, isResizing, dragStart, resizeStart, sticky.id, onUpdate]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsResizing(true);
      setResizeStart({
        x: e.clientX,
        y: e.clientY,
        width: sticky.size.width,
        height: sticky.size.height,
      });
      onFocus();
    },
    [sticky.size, onFocus]
  );

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onUpdate(sticky.id, { content: e.target.value });
    },
    [sticky.id, onUpdate]
  );

  const handleColorSelect = useCallback(
    (color: StickyColor) => {
      onColorChange(sticky.id, color);
      setShowColorMenu(false);
    },
    [sticky.id, onColorChange]
  );

  const backgroundColor = STICKY_COLOR_HEX[sticky.color];
  const shadowColor = isMacTheme
    ? `rgba(0, 0, 0, 0.3)`
    : sticky.color === "yellow"
    ? `rgba(255, 200, 0, 0.5)`
    : `rgba(0, 0, 0, 0.2)`;

  return (
    <div
      ref={noteRef}
      className="sticky-note absolute cursor-move select-none flex flex-col"
      style={{
        left: `${sticky.position.x}px`,
        top: `${sticky.position.y}px`,
        width: `${sticky.size.width}px`,
        height: `${sticky.size.height}px`,
        zIndex,
        backgroundColor,
        boxShadow: isMacTheme
          ? `0 4px 12px ${shadowColor}, 0 0 1px rgba(0, 0, 0, 0.1)`
          : `0 2px 8px ${shadowColor}`,
        borderRadius: isMacTheme ? "8px" : "4px",
        border: isMacTheme ? "1px solid rgba(0, 0, 0, 0.1)" : "1px solid rgba(0, 0, 0, 0.2)",
      }}
      onMouseDown={handleMouseDown}
      onClick={onFocus}
    >
      {/* Header */}
      <div
        className="sticky-header flex items-center justify-between px-2 py-1 border-b border-black/10 cursor-move"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.05)",
          borderTopLeftRadius: isMacTheme ? "8px" : "4px",
          borderTopRightRadius: isMacTheme ? "8px" : "4px",
        }}
      >
        <div className="flex items-center gap-1">
          <button
            className="w-3 h-3 rounded-full border border-black/20 hover:bg-black/10"
            onClick={(e) => {
              e.stopPropagation();
              setShowColorMenu(!showColorMenu);
            }}
            style={{ backgroundColor: STICKY_COLOR_HEX[sticky.color] }}
            title="Change color"
          />
        </div>
        <button
          className="text-xs hover:bg-black/10 rounded px-1 py-0.5"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(sticky.id);
          }}
          title="Delete note"
        >
          ×
        </button>
      </div>

      {/* Color menu */}
      {showColorMenu && (
        <div
          className="absolute top-8 left-2 bg-white border border-black/20 rounded shadow-lg p-2 z-50"
          style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px" }}
          onClick={(e) => e.stopPropagation()}
        >
          {STICKY_COLORS.map((color) => (
            <button
              key={color}
              className="w-6 h-6 rounded border border-black/20 hover:scale-110 transition-transform"
              style={{ backgroundColor: STICKY_COLOR_HEX[color] }}
              onClick={() => handleColorSelect(color)}
              title={color}
            />
          ))}
        </div>
      )}

      {/* Content */}
      <textarea
        ref={textareaRef}
        value={sticky.content}
        onChange={handleContentChange}
        className="w-full p-2 resize-none border-0 bg-transparent outline-none text-sm font-sans"
        style={{
          fontFamily: isMacTheme ? "LucidaGrande, 'Lucida Grande', sans-serif" : "inherit",
          fontSize: isMacTheme ? "13px" : "12px",
          height: `${sticky.size.height - 30}px`,
          flex: 1,
        }}
        placeholder="Type your note here..."
        onClick={(e) => e.stopPropagation()}
      />

      {/* Resize handle */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
        style={{
          background: "linear-gradient(135deg, transparent 50%, rgba(0,0,0,0.1) 50%)",
        }}
        onMouseDown={handleResizeStart}
      />
    </div>
  );
}

