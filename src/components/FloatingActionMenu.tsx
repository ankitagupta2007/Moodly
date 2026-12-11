import { Circle, Flower2, Minus, Quote, Square, Tag } from 'lucide-react';
import type { ShapeKind } from '../types/moodly';

interface FloatingActionMenuProps {
  open: boolean;
  onClose: () => void;
  onAddShape: (kind: ShapeKind) => void;
  onAddDecorative: (motif: string) => void;
  onAddCaption: () => void;
}

export function FloatingActionMenu({
  open,
  onClose,
  onAddShape,
  onAddDecorative,
  onAddCaption,
}: FloatingActionMenuProps) {
  if (!open) return null;

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 z-20" />
      <div className="fixed bottom-32 lg:bottom-20 left-1/2 -translate-x-1/2 z-30 w-80 rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-2xl p-4 space-y-4">
        <div>
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97] mb-2">
            Geometric Shapes
          </p>
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => {
                onAddShape('arch');
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent flex flex-col items-center gap-1 text-[11px] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <div className="w-4 h-5 rounded-t-full border-2 border-current" />
              <span>Arch</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAddShape('circle');
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent flex flex-col items-center gap-1 text-[11px] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <Circle className="w-4 h-4" />
              <span>Circle</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAddShape('frame');
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent flex flex-col items-center gap-1 text-[11px] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <Square className="w-4 h-4" />
              <span>Frame</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAddShape('line');
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent flex flex-col items-center gap-1 text-[11px] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <Minus className="w-4 h-4" />
              <span>Rule</span>
            </button>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97] mb-2">
            Decorative &amp; Editorial Labels
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                onAddCaption();
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent flex flex-col items-center gap-1 text-[11px] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <Tag className="w-4 h-4" />
              <span>Caption</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAddDecorative('tape');
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent flex flex-col items-center gap-1 text-[11px] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <Quote className="w-4 h-4" />
              <span>Washi Tape</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAddDecorative('botanical');
                onClose();
              }}
              className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent flex flex-col items-center gap-1 text-[11px] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <Flower2 className="w-4 h-4" />
              <span>Botanical</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
