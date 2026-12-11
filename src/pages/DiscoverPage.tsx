import { ArrowRight, Compass, LayoutGrid, Plus, Sparkles } from 'lucide-react';
import { MasonryGrid } from '../components/MasonryGrid';
import { MoodBoardCard } from '../components/MoodBoardCard';
import { useStudio } from '../context/StudioContext';
import { GENERATED_IMAGES } from '../data/curatedGallery';
import type { AppRoute, GalleryItem, MoodBoard } from '../types/moodly';

interface DiscoverPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenCreateBoard: () => void;
  onOpenBoard: (board: MoodBoard) => void;
  onDuplicateBoard: (board: MoodBoard) => void;
  onPreviewImage: (item: GalleryItem) => void;
  onAddToBoard: (item: GalleryItem) => void;
}

export function DiscoverPage({
  onNavigate,
  onOpenCreateBoard,
  onOpenBoard,
  onDuplicateBoard,
  onPreviewImage,
  onAddToBoard,
}: DiscoverPageProps) {
  const { curatedBoards, publicBoards, allGalleryImages, isFavorited, toggleFavorite } = useStudio();

  const featuredCurated = curatedBoards.slice(0, 4);
  const trendingBoards = [
    ...publicBoards.slice(0, 2),
    ...curatedBoards.slice(4, 8).map((c) => c.board),
  ].slice(0, 4);

  const masonryItems = allGalleryImages.slice(0, 12);

  return (
    <div className="space-y-14 pb-16">
      {/* Editorial Split Hero */}
      <section className="rounded-3xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 md:p-12 lg:p-14 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wider text-[#85817B] dark:text-[#A59F97]">
              Visual Mood Board &amp; Aesthetic Studio
            </p>
            <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] font-serif-editorial font-semibold leading-[1.06] text-[#242321] dark:text-[#F4F1EC] text-balance">
              Collect the things that feel like you.
            </h1>
            <p className="text-base text-[#5F5B56] dark:text-[#A59F97] leading-relaxed max-w-lg">
              Your inspiration, your colors, your world. Create visual spaces that tell your story.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Inspiration</span>
              </button>
              <button
                type="button"
                onClick={onOpenCreateBoard}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] bg-[#FAF9F6] dark:bg-[#141312] text-[#242321] dark:text-[#F4F1EC] text-sm font-medium hover:border-[#C5A6A0] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create a Mood Board</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] lg:min-h-[440px] relative bg-[#EFECE6] dark:bg-[#262320]">
            <img
              src={GENERATED_IMAGES.heroAtelier}
              alt="MOODLY sunlit studio desk with mood board, swatches, and espresso"
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          </div>
        </div>

        {/* Full-Width Studio Guide Strip below Hero Split */}
        <div className="border-t border-[#EBE8E2] dark:border-[#2E2B27] px-6 md:px-12 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6 bg-[#FAF9F6]/60 dark:bg-[#141312]/50">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="text-left group cursor-pointer"
          >
            <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">01 · Curate</p>
            <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] group-hover:text-[#C5A6A0] transition-colors mt-0.5">
              20 aesthetic movements &amp; upload tools
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('boards')}
            className="text-left group cursor-pointer"
          >
            <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">02 · Compose</p>
            <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] group-hover:text-[#C5A6A0] transition-colors mt-0.5">
              Freeform drag, resize, rotate &amp; swatch canvas
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('muse')}
            className="text-left group cursor-pointer"
          >
            <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">03 · Direct with Muse</p>
            <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] group-hover:text-[#C5A6A0] transition-colors mt-0.5">
              Turn aesthetic ideas into structured boards
            </p>
          </button>
        </div>
      </section>

      {/* Featured Aesthetic Collections */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-4">
          <div>
            <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
              Editorial Selections
            </p>
            <h2 className="text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
              Featured Aesthetic Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('boards')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#242321] dark:text-[#F4F1EC] hover:text-[#C5A6A0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>View All Boards</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {featuredCurated.map(({ board }) => (
            <MoodBoardCard
              key={board.id}
              board={board}
              readonly
              onOpen={onOpenBoard}
              onDuplicate={onDuplicateBoard}
            />
          ))}
        </div>
      </section>

      {/* Trending Mood Boards */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-4">
          <div>
            <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
              Community &amp; Archive
            </p>
            <h2 className="text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
              Trending Mood Boards
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('muse')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#242321] dark:text-[#F4F1EC] hover:text-[#C5A6A0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask Muse AI</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {trendingBoards.map((board) => (
            <MoodBoardCard
              key={board.id}
              board={board}
              readonly
              onOpen={onOpenBoard}
              onDuplicate={onDuplicateBoard}
            />
          ))}
        </div>
      </section>

      {/* Curated Visual Gallery */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-4">
          <div>
            <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
              Visual Discovery Feed
            </p>
            <h2 className="text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
              Curated Visual Gallery
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#242321] dark:text-[#F4F1EC] hover:text-[#C5A6A0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Full Gallery</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <MasonryGrid
          items={masonryItems}
          isFavorited={isFavorited}
          onToggleSave={toggleFavorite}
          onPreview={onPreviewImage}
          onAddToBoard={onAddToBoard}
        />
      </section>
    </div>
  );
}
