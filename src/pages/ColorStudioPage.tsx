import { useRef, useState } from 'react';
import { Check, Copy, Image as ImageIcon, Palette, Plus, RefreshCw, Upload } from 'lucide-react';
import { CategoryChip } from '../components/CategoryChip';
import { ColorPaletteCard } from '../components/ColorPaletteCard';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';
import { PALETTE_STYLE_PRESETS } from '../data/curatedGallery';
import { hexToRgb, processImageUpload } from '../lib/imageService';
import type { ColorPalette, PaletteStyle } from '../types/moodly';

interface ColorStudioPageProps {
  onAddPaletteToBoard: (colors: string[], name: string) => void;
}

const STYLES: PaletteStyle[] = [
  'Pastel',
  'Neutral',
  'Earthy',
  'Vintage',
  'Monochrome',
  'Warm',
  'Cool',
  'Bold',
];

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = light - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function generateStyledPalette(seedHex: string, style: PaletteStyle): string[] {
  const { r, g, b } = hexToRgb(seedHex);
  const { h, s } = rgbToHsl(r, g, b);

  switch (style) {
    case 'Pastel':
      return [
        hslToHex(h, Math.min(35, s), 96),
        hslToHex(h, Math.min(48, Math.max(25, s)), 86),
        hslToHex(h + 18, 42, 76),
        hslToHex(h - 24, 30, 62),
        hslToHex(h, 18, 32),
      ];
    case 'Neutral':
      return [
        '#FAF9F6',
        hslToHex(h, 12, 88),
        hslToHex(h, 14, 74),
        hslToHex(h, 10, 48),
        hslToHex(h, 12, 16),
      ];
    case 'Earthy':
      return [
        hslToHex(38, 32, 93),
        hslToHex(32, 34, 72),
        hslToHex(95, 22, 52),
        hslToHex(20, 40, 44),
        hslToHex(28, 25, 22),
      ];
    case 'Vintage':
      return [
        hslToHex(42, 38, 92),
        hslToHex(h, 28, 76),
        hslToHex(h + 150, 24, 62),
        hslToHex(h + 18, 38, 46),
        hslToHex(30, 22, 22),
      ];
    case 'Monochrome':
      return [
        hslToHex(h, 8, 97),
        hslToHex(h, 10, 82),
        hslToHex(h, 10, 58),
        hslToHex(h, 10, 34),
        hslToHex(h, 12, 12),
      ];
    case 'Warm':
      return [
        hslToHex(38, 55, 95),
        hslToHex(35, 58, 82),
        hslToHex(28, 56, 64),
        hslToHex(18, 48, 45),
        hslToHex(22, 38, 20),
      ];
    case 'Cool':
      return [
        hslToHex(205, 32, 95),
        hslToHex(205, 34, 82),
        hslToHex(210, 36, 62),
        hslToHex(215, 28, 42),
        hslToHex(216, 32, 18),
      ];
    case 'Bold':
      return [
        '#FAF9F6',
        hslToHex(h, 70, 62),
        hslToHex(h + 140, 58, 45),
        hslToHex(h + 220, 48, 32),
        '#141312',
      ];
  }
}

