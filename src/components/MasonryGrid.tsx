import type { GalleryItem } from '../types/moodly';
import { ImageCard } from './ImageCard';

interface MasonryGridProps {
  items: GalleryItem[];
  isFavorited: (imageId: string) => boolean;
  onToggleSave: (item: GalleryItem) => void;
  onPreview: (item: GalleryItem) => void;
  onAddToBoard: (item: GalleryItem) => void;
}

export function MasonryGrid({
  items,
  isFavorited,
  onToggleSave,
  onPreview,
  onAddToBoard,
}: MasonryGridProps) {
  return (
    <div className="columns-2 md:columns-3 xl:columns-4 gap-4 md:gap-5 space-y-4 md:space-y-5">
      {items.map((item) => (
        <ImageCard
          key={item.id}
          item={item}
          saved={isFavorited(item.id)}
          onToggleSave={onToggleSave}
          onPreview={onPreview}
          onAddToBoard={onAddToBoard}
        />
      ))}
    </div>
  );
}
