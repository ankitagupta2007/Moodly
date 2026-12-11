import { Copy, FolderPlus, Trash2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { hexToRgb } from '../lib/imageService';
import type { ColorPalette } from '../types/moodly';

interface ColorPaletteCardProps {
  palette: ColorPalette;
  onAddToBoard: (colors: string[], name: string) => void;
  onDelete?: (id: string) => void;
}

export function ColorPaletteCard({
  palette,
  onAddToBoard,
  onDelete,
}: ColorPaletteCardProps) {
  const { showToast } = useToast();

  const copyColor = async (hex: string, mode: 'hex' | 'rgb') => {
    const rgb = hexToRgb(hex);
    const value = mode === 'hex' ? hex : `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    try {
      await navigator.clipboard.writeText(value);
      showToast({ type: 'success', title: `Copied ${value}` });
    } catch {
      showToast({ type: 'info', title: value });
    }
  };

  return (
    <article className="rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] overflow-hidden">
      <div className="h-28 flex">
        {palette.colors.map((hex, i) => (
          <button
            key={`${hex}-${i}`}
            type="button"
            onClick={() => copyColor(hex, 'hex')}
            title={`Copy ${hex}`}
            className="flex-1 h-full group relative cursor-pointer transition-all hover:flex-[1.35]"
            style={{ backgroundColor: hex }}
          >
            <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-black/70 text-white font-mono-tabular text-[10px] whitespace-nowrap">
              {hex}
            </span>
          </button>
        ))}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
              {palette.name}
            </h3>
            <p className="text-xs text-[#85817B] dark:text-[#A59F97]">
              {palette.style} · {palette.colors.length} tones
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onAddToBoard(palette.colors, palette.name)}
              title="Add palette to mood board"
              aria-label={`Add ${palette.name} to mood board`}
              className="p-2 rounded-xl text-[#5F5B56] dark:text-[#A59F97] hover:text-[#242321] dark:hover:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(palette.id)}
                title="Delete palette"
                aria-label={`Delete ${palette.name}`}
                className="p-2 rounded-xl text-[#85817B] hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {palette.colors.slice(0, 5).map((hex, i) => {
            const rgb = hexToRgb(hex);
            return (
              <button
                key={`${hex}-code-${i}`}
                type="button"
                onClick={() => copyColor(hex, 'hex')}
                title={`RGB(${rgb.r}, ${rgb.g}, ${rgb.b}) — Click to copy HEX`}
                className="text-left p-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#141312] hover:border-[#C5A6A0] border border-transparent transition-colors cursor-pointer"
              >
                <div className="font-mono-tabular text-[10px] font-medium text-[#242321] dark:text-[#F4F1EC] flex items-center justify-between gap-0.5 truncate">
                  <span className="truncate">{hex}</span>
                  <Copy className="w-2.5 h-2.5 text-[#85817B] shrink-0" />
                </div>
                <div className="font-mono-tabular text-[9px] text-[#85817B] dark:text-[#A59F97] truncate">
                  {rgb.r},{rgb.g},{rgb.b}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}
