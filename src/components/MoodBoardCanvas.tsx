import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  RotateCw,
  Trash2,
} from 'lucide-react';
import type { BoardElement } from '../types/moodly';

interface MoodBoardCanvasProps {
  elements: BoardElement[];
  canvasBg: string;
  zoom: number;
  pan: { x: number; y: number };
  tool: 'select' | 'pan';
  selectedId: string | null;
  readonly?: boolean;
  onPanChange: (next: { x: number; y: number }) => void;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, patch: Partial<BoardElement>, recordHistory?: boolean) => void;
  onCommitHistory: (nextElements: BoardElement[]) => void;
  onDropFiles: (files: FileList, canvasPoint: { x: number; y: number }) => void;
  onDeleteElement: (id: string) => void;
  onDuplicateElement: (id: string) => void;
  onLayerChange: (id: string, dir: 'forward' | 'backward') => void;
}

type DragSession =
  | {
      kind: 'move';
      id: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      snapshot: BoardElement[];
    }
  | {
      kind: 'resize';
      id: string;
      handle: 'se' | 'sw' | 'ne' | 'nw';
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      snapshot: BoardElement[];
    }
  | {
      kind: 'rotate';
      id: string;
      centerX: number;
      centerY: number;
      startAngle: number;
      origRotation: number;
      snapshot: BoardElement[];
    }
  | {
      kind: 'pan';
      startX: number;
      startY: number;
      origPanX: number;
      origPanY: number;
    };