export function ColorStudioPage({ onAddPaletteToBoard }: ColorStudioPageProps) {
  const { palettes, savePalette, deletePalette } = useStudio();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [seedColor, setSeedColor] = useState('#C5A6A0');
  const [selectedStyle, setSelectedStyle] = useState<PaletteStyle>('Pastel');
  const [activeColors, setActiveColors] = useState<string[]>(() =>
    generateStyledPalette('#C5A6A0', 'Pastel')
  );
  const [paletteName, setPaletteName] = useState('Dusty Rose Atelier');
  const [filterStyle, setFilterStyle] = useState<string>('All');
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleStyleSelect = (style: PaletteStyle) => {
    setSelectedStyle(style);
    setActiveColors(generateStyledPalette(seedColor, style));
  };

  const handleSeedChange = (hex: string) => {
    setSeedColor(hex.toUpperCase());
    setActiveColors(generateStyledPalette(hex, selectedStyle));
  };

  const handleExtractFromFile = async (file: File) => {
    setExtracting(true);
    try {
      const processed = await processImageUpload(file);
      setActiveColors(processed.palette);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40);
      setPaletteName(cleanName || 'Extracted Image Palette');
      showToast({ type: 'success', title: 'Dominant colors extracted' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Extraction failed',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setExtracting(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast({ type: 'success', title: `Copied ${text}` });
    } catch {
      showToast({ type: 'info', title: text });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await savePalette({
        name: paletteName.trim() || `${selectedStyle} Study`,
        style: selectedStyle,
        colors: activeColors,
      });
    } finally {
      setSaving(false);
    }
  };

  const allPresetsAsPalettes: ColorPalette[] = PALETTE_STYLE_PRESETS.map((p) => ({
    id: p.id,
    userId: 'moodly',
    name: p.name,
    style: p.style,
    colors: p.colors,
    createdAt: '',
  }));

  const visibleSaved = palettes.filter(
    (p) => filterStyle === 'All' || p.style === filterStyle
  );
  const visiblePresets = allPresetsAsPalettes.filter(
    (p) => filterStyle === 'All' || p.style === filterStyle
  );

  return (
    <div className="space-y-12 pb-16">
      <div className="border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
          Harmony Generator &amp; Image Extractor
        </p>
        <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
          Color Palette Studio
        </h1>
      </div>

      {/* Studio Workbench */}
      <section className="rounded-3xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 md:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <label className="block text-xs font-medium text-[#85817B] dark:text-[#A59F97] mb-2">
                Seed Color &amp; Palette Name
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  aria-label="Pick seed color"
                  value={seedColor}
                  onChange={(e) => handleSeedChange(e.target.value)}
                  className="w-12 h-11 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] cursor-pointer bg-transparent p-0.5 shrink-0"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={paletteName}
                  onChange={(e) => setPaletteName(e.target.value)}
                  placeholder="Name your palette..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#85817B] dark:text-[#A59F97] mb-2">
                Harmony Style
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((style) => (
                  <CategoryChip
                    key={style}
                    label={style}
                    active={selectedStyle === style}
                    onClick={() => handleStyleSelect(style)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  const randomHex = hslToHex(Math.floor(Math.random() * 360), 48, 62);
                  handleSeedChange(randomHex);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Shuffle Tone</span>
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] cursor-pointer"
              >
                {extracting ? (
                  <ImageIcon className="w-3.5 h-3.5 animate-pulse" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[#C5A6A0]" />
                )}
                <span>{extracting ? 'Extracting...' : 'Extract from Image'}</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleExtractFromFile(file);
                }}
              />
            </div>
          </div>

          {/* Live Swatch Preview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-5 gap-3">
              {activeColors.map((hex, i) => {
                const rgb = hexToRgb(hex);
                return (
                  <div key={`${hex}-${i}`} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(hex)}
                      title={`Copy ${hex}`}
                      className="w-full h-36 sm:h-44 rounded-2xl border border-[#EBE8E2] dark:border-[#2E2B27] shadow-xs hover:scale-[1.02] transition-transform cursor-pointer"
                      style={{ backgroundColor: hex }}
                    />
                    <div className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(hex)}
                        className="w-full flex items-center justify-between text-xs font-mono-tabular font-medium text-[#242321] dark:text-[#F4F1EC] hover:text-[#C5A6A0] cursor-pointer"
                      >
                        <span className="truncate">{hex}</span>
                        <Copy className="w-3 h-3 shrink-0" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)}
                        className="w-full text-left text-[10px] font-mono-tabular text-[#85817B] dark:text-[#A59F97] hover:text-[#242321] dark:hover:text-[#F4F1EC] truncate cursor-pointer"
                      >
                        rgb({rgb.r}, {rgb.g}, {rgb.b})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => onAddPaletteToBoard(activeColors, paletteName)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Mood Board</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Palette'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Saved + Presets */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['All', ...STYLES] as const).map((st) => (
          <CategoryChip
            key={st}
            label={st}
            active={filterStyle === st}
            onClick={() => setFilterStyle(st)}
          />
        ))}
      </div>

      {/* Saved Palettes */}
      {visibleSaved.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#C5A6A0]" />
            <span>Your Saved Palettes</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {visibleSaved.map((p) => (
              <ColorPaletteCard
                key={p.id}
                palette={p}
                onAddToBoard={onAddPaletteToBoard}
                onDelete={deletePalette}
              />
            ))}
          </div>
        </section>
      )}

      {/* Curated Style Presets */}
      <section className="space-y-5">
        <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
          Curated Color Studies
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visiblePresets.map((p) => (
            <ColorPaletteCard
              key={p.id}
              palette={p}
              onAddToBoard={onAddPaletteToBoard}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
