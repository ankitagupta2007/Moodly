import { useMemo, useState } from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { CategoryChip } from '../components/CategoryChip';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { MasonryGrid } from '../components/MasonryGrid';
import { SearchBar } from '../components/SearchBar';
import { useStudio } from '../context/StudioContext';
import { AESTHETIC_CATEGORIES } from '../data/curatedGallery';
import type { GalleryItem } from '../types/moodly';

interface GalleryPageProps {
  onOpenUpload: () => void;
  onPreviewImage: (item: GalleryItem) => void;
  onAddToBoard: (item: GalleryItem) => void;
}

export function GalleryPage({
  onOpenUpload,
  onPreviewImage,
  onAddToBoard,
}: GalleryPageProps) {
  const { loadingData, allGalleryImages, isFavorited, toggleFavorite } = useStudio();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [onlyUploads, setOnlyUploads] = useState(false);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allGalleryImages.filter((item) => {
      if (onlyUploads && !item.isUserUpload) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return [item.title, item.description || '', item.category, ...item.tags]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [allGalleryImages, category, query, onlyUploads]);

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <div>
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
            Curated &amp; Uploaded Archive
          </p>
          <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
            Aesthetic Gallery
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search gallery..."
            className="w-full sm:w-60"
          />
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full pb-1">
          {AESTHETIC_CATEGORIES.slice(0, 12).map((cat) => (
            <CategoryChip
              key={cat}
              label={cat}
              active={category === cat}
              onClick={() => setCategory(cat)}
            />
          ))}
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#262320] shrink-0">
          <button
            type="button"
            onClick={() => setOnlyUploads(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              !onlyUploads
                ? 'bg-white dark:bg-[#1D1B19] text-[#242321] dark:text-[#F4F1EC]'
                : 'text-[#85817B] dark:text-[#A59F97]'
            }`}
          >
            All Visuals
          </button>
          <button
            type="button"
            onClick={() => setOnlyUploads(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              onlyUploads
                ? 'bg-white dark:bg-[#1D1B19] text-[#242321] dark:text-[#F4F1EC]'
                : 'text-[#85817B] dark:text-[#A59F97]'
            }`}
          >
            My Uploads
          </button>
        </div>
      </div>

      {loadingData ? (
        <LoadingSkeleton count={8} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-6 h-6" />}
          title={onlyUploads ? 'No uploaded images yet' : 'No matching gallery images'}
          description={
            onlyUploads
              ? 'Upload photographs, typography clippings, or color studies from your device.'
              : 'Try another category or clear your search filter.'
          }
          actionLabel={onlyUploads ? 'Upload Your First Image' : 'Show All Images'}
          onAction={() => {
            if (onlyUploads) {
              onOpenUpload();
            } else {
              setCategory('All');
              setQuery('');
            }
          }}
        />
      ) : (
        <MasonryGrid
          items={items}
          isFavorited={isFavorited}
          onToggleSave={toggleFavorite}
          onPreview={onPreviewImage}
          onAddToBoard={onAddToBoard}
        />
      )}
    </div>
  );
}