export function MoodBoardCanvas({
  elements,
  canvasBg,
  zoom,
  pan,
  tool,
  selectedId,
  readonly = false,
  onPanChange,
  onSelectElement,
  onUpdateElement,
  onCommitHistory,
  onDropFiles,
  onDeleteElement,
  onDuplicateElement,
  onLayerChange,
}: MoodBoardCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [drag, setDrag] = useState<DragSession | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);

  const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);
  const selectedEl = elements.find((e) => e.id === selectedId) || null;

  const clientToCanvas = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 120, y: 120 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget || tool === 'pan' || e.button === 1) {
      if (tool === 'pan' || e.button === 1) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({
          kind: 'pan',
          startX: e.clientX,
          startY: e.clientY,
          origPanX: pan.x,
          origPanY: pan.y,
        });
        return;
      }
      onSelectElement(null);
      setEditingTextId(null);
    }
  };

  const handleElementPointerDown = (
    e: React.PointerEvent,
    el: BoardElement
  ) => {
    e.stopPropagation();
    if (tool === 'pan') {
      containerRef.current?.setPointerCapture(e.pointerId);
      setDrag({
        kind: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      });
      return;
    }

    onSelectElement(el.id);
    if (readonly || editingTextId === el.id) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      kind: 'move',
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
      snapshot: elements,
    });
  };

  const handleResizePointerDown = (
    e: React.PointerEvent,
    el: BoardElement,
    handle: 'se' | 'sw' | 'ne' | 'nw'
  ) => {
    e.stopPropagation();
    if (readonly) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      kind: 'resize',
      id: el.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
      origW: el.width,
      origH: el.height,
      snapshot: elements,
    });
  };

  const handleRotatePointerDown = (e: React.PointerEvent, el: BoardElement) => {
    e.stopPropagation();
    if (readonly) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerX = rect.left + pan.x + (el.x + el.width / 2) * zoom;
    const centerY = rect.top + pan.y + (el.y + el.height / 2) * zoom;
    const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      kind: 'rotate',
      id: el.id,
      centerX,
      centerY,
      startAngle,
      origRotation: el.rotation || 0,
      snapshot: elements,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    if (drag.kind === 'pan') {
      onPanChange({
        x: drag.origPanX + (e.clientX - drag.startX),
        y: drag.origPanY + (e.clientY - drag.startY),
      });
      return;
    }

    if (drag.kind === 'move') {
      const dx = (e.clientX - drag.startX) / zoom;
      const dy = (e.clientY - drag.startY) / zoom;
      onUpdateElement(
        drag.id,
        {
          x: Math.round(drag.origX + dx),
          y: Math.round(drag.origY + dy),
        },
        false
      );
      return;
    }

    if (drag.kind === 'resize') {
      const dx = (e.clientX - drag.startX) / zoom;
      const dy = (e.clientY - drag.startY) / zoom;
      let nextX = drag.origX;
      let nextY = drag.origY;
      let nextW = drag.origW;
      let nextH = drag.origH;

      if (drag.handle.includes('e')) nextW = Math.max(48, drag.origW + dx);
      if (drag.handle.includes('s')) nextH = Math.max(36, drag.origH + dy);
      if (drag.handle.includes('w')) {
        nextW = Math.max(48, drag.origW - dx);
        nextX = drag.origX + (drag.origW - nextW);
      }
      if (drag.handle.includes('n')) {
        nextH = Math.max(36, drag.origH - dy);
        nextY = drag.origY + (drag.origH - nextH);
      }

      onUpdateElement(
        drag.id,
        {
          x: Math.round(nextX),
          y: Math.round(nextY),
          width: Math.round(nextW),
          height: Math.round(nextH),
        },
        false
      );
      return;
    }

    if (drag.kind === 'rotate') {
      const angle = Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX) * (180 / Math.PI);
      let nextRot = Math.round(drag.origRotation + (angle - drag.startAngle));
      if (Math.abs(nextRot) <= 3) nextRot = 0;
      onUpdateElement(drag.id, { rotation: nextRot }, false);
    }
  };

  const handlePointerUp = () => {
    if (!drag) return;
    if (drag.kind !== 'pan') {
      const changed = JSON.stringify(drag.snapshot) !== JSON.stringify(elements);
      if (changed) {
        onCommitHistory(elements);
      }
    }
    setDrag(null);
  };

  const renderElementContent = (el: BoardElement) => {
    const isEditing = editingTextId === el.id;

    switch (el.type) {
      case 'image':
        return (
          <div className="w-full h-full rounded-xl overflow-hidden shadow-md bg-white flex flex-col">
            <img
              src={el.imageUrl}
              alt={el.caption || 'Mood board image'}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover flex-1 min-h-0 pointer-events-none select-none"
            />
            {el.caption && (
              <div className="px-2.5 py-1.5 bg-white/95 text-[#242321] text-[11px] font-medium truncate">
                {el.caption}
              </div>
            )}
          </div>
        );

      case 'heading':
      case 'text':
      case 'caption': {
        const fontStyle =
          el.fontFamily === 'Cormorant Garamond' || el.type === 'heading'
            ? 'font-serif-editorial'
            : el.fontFamily === 'JetBrains Mono'
            ? 'font-mono-tabular'
            : '';
        if (isEditing && !readonly) {
          return (
            <textarea
              autoFocus
              value={el.text || ''}
              onChange={(e) => onUpdateElement(el.id, { text: e.target.value }, false)}
              onBlur={() => {
                setEditingTextId(null);
                onCommitHistory(elements);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                color: el.color || '#242321',
                fontSize: `${el.fontSize || (el.type === 'heading' ? 38 : 18)}px`,
                backgroundColor: el.bgColor || 'transparent',
              }}
              className={`w-full h-full p-2 rounded-lg border border-[#C5A6A0] bg-white/70 focus:outline-none resize-none leading-snug ${fontStyle}`}
            />
          );
        }
        return (
          <div
            onDoubleClick={() => {
              if (!readonly) setEditingTextId(el.id);
            }}
            style={{
              color: el.color || '#242321',
              fontSize: `${el.fontSize || (el.type === 'heading' ? 38 : el.type === 'caption' ? 12 : 18)}px`,
              backgroundColor: el.bgColor || 'transparent',
            }}
            className={`w-full h-full p-2 rounded-lg flex items-center leading-snug whitespace-pre-wrap break-words select-none ${fontStyle} ${
              el.type === 'caption' ? 'uppercase tracking-widest' : ''
            }`}
          >
            {el.text || 'Double-click to edit'}
          </div>
        );
      }

      case 'note':
        if (isEditing && !readonly) {
          return (
            <textarea
              autoFocus
              value={el.text || ''}
              onChange={(e) => onUpdateElement(el.id, { text: e.target.value }, false)}
              onBlur={() => {
                setEditingTextId(null);
                onCommitHistory(elements);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                backgroundColor: el.bgColor || '#EAD8D5',
                color: el.color || '#242321',
              }}
              className="w-full h-full p-4 rounded-xl shadow-md text-sm leading-relaxed focus:outline-none resize-none"
            />
          );
        }
        return (
          <div
            onDoubleClick={() => {
              if (!readonly) setEditingTextId(el.id);
            }}
            style={{
              backgroundColor: el.bgColor || '#EAD8D5',
              color: el.color || '#242321',
            }}
            className="w-full h-full p-4 rounded-xl shadow-md text-sm leading-relaxed whitespace-pre-wrap break-words select-none flex flex-col justify-between"
          >
            <span>{el.text || 'Double-click to write a note...'}</span>
            <span className="text-[10px] opacity-55 mt-2 font-mono-tabular">NOTE</span>
          </div>
        );

      case 'swatch': {
        const colors = el.swatchColors?.length
          ? el.swatchColors
          : ['#FAF9F6', '#EAD8D5', '#C5A6A0', '#E9E1D6', '#242321'];
        return (
          <div className="w-full h-full rounded-2xl bg-white p-2 shadow-md border border-[#EBE8E2] flex gap-1.5 select-none">
            {colors.map((hex, i) => (
              <div key={`${hex}-${i}`} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full flex-1 rounded-lg border border-black/5"
                  style={{ backgroundColor: hex }}
                />
                <span className="font-mono-tabular text-[9px] text-[#5F5B56] truncate max-w-full">
                  {hex}
                </span>
              </div>
            ))}
          </div>
        );
      }

      case 'shape':
        if (el.shapeKind === 'circle') {
          return (
            <div
              className="w-full h-full rounded-full border-2"
              style={{
                backgroundColor: el.bgColor || '#EAD8D5',
                borderColor: el.color || 'transparent',
              }}
            />
          );
        }
        if (el.shapeKind === 'arch') {
          return (
            <div
              className="w-full h-full rounded-t-full border-2"
              style={{
                backgroundColor: el.bgColor || '#E9E1D6',
                borderColor: el.color || 'transparent',
              }}
            />
          );
        }
        if (el.shapeKind === 'line') {
          return (
            <div className="w-full h-full flex items-center">
              <div
                className="w-full h-0.5"
                style={{ backgroundColor: el.color || '#242321' }}
              />
            </div>
          );
        }
        return (
          <div
            className="w-full h-full rounded-2xl border-2"
            style={{
              backgroundColor: el.bgColor || 'transparent',
              borderColor: el.color || '#242321',
            }}
          />
        );

      case 'decorative':
        if (el.shapeKind === 'botanical') {
          return (
            <svg viewBox="0 0 120 120" className="w-full h-full pointer-events-none select-none">
              <path d="M60 105 C60 72 56 42 60 15" stroke={el.color || '#5B6952'} strokeWidth="2.5" fill="none" />
              <ellipse cx="42" cy="70" rx="16" ry="7" transform="rotate(-30 42 70)" fill={el.bgColor || '#8E9E82'} />
              <ellipse cx="78" cy="56" rx="16" ry="7" transform="rotate(28 78 56)" fill={el.bgColor || '#8E9E82'} />
              <ellipse cx="44" cy="40" rx="13" ry="6" transform="rotate(-24 44 40)" fill={el.bgColor || '#8E9E82'} />
              <circle cx="60" cy="18" r="8" fill="#C5A6A0" />
            </svg>
          );
        }
        return (
          <div
            className="w-full h-full opacity-80 shadow-xs"
            style={{
              backgroundColor: el.bgColor || '#E9E1D6',
              clipPath: 'polygon(3% 0%, 97% 2%, 100% 95%, 2% 100%)',
            }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (readonly) return;
        if (e.dataTransfer.files?.length) {
          onDropFiles(e.dataTransfer.files, clientToCanvas(e.clientX, e.clientY));
        }
      }}
      style={{
        backgroundColor: canvasBg,
        backgroundImage:
          'radial-gradient(circle, rgba(133, 129, 123, 0.22) 1px, transparent 1px)',
        backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
      }}
      className={`relative w-full h-full min-h-[540px] overflow-hidden touch-none select-none ${
        tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
      }`}
    >
      {/* Contextual Selection Toolbar */}
      {selectedEl && !readonly && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#1D1B19]/95 backdrop-blur-md border border-[#EBE8E2] dark:border-[#2E2B27] shadow-lg max-w-[94%]"
        >
          {(selectedEl.type === 'text' ||
            selectedEl.type === 'heading' ||
            selectedEl.type === 'note' ||
            selectedEl.type === 'caption' ||
            selectedEl.type === 'shape') && (
            <>
              <label className="inline-flex items-center gap-1 text-[11px] text-[#85817B] px-1">
                <span>Text</span>
                <input
                  type="color"
                  aria-label="Element color"
                  value={selectedEl.color || '#242321'}
                  onChange={(e) =>
                    onUpdateElement(selectedEl.id, { color: e.target.value }, true)
                  }
                  className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
              {(selectedEl.type === 'note' || selectedEl.type === 'shape') && (
                <label className="inline-flex items-center gap-1 text-[11px] text-[#85817B] px-1">
                  <span>Fill</span>
                  <input
                    type="color"
                    aria-label="Element fill color"
                    value={selectedEl.bgColor || '#EAD8D5'}
                    onChange={(e) =>
                      onUpdateElement(selectedEl.id, { bgColor: e.target.value }, true)
                    }
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
              )}
            </>
          )}

          {(selectedEl.type === 'text' || selectedEl.type === 'heading') && (
            <button
              type="button"
              onClick={() =>
                onUpdateElement(
                  selectedEl.id,
                  {
                    fontFamily:
                      selectedEl.fontFamily === 'Cormorant Garamond'
                        ? 'DM Sans'
                        : 'Cormorant Garamond',
                  },
                  true
                )
              }
              className="px-2 py-1 rounded-lg text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
            >
              {selectedEl.fontFamily === 'Cormorant Garamond' ? 'Serif' : 'Sans'}
            </button>
          )}

          <button
            type="button"
            onClick={() => onLayerChange(selectedEl.id, 'forward')}
            title="Bring Forward"
            aria-label="Bring forward"
            className="p-1.5 rounded-lg text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onLayerChange(selectedEl.id, 'backward')}
            title="Send Backward"
            aria-label="Send backward"
            className="p-1.5 rounded-lg text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateElement(selectedEl.id, { rotation: 0 }, true)
            }
            title="Reset Rotation"
            aria-label="Reset rotation"
            className="p-1.5 rounded-lg text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDuplicateElement(selectedEl.id)}
            title="Duplicate Element"
            aria-label="Duplicate element"
            className="p-1.5 rounded-lg text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteElement(selectedEl.id)}
            title="Delete Element"
            aria-label="Delete element"
            className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Transformed Canvas Stage */}
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
        className="absolute inset-0 pointer-events-none"
      >
        {sortedElements.map((el) => {
          const isSelected = el.id === selectedId;
          return (
            <div
              key={el.id}
              onPointerDown={(e) => handleElementPointerDown(e, el)}
              style={{
                left: el.x,
                top: el.y,
                width: el.width,
                height: el.height,
                zIndex: el.zIndex,
                transform: `rotate(${el.rotation || 0}deg)`,
              }}
              className={`absolute pointer-events-auto ${
                tool === 'pan' ? 'cursor-grab' : 'cursor-move'
              } ${
                isSelected
                  ? 'ring-2 ring-[#C5A6A0] ring-offset-2 ring-offset-transparent'
                  : 'hover:ring-1 hover:ring-[#C5A6A0]/60'
              }`}
            >
              {renderElementContent(el)}

              {isSelected && !readonly && (
                <>
                  {/* Rotate Handle */}
                  <button
                    type="button"
                    onPointerDown={(e) => handleRotatePointerDown(e, el)}
                    aria-label="Rotate element"
                    title="Drag to rotate"
                    className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border border-[#C5A6A0] shadow flex items-center justify-center text-[#242321] cursor-grab active:cursor-grabbing"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>

                  {/* Corner Resize Handles */}
                  {(['nw', 'ne', 'sw', 'se'] as const).map((handle) => {
                    const posClass =
                      handle === 'nw'
                        ? '-top-1.5 -left-1.5 cursor-nwse-resize'
                        : handle === 'ne'
                        ? '-top-1.5 -right-1.5 cursor-nesw-resize'
                        : handle === 'sw'
                        ? '-bottom-1.5 -left-1.5 cursor-nesw-resize'
                        : '-bottom-1.5 -right-1.5 cursor-nwse-resize';
                    return (
                      <div
                        key={handle}
                        onPointerDown={(e) => handleResizePointerDown(e, el, handle)}
                        className={`absolute w-3.5 h-3.5 rounded-full bg-white border-2 border-[#C5A6A0] shadow ${posClass}`}
                      />
                    );
                  })}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
