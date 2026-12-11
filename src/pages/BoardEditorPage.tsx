import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Globe,
  Image as ImageIcon,
  Lock,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import { CanvasToolbar } from '../components/CanvasToolbar';
import { FloatingActionMenu } from '../components/FloatingActionMenu';
import { MoodBoardCanvas } from '../components/MoodBoardCanvas';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';
import { processImageUpload } from '../lib/imageService';
import { makeSafeId } from '../services/firestoreService';
import type { BoardElement, MoodBoard, ShapeKind } from '../types/moodly';

interface BoardEditorPageProps {
  board: MoodBoard;
  onBack: () => void;
  onClonedToEditable: (newBoard: MoodBoard) => void;
}

const BG_SWATCHES = ['#FAF9F6', '#F9F3F2', '#E9E1D6', '#EDF0EA', '#EAE4DA', '#1E1B18'];

export function BoardEditorPage({
  board,
  onBack,
  onClonedToEditable,
}: BoardEditorPageProps) {
  const {
    allGalleryImages,
    palettes,
    loadBoardElements,
    saveCanvas,
    duplicateBoard,
  } = useStudio();
  const { showToast } = useToast();

  const isReadonly = Boolean(board.isCuratedTemplate);

  const [elements, setElements] = useState<BoardElement[]>([]);
  const [canvasBg, setCanvasBg] = useState(board.canvasBg || '#FAF9F6');
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty'>('saved');

  const [tool, setTool] = useState<'select' | 'pan'>('select');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 40, y: 30 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showMoreElements, setShowMoreElements] = useState(false);
  const [showImageDrawer, setShowImageDrawer] = useState(false);

  const [history, setHistory] = useState<BoardElement[][]>([]);
  const [historyIdx, setHistoryIdx] = useState(0);

  const persistedIdsRef = useRef<string[]>([]);
  const hydratedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    hydratedRef.current = false;
    setLoading(true);
    setSelectedId(null);

    async function load() {
      try {
        const loaded = await loadBoardElements(board);
        if (cancelled) return;
        setElements(loaded);
        setCanvasBg(board.canvasBg || '#FAF9F6');
        setHistory([loaded]);
        setHistoryIdx(0);
        persistedIdsRef.current = loaded.map((e) => e.id);
        hydratedRef.current = true;
        setSaveState('saved');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [board.id]);

  const commitHistory = useCallback(
    (nextEls: BoardElement[]) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const updated = [...sliced, nextEls].slice(-30);
        setHistoryIdx(updated.length - 1);
        return updated;
      });
      setSaveState('dirty');
    },
    [historyIdx]
  );

  // Debounced autosave (>= 1.2s)
  useEffect(() => {
    if (!hydratedRef.current || isReadonly || saveState !== 'dirty') return;
    const timer = window.setTimeout(async () => {
      setSaveState('saving');
      try {
        const firstImage = elements.find((e) => e.type === 'image' && e.imageUrl)?.imageUrl;
        await saveCanvas(
          board.id,
          canvasBg,
          elements,
          persistedIdsRef.current,
          firstImage || board.coverImage
        );
        persistedIdsRef.current = elements.map((e) => e.id);
        setSaveState('saved');
      } catch (err) {
        console.error('Autosave error:', err);
        setSaveState('dirty');
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [elements, canvasBg, saveState, board.id, board.coverImage, isReadonly, saveCanvas]);

  const handleUndo = useCallback(() => {
    if (historyIdx <= 0) return;
    const prev = history[historyIdx - 1];
    setHistoryIdx(historyIdx - 1);
    setElements(prev);
    setSaveState('dirty');
  }, [history, historyIdx]);

  const handleRedo = useCallback(() => {
    if (historyIdx >= history.length - 1) return;
    const next = history[historyIdx + 1];
    setHistoryIdx(historyIdx + 1);
    setElements(next);
    setSaveState('dirty');
  }, [history, historyIdx]);

  const deleteElement = useCallback(
    (id: string) => {
      if (isReadonly) return;
      const next = elements.filter((e) => e.id !== id);
      setElements(next);
      setSelectedId(null);
      commitHistory(next);
    },
    [elements, isReadonly, commitHistory]
  );

  const duplicateElement = useCallback(
    (id: string) => {
      if (isReadonly) return;
      const src = elements.find((e) => e.id === id);
      if (!src) return;
      const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
      const now = new Date().toISOString();
      const clone: BoardElement = {
        ...src,
        id: makeSafeId('el'),
        x: src.x + 28,
        y: src.y + 28,
        zIndex: maxZ + 1,
        createdAt: now,
        updatedAt: now,
      };
      const next = [...elements, clone];
      setElements(next);
      setSelectedId(clone.id);
      commitHistory(next);
    },
    [elements, isReadonly, commitHistory]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        duplicateElement(selectedId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        deleteElement(selectedId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, handleUndo, handleRedo, duplicateElement, deleteElement]);

  const addNewElement = (
    partial: Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (isReadonly) return;
    const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
    const now = new Date().toISOString();
    const created: BoardElement = {
      ...partial,
      id: makeSafeId('el'),
      boardId: board.id,
      userId: board.userId,
      zIndex: maxZ + 1,
      createdAt: now,
      updatedAt: now,
    };
    const next = [...elements, created];
    setElements(next);
    setSelectedId(created.id);
    setTool('select');
    commitHistory(next);
  };

  const handleDropFiles = async (files: FileList, pt: { x: number; y: number }) => {
    const file = files[0];
    if (!file) return;
    try {
      const res = await processImageUpload(file);
      addNewElement({
        type: 'image',
        imageUrl: res.dataUrl,
        caption: file.name.replace(/\.[^.]+$/, ''),
        x: Math.round(pt.x),
        y: Math.round(pt.y),
        width: 260,
        height: 320,
        rotation: 0,
        zIndex: 1,
      });
      showToast({ type: 'success', title: 'Image pinned to canvas' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not add image',
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleUpdateElement = (
    id: string,
    patch: Partial<BoardElement>,
    recordHistory = false
  ) => {
    setElements((prev) => {
      const next = prev.map((e) =>
        e.id === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e
      );
      if (recordHistory) {
        commitHistory(next);
      }
      return next;
    });
  };

  const handleLayerChange = (id: string, dir: 'forward' | 'backward') => {
    const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
    const idx = sorted.findIndex((e) => e.id === id);
    if (idx === -1) return;
    const swapIdx = dir === 'forward' ? idx + 1 : idx - 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const current = sorted[idx];
    const target = sorted[swapIdx];
    const next = elements.map((e) => {
      if (e.id === current.id) return { ...e, zIndex: target.zIndex };
      if (e.id === target.id) return { ...e, zIndex: current.zIndex };
      return e;
    });
    setElements(next);
    commitHistory(next);
  };

  const handleExportPng = async () => {
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 1400;
    exportCanvas.height = 960;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = canvasBg;
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
    for (const el of sorted) {
      ctx.save();
      ctx.translate(el.x + el.width / 2, el.y + el.height / 2);
      ctx.rotate(((el.rotation || 0) * Math.PI) / 180);
      ctx.translate(-el.width / 2, -el.height / 2);

      if (el.type === 'image' && el.imageUrl) {
        try {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const i = new Image();
            i.crossOrigin = 'anonymous';
            i.onload = () => resolve(i);
            i.onerror = reject;
            i.src = el.imageUrl!;
          });
          ctx.drawImage(img, 0, 0, el.width, el.height);
        } catch {
          ctx.fillStyle = '#EFECE6';
          ctx.fillRect(0, 0, el.width, el.height);
        }
      } else if (el.type === 'swatch') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, el.width, el.height);
        const cols = el.swatchColors || ['#EAD8D5', '#C5A6A0', '#E9E1D6', '#242321'];
        const w = (el.width - 16) / cols.length;
        cols.forEach((hex, idx) => {
          ctx.fillStyle = hex;
          ctx.fillRect(8 + idx * w, 8, w - 4, el.height - 24);
        });
      } else if (el.type === 'note') {
        ctx.fillStyle = el.bgColor || '#EAD8D5';
        ctx.fillRect(0, 0, el.width, el.height);
        ctx.fillStyle = el.color || '#242321';
        ctx.font = '15px sans-serif';
        ctx.fillText((el.text || '').slice(0, 60), 14, 30, el.width - 28);
      } else if (el.type === 'heading' || el.type === 'text' || el.type === 'caption') {
        ctx.fillStyle = el.color || '#242321';
        ctx.font = `${el.type === 'heading' ? 38 : 18}px Georgia, serif`;
        ctx.fillText(el.text || '', 8, 40, el.width - 16);
      } else if (el.type === 'shape') {
        ctx.fillStyle = el.bgColor || '#EAD8D5';
        ctx.fillRect(0, 0, el.width, el.height);
      }
      ctx.restore();
    }

    const link = document.createElement('a');
    link.download = `${board.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'moodboard'}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
    showToast({ type: 'success', title: 'Mood board exported as PNG' });
  };

  const handleCloneTemplate = async () => {
    const cloned = await duplicateBoard(board, elements);
    onClonedToEditable(cloned);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5.5rem)] -mx-4 md:-mx-8 -mt-6">
      {/* Editor Header Bar */}
      <div className="bg-white dark:bg-[#1D1B19] border-b border-[#EBE8E2] dark:border-[#2E2B27] px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer shrink-0"
            aria-label="Back to boards"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-serif-editorial text-xl md:text-2xl font-semibold text-[#242321] dark:text-[#F4F1EC] truncate">
              {board.title}
            </h1>
            <div className="flex items-center gap-2 text-xs text-[#85817B] dark:text-[#A59F97]">
              <span className="inline-flex items-center gap-1">
                {board.visibility === 'public' ? (
                  <Globe className="w-3 h-3" />
                ) : (
                  <Lock className="w-3 h-3" />
                )}
                {board.visibility === 'public' ? 'Public' : 'Private'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {isReadonly
                  ? 'Curated Preview'
                  : saveState === 'saving'
                  ? 'Saving...'
                  : saveState === 'dirty'
                  ? 'Unsaved edits'
                  : 'Autosaved'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {!isReadonly && (
            <div className="hidden sm:flex items-center gap-1.5 pr-2 border-r border-[#EBE8E2] dark:border-[#2E2B27]">
              <span className="text-[11px] text-[#85817B] mr-1">Surface</span>
              {BG_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    setCanvasBg(hex);
                    setSaveState('dirty');
                  }}
                  aria-label={`Canvas background ${hex}`}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    canvasBg === hex ? 'ring-2 ring-[#C5A6A0] scale-110' : 'border-[#EBE8E2]'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
              <input
                type="color"
                aria-label="Custom canvas background color"
                value={canvasBg}
                onChange={(e) => {
                  setCanvasBg(e.target.value);
                  setSaveState('dirty');
                }}
                className="w-5 h-5 rounded-full cursor-pointer border-0 bg-transparent p-0"
              />
            </div>
          )}

          {isReadonly ? (
            <button
              type="button"
              onClick={handleCloneTemplate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Clone to Edit</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                setSaveState('saving');
                await saveCanvas(board.id, canvasBg, elements, persistedIdsRef.current);
                persistedIdsRef.current = elements.map((e) => e.id);
                setSaveState('saved');
                showToast({ type: 'success', title: 'Canvas saved' });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Save</span>
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                showToast({
                  type: 'success',
                  title: 'Board link copied',
                  description:
                    board.visibility === 'private'
                      ? 'Only you can view private boards.'
                      : 'Public board link ready to share.',
                });
              } catch {
                showToast({ type: 'info', title: 'Ready to share' });
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAD8D5] dark:bg-[#3A2B29] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="relative flex-1 min-h-0">
        {loading ? (
          <div className="w-full h-full flex items-center justify-center bg-[#FAF9F6] dark:bg-[#141312]">
            <p className="text-sm text-[#85817B]">Loading canvas...</p>
          </div>
        ) : (
          <MoodBoardCanvas
            elements={elements}
            canvasBg={canvasBg}
            zoom={zoom}
            pan={pan}
            tool={tool}
            selectedId={selectedId}
            readonly={isReadonly}
            onPanChange={setPan}
            onSelectElement={setSelectedId}
            onUpdateElement={handleUpdateElement}
            onCommitHistory={commitHistory}
            onDropFiles={handleDropFiles}
            onDeleteElement={deleteElement}
            onDuplicateElement={duplicateElement}
            onLayerChange={handleLayerChange}
          />
        )}

        {/* Add Image Drawer */}
        {showImageDrawer && !isReadonly && (
          <div className="absolute top-3 right-3 z-30 w-80 max-h-[75vh] flex flex-col rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#EBE8E2] dark:border-[#2E2B27] flex items-center justify-between">
              <span className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#C5A6A0]" />
                Pin Image to Canvas
              </span>
              <button
                type="button"
                onClick={() => setShowImageDrawer(false)}
                aria-label="Close image picker"
                className="p-1 text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-[#EBE8E2] dark:border-[#2E2B27]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-dashed border-[#C5A6A0] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#C5A6A0]" />
                <span>Upload from Device</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    void handleDropFiles(e.target.files, { x: 160, y: 140 });
                    setShowImageDrawer(false);
                  }
                }}
              />
            </div>

            <div className="p-3 grid grid-cols-2 gap-2 overflow-y-auto">
              {allGalleryImages.slice(0, 16).map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    const offset = (elements.length % 5) * 28;
                    addNewElement({
                      type: 'image',
                      imageUrl: img.imageUrl,
                      caption: img.title,
                      x: 110 + offset,
                      y: 110 + offset,
                      width: 240,
                      height: 300,
                      rotation: 0,
                      zIndex: 1,
                    });
                    setShowImageDrawer(false);
                  }}
                  className="aspect-[3/4] rounded-xl overflow-hidden border border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] cursor-pointer"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.title}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Toolbar & Extra Elements Menu */}
      <FloatingActionMenu
        open={showMoreElements}
        onClose={() => setShowMoreElements(false)}
        onAddShape={(kind: ShapeKind) => {
          addNewElement({
            type: 'shape',
            shapeKind: kind,
            x: 180,
            y: 160,
            width: kind === 'line' ? 260 : 180,
            height: kind === 'line' ? 24 : 200,
            rotation: 0,
            zIndex: 1,
            bgColor: kind === 'frame' ? 'transparent' : '#EAD8D5',
            color: kind === 'frame' || kind === 'line' ? '#242321' : 'transparent',
          });
        }}
        onAddDecorative={(motif: string) => {
          addNewElement({
            type: 'decorative',
            shapeKind: motif,
            x: 200,
            y: 160,
            width: motif === 'tape' ? 140 : 120,
            height: motif === 'tape' ? 36 : 120,
            rotation: motif === 'tape' ? -6 : 0,
            zIndex: 1,
            bgColor: motif === 'tape' ? '#E9E1D6' : '#8E9E82',
            color: '#5B6952',
          });
        }}
        onAddCaption={() => {
          addNewElement({
            type: 'caption',
            text: 'FIG. 01 · EDITORIAL STUDY',
            x: 180,
            y: 220,
            width: 240,
            height: 44,
            rotation: 0,
            zIndex: 1,
            color: '#85817B',
            fontSize: 12,
          });
        }}
      />

      <CanvasToolbar
        tool={tool}
        onChangeTool={setTool}
        onAddImage={() => setShowImageDrawer((v) => !v)}
        onAddHeading={() =>
          addNewElement({
            type: 'heading',
            text: 'Visual Direction',
            x: 120,
            y: 90,
            width: 340,
            height: 70,
            rotation: 0,
            zIndex: 1,
            color: canvasBg === '#1E1B18' ? '#F4F1EC' : '#242321',
            fontFamily: 'Cormorant Garamond',
            fontSize: 40,
          })
        }
        onAddText={() =>
          addNewElement({
            type: 'text',
            text: 'Double-click to edit typography or creative notes.',
            x: 150,
            y: 150,
            width: 260,
            height: 84,
            rotation: 0,
            zIndex: 1,
            color: canvasBg === '#1E1B18' ? '#F4F1EC' : '#242321',
            fontFamily: 'DM Sans',
            fontSize: 16,
          })
        }
        onAddNote={() =>
          addNewElement({
            type: 'note',
            text: 'Texture notes: raw travertine, washed silk, warm morning shadow.',
            x: 180,
            y: 180,
            width: 220,
            height: 165,
            rotation: 1,
            zIndex: 1,
            bgColor: '#EAD8D5',
            color: '#242321',
          })
        }
        onAddSwatch={() =>
          addNewElement({
            type: 'swatch',
            swatchColors:
              palettes[0]?.colors.slice(0, 5) || [
                '#FAF9F6',
                '#EAD8D5',
                '#C5A6A0',
                '#E9E1D6',
                '#242321',
              ],
            x: 160,
            y: 260,
            width: 300,
            height: 92,
            rotation: 0,
            zIndex: 1,
          })
        }
        onToggleMoreElements={() => setShowMoreElements((v) => !v)}
        canUndo={historyIdx > 0}
        canRedo={historyIdx < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        zoom={zoom}
        onZoomIn={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
        onZoomOut={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
        onResetView={() => {
          setZoom(1);
          setPan({ x: 40, y: 30 });
        }}
        onExport={handleExportPng}
        readonly={isReadonly}
      />
    </div>
  );
}
