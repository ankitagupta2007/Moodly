import { useMemo, useState } from 'react';
import { Shuffle, Sparkles } from 'lucide-react';
import { CategoryChip } from '../components/CategoryChip';
import { EmptyState } from '../components/EmptyState';
import { MasonryGrid } from '../components/MasonryGrid';
import { SearchBar } from '../components/SearchBar';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';
import { AESTHETIC_CATEGORIES } from '../data/curatedGallery';
import type { GalleryItem } from '../types/moodly';

interface ExplorePageProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onPreviewImage: (item: GalleryItem) => void;
  onAddToBoard: (item: GalleryItem) => void;
}

type SortMode = 'popular' | 'recent' | 'trending';

export function ExplorePage({
  searchQuery,
  onSearchChange,
  onPreviewImage,
  onAddToBoard,
}: ExplorePageProps) {
  const { allGalleryImages, isFavorited, toggleFavorite } = useStudio();
  const { showToast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [visibleCount, setVisibleCount] = useState(16);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allGalleryImages.filter((item) => {
      const catMatch =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase() ||
        item.tags.some((t) => t.toLowerCase() === selectedCategory.toLowerCase());
      if (!catMatch) return false;
      if (!q) return true;
      const hay = [item.title, item.description || '', item.category, ...item.tags]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    if (sortMode === 'recent') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (sortMode === 'trending') {
      return [...list].sort(
        (a, b) => (b.palette?.length || 0) + (b.popularity || 50) - ((a.palette?.length || 0) + (a.popularity || 50))
      );
    }
    return [...list].sort((a, b) => (b.popularity || 80) - (a.popularity || 80));
  }, [allGalleryImages, selectedCategory, searchQuery, sortMode]);

  const displayedItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  const handleRandomInspiration = () => {
    const pool = filteredItems.length > 0 ? filteredItems : allGalleryImages;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      onPreviewImage(pick);
      showToast({ type: 'info', title: `Random find: ${pick.title}` });
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <div>
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
            Visual Discovery Engine
          </p>
          <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
            Explore Aesthetics
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchBar
            value={searchQuery}
            onChange={(val) => {
              onSearchChange(val);
              setVisibleCount(16);
            }}
            placeholder="Filter by title, tag, or mood..."
            className="w-full sm:w-64"
          />
          <button
            type="button"
            onClick={handleRandomInspiration}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EAD8D5] dark:bg-[#3A2B29] text-[#242321] dark:text-[#F4F1EC] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random Inspiration</span>
          </button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {AESTHETIC_CATEGORIES.map((category) => (
            <CategoryChip
              key={category}
              label={category}
              active={selectedCategory === category}
              onClick={() => {
                setSelectedCategory(category);
                setVisibleCount(16);
              }}
            />
          ))}
        </div>

        {/* Sort Segmented Bar */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <p className="text-xs text-[#85817B] dark:text-[#A59F97] font-mono-tabular">
            Showing {displayedItems.length} of {filteredItems.length} visual studies
          </p>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#262320]">
            {(
              [
                { id: 'popular', label: 'Most Popular' },
                { id: 'trending', label: 'Trending' },
                { id: 'recent', label: 'Recently Added' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSortMode(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  sortMode === tab.id
                    ? 'bg-white dark:bg-[#1D1B19] text-[#242321] dark:text-[#F4F1EC] shadow-xs'
                    : 'text-[#85817B] dark:text-[#A59F97] hover:text-[#242321] dark:hover:text-[#F4F1EC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {displayedItems.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="w-6 h-6" />}
          title="No visuals match this filter"
          description="Try clearing your search keywords or switching to another aesthetic category."
          actionLabel="Reset Filters"
          onAction={() => {
            setSelectedCategory('All');
            onSearchChange('');
          }}
        />
      ) : (
        <>
          <MasonryGrid
            items={displayedItems}
            isFavorited={isFavorited}
            onToggleSave={toggleFavorite}
            onPreview={onPreviewImage}
            onAddToBoard={onAddToBoard}
          />
          {hasMore && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="px-6 py-2.5 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] bg-white dark:bg-[#1D1B19] text-sm font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] transition-colors cursor-pointer"
              >
                Load More Inspiration
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
