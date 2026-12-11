import React, { useState } from 'react';
import { ArrowRight, Copy, FolderPlus, Palette, Send, Sparkles } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';
import type { BoardElement, MoodBoard, MuseResponse } from '../types/moodly';

interface AIChatPanelProps {
  onSearchKeyword: (keyword: string) => void;
  onBoardCreated: (board: MoodBoard) => void;
}

const EXAMPLE_PROMPTS = [
  'I want a dreamy pink bedroom with vintage furniture, fairy lights, and a soft romantic atmosphere.',
  'An autumn Oxford library study with tweed textures, amber candlelight, and classical typography.',
  'Minimalist coastal villa in Mallorca with travertine stone, olive trees, and raw linen.',
  'Clean off-duty Parisian creative brand identity with ivory cashmere, espresso, and editorial serif.',
];

export function AIChatPanel({ onSearchKeyword, onBoardCreated }: AIChatPanelProps) {
  const { allGalleryImages, createBoard, savePalette } = useStudio();
  const { showToast } = useToast();

  const [prompt, setPrompt] = useState('');
  const [moodBias, setMoodBias] = useState('');
  const [loading, setLoading] = useState(false);
  const [creatingBoard, setCreatingBoard] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MuseResponse | null>(null);

  const handleAskMuse = async (customPrompt?: string) => {
    const query = (customPrompt ?? prompt).trim();
    if (!query) return;
    if (customPrompt) setPrompt(customPrompt);

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/muse/inspire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: query, moodBias }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Muse could not complete this request.');
      }
      setResult(data as MuseResponse);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Muse right now.';
      setError(msg);
      showToast({ type: 'error', title: 'Muse request failed', description: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleTurnIntoBoard = async () => {
    if (!result) return;
    setCreatingBoard(true);
    try {
      const hexColors = result.colorPalette.map((c) => c.hex);
      const canvasBg = hexColors[0] || '#FAF9F6';

      // Match curated gallery visuals that align with Muse's related categories or keywords
      const terms = [...result.relatedCategories, ...result.imageKeywords].map((t) =>
        t.toLowerCase()
      );
      const matchedImages = allGalleryImages
        .filter((img) =>
          terms.some(
            (term) =>
              img.category.toLowerCase().includes(term) ||
              img.title.toLowerCase().includes(term) ||
              img.tags.some((tag) => term.includes(tag.toLowerCase()))
          )
        )
        .slice(0, 2);

      const fallbackImages =
        matchedImages.length > 0 ? matchedImages : allGalleryImages.slice(0, 2);

      const elements: Array<
        Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'>
      > = [
        {
          type: 'heading',
          text: result.boardTitle,
          x: 70,
          y: 50,
          width: 460,
          height: 76,
          rotation: 0,
          zIndex: 5,
          color: '#242321',
          fontFamily: 'Cormorant Garamond',
          fontSize: 42,
        },
        {
          type: 'swatch',
          swatchColors: hexColors.slice(0, 5),
          x: 70,
          y: 145,
          width: 320,
          height: 92,
          rotation: 0,
          zIndex: 4,
        },
        {
          type: 'note',
          text: `${result.noteQuote}\n\nElements: ${result.recommendedVisualElements.slice(0, 3).join(', ')}`,
          x: 70,
          y: 265,
          width: 280,
          height: 185,
          rotation: -1,
          zIndex: 6,
          bgColor: hexColors[1] || '#EAD8D5',
          color: '#242321',
        },
        ...fallbackImages.map((img, i) => ({
          type: 'image' as const,
          imageUrl: img.imageUrl,
          caption: img.title,
          x: 420 + i * 280,
          y: 145 + i * 35,
          width: 250,
          height: 325,
          rotation: i === 0 ? 1 : -1.5,
          zIndex: 2 + i,
        })),
      ];

      const board = await createBoard(
        {
          title: result.boardTitle,
          description: result.aestheticInterpretation.slice(0, 480),
          coverImage: fallbackImages[0]?.imageUrl || '',
          theme: result.relatedCategories[0] || 'Minimalist',
          visibility: 'private',
          canvasBg,
        },
        elements
      );
      onBoardCreated(board);
    } finally {
      setCreatingBoard(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Prompt Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleAskMuse();
        }}
        className="rounded-3xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 md:p-8 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAD8D5] dark:bg-[#3A2B29] flex items-center justify-center text-[#242321] dark:text-[#F4F1EC]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
                Describe your aesthetic vision to Muse
              </h2>
              <p className="text-xs text-[#85817B] dark:text-[#A59F97]">
                Muse crafts a structured color palette, visual motifs, typography pairing, and board layout.
              </p>
            </div>
          </div>

          <select
            aria-label="Style direction"
            value={moodBias}
            onChange={(e) => setMoodBias(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-xs text-[#242321] dark:text-[#F4F1EC]"
          >
            <option value="">Any Aesthetic Direction</option>
            <option value="Editorial & Minimalist">Editorial &amp; Minimalist</option>
            <option value="Romantic & Soft Pastel">Romantic &amp; Soft Pastel</option>
            <option value="Heritage & Vintage Film">Heritage &amp; Vintage Film</option>
            <option value="Warm Organic & Earthy">Warm Organic &amp; Earthy</option>
          </select>
        </div>

        <textarea
          rows={3}
          maxLength={800}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., I want a dreamy pink bedroom with vintage furniture, fairy lights, and a soft romantic atmosphere."
          className="w-full p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] placeholder:text-[#85817B] focus:outline-none focus:border-[#C5A6A0] resize-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {EXAMPLE_PROMPTS.slice(0, 2).map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => void handleAskMuse(ex)}
                className="text-left px-3 py-1.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] text-xs text-[#5F5B56] dark:text-[#A59F97] truncate max-w-xs cursor-pointer"
              >
                Try: {ex.slice(0, 44)}...
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || prompt.trim().length < 3}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Composing Direction...' : 'Consult Muse'}</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-4 text-xs text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}
      </form>

      {/* Structured AI Output */}
      {loading && (
        <div className="rounded-3xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-8 space-y-4 animate-pulse">
          <div className="h-7 w-1/3 rounded bg-[#EFECE6] dark:bg-[#262320]" />
          <div className="h-4 w-2/3 rounded bg-[#EFECE6] dark:bg-[#262320]" />
          <div className="grid grid-cols-5 gap-3 pt-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-24 rounded-xl bg-[#EFECE6] dark:bg-[#262320]" />
            ))}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="rounded-3xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 md:p-8 space-y-8">
          {/* Header & Primary Action */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
                {result.relatedCategories.join(' · ')}
              </p>
              <h3 className="text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
                {result.boardTitle}
              </h3>
              <p className="text-sm text-[#5F5B56] dark:text-[#A59F97] leading-relaxed">
                {result.aestheticInterpretation}
              </p>
            </div>

            <button
              type="button"
              disabled={creatingBoard}
              onClick={handleTurnIntoBoard}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>{creatingBoard ? 'Creating Board...' : 'Turn into Mood Board'}</span>
            </button>
          </div>

          {/* Suggested Color Palette */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
                Suggested Color Palette
              </h4>
              <button
                type="button"
                onClick={() =>
                  savePalette({
                    name: result.boardTitle,
                    style: result.relatedCategories[0] || 'Neutral',
                    colors: result.colorPalette.map((c) => c.hex),
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:text-[#C5A6A0] cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Save to Color Studio</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {result.colorPalette.map((swatch, i) => (
                <button
                  key={`${swatch.hex}-${i}`}
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(swatch.hex);
                    showToast({ type: 'success', title: `Copied ${swatch.hex}` });
                  }}
                  className="text-left group cursor-pointer"
                >
                  <div
                    className="h-24 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] mb-2 transition-transform group-hover:scale-[1.02]"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-tabular text-xs font-medium text-[#242321] dark:text-[#F4F1EC]">
                      {swatch.hex}
                    </span>
                    <Copy className="w-3 h-3 text-[#85817B] opacity-0 group-hover:opacity-100" />
                  </div>
                  <p className="text-xs text-[#242321] dark:text-[#F4F1EC] truncate">
                    {swatch.name}
                  </p>
                  <p className="text-[11px] text-[#85817B] dark:text-[#A59F97] truncate">
                    {swatch.role}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Mood, Elements & Typography */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="space-y-2">
              <h4 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
                Atmosphere &amp; Mood
              </h4>
              <p className="text-sm text-[#5F5B56] dark:text-[#A59F97] leading-relaxed">
                {result.moodDescription}
              </p>
              <p className="text-sm italic font-serif-editorial text-[#242321] dark:text-[#F4F1EC] pt-2">
                “{result.noteQuote}”
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
                Visual Elements &amp; Textures
              </h4>
              <ul className="space-y-1.5 text-sm text-[#5F5B56] dark:text-[#A59F97]">
                {result.recommendedVisualElements.map((item, idx) => (
                  <li key={idx}>· {item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
                Typography Pairing
              </h4>
              <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC]">
                {result.typographySuggestions.headingFont} + {result.typographySuggestions.bodyFont}
              </p>
              <p className="text-sm text-[#5F5B56] dark:text-[#A59F97] leading-relaxed">
                {result.typographySuggestions.pairingRationale}
              </p>
            </div>
          </div>

          {/* Search Keywords (clearly labeled as discovery keywords, not image files) */}
          <div className="space-y-3 pt-2 border-t border-[#EBE8E2] dark:border-[#2E2B27]">
            <h4 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
              Image Discovery Keywords
            </h4>
            <p className="text-xs text-[#85817B] dark:text-[#A59F97]">
              Click any keyword to search matching references in Explore.
            </p>
            <div className="flex flex-wrap gap-2">
              {result.imageKeywords.map((kw, i) => (
                <button
                  key={`${kw}-${i}`}
                  type="button"
                  onClick={() => onSearchKeyword(kw)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
                >
                  <span>{kw}</span>
                  <ArrowRight className="w-3 h-3 text-[#C5A6A0]" />
                </button>
              ))}
            </div>
          </div>

          {/* Suggested Mood Board Structure */}
          <div className="space-y-3 pt-2 border-t border-[#EBE8E2] dark:border-[#2E2B27]">
            <h4 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
              Suggested Board Layout Structure
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.suggestedBoardStructure.map((step, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] space-y-1.5"
                >
                  <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
                    {step.zone} · {step.elementType}
                  </p>
                  <p className="text-sm text-[#242321] dark:text-[#F4F1EC] leading-relaxed">
                    {step.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
