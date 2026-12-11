import {
  Download,
  Hand,
  Image as ImageIcon,
  Layers,
  MousePointer2,
  Palette,
  Redo2,
  StickyNote,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface CanvasToolbarProps {
  tool: 'select' | 'pan';
  onChangeTool: (tool: 'select' | 'pan') => void;
  onAddImage: () => void;
  onAddHeading: () => void;
  onAddText: () => void;
  onAddNote: () => void;
  onAddSwatch: () => void;
  onToggleMoreElements: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onExport: () => void;
  readonly?: boolean;
}

export function CanvasToolbar({
  tool,
  onChangeTool,
  onAddImage,
  onAddHeading,
  onAddText,
  onAddNote,
  onAddSwatch,
  onToggleMoreElements,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetView,
  onExport,
  readonly = false,
}: CanvasToolbarProps) {
  return (
    <div className="fixed bottom-16 lg:bottom-5 left-1/2 -translate-x-1/2 z-30 max-w-[95vw] overflow-x-auto no-scrollbar">
      <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-white/95 dark:bg-[#1D1B19]/95 backdrop-blur-md border border-[#EBE8E2] dark:border-[#2E2B27] shadow-xl">
        {/* Select / Pan */}
        <button
          type="button"
          onClick={() => onChangeTool('select')}
          title="Select & Move (V)"
          aria-label="Select tool"
          className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
            tool === 'select'
              ? 'bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312]'
              : 'text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#FAF9F6] dark:hover:bg-[#262320]'
          }`}
        >
          <MousePointer2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onChangeTool('pan')}
          title="Pan Canvas (H)"
          aria-label="Pan tool"
          className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
            tool === 'pan'
              ? 'bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312]'
              : 'text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#FAF9F6] dark:hover:bg-[#262320]'
          }`}
        >
          <Hand className="w-4 h-4" />
        </button>

        {!readonly && (
          <>
            <div className="w-px h-6 bg-[#EBE8E2] dark:bg-[#2E2B27] mx-1" />

            <button
              type="button"
              onClick={onAddImage}
              title="Add Image"
              aria-label="Add image to board"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] whitespace-nowrap cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-[#C5A6A0]" />
              <span className="hidden sm:inline">Image</span>
            </button>

            <button
              type="button"
              onClick={onAddHeading}
              title="Add Editorial Heading"
              aria-label="Add heading"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] whitespace-nowrap cursor-pointer"
            >
              <span className="font-serif-editorial text-base font-semibold leading-none">H</span>
              <span className="hidden md:inline">Heading</span>
            </button>

            <button
              type="button"
              onClick={onAddText}
              title="Add Text Box"
              aria-label="Add text box"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] whitespace-nowrap cursor-pointer"
            >
              <Type className="w-4 h-4" />
              <span className="hidden sm:inline">Text</span>
            </button>

            <button
              type="button"
              onClick={onAddNote}
              title="Add Sticky Note"
              aria-label="Add sticky note"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] whitespace-nowrap cursor-pointer"
            >
              <StickyNote className="w-4 h-4" />
              <span className="hidden sm:inline">Note</span>
            </button>

            <button
              type="button"
              onClick={onAddSwatch}
              title="Add Color Swatch Strip"
              aria-label="Add color palette"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] whitespace-nowrap cursor-pointer"
            >
              <Palette className="w-4 h-4" />
              <span className="hidden md:inline">Palette</span>
            </button>

            <button
              type="button"
              onClick={onToggleMoreElements}
              title="Shapes, Captions & Decorative Elements"
              aria-label="More canvas elements"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] whitespace-nowrap cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span className="hidden lg:inline">Elements</span>
            </button>

            <div className="w-px h-6 bg-[#EBE8E2] dark:bg-[#2E2B27] mx-1" />

            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo"
              aria-label="Undo"
              className="p-2 rounded-xl text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo"
              aria-label="Redo"
              className="p-2 rounded-xl text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </>
        )}

        <div className="w-px h-6 bg-[#EBE8E2] dark:bg-[#2E2B27] mx-1" />

        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom Out"
          aria-label="Zoom out"
          className="p-2 rounded-xl text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onResetView}
          title="Reset Zoom & Pan"
          className="px-2 py-1 rounded-lg font-mono-tabular text-xs text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom in"
          className="p-2 rounded-xl text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-[#EBE8E2] dark:bg-[#2E2B27] mx-1" />

        <button
          type="button"
          onClick={onExport}
          title="Export Mood Board PNG"
          aria-label="Export mood board"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>
    </div>
  );
}
