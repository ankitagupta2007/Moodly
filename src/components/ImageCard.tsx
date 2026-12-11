import { useState } from 'react';
import { Expand, FolderPlus, Heart, ImageOff } from 'lucide-react';
import type { GalleryItem } from '../types/moodly';

interface ImageCardProps {
  item: GalleryItem;
  saved: boolean;
  onToggleSave: (item: GalleryItem) => void;
  onPreview: (item: GalleryItem) => void;
  onAddToBoard: (item: GalleryItem) => void;
}

export function ImageCard({
  item,
  saved,
  onToggleSave,
  onPreview,
  onAddToBoard,
}: ImageCardProps) {
  const [failed, setFailed] = useState(false);

  return (
    <article className="group break-inside-avoid rounded-2xl overflow-hidden bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative overflow-hidden bg-[#EFECE6] dark:bg-[#262320]">
        {failed ? (
          <div
            onClick={() => onPreview(item)}
            className="aspect-[3/4] w-full flex flex-col items-center justify-center p-6 text-center cursor-pointer bg-gradient-to-br from-[#EFECE6] to-[#EAD8D5] dark:from-[#262320] dark:to-[#3A2B29]"
          >
            <ImageOff className="w-7 h-7 text-[#85817B] mb-2" />
            <p className="font-serif-editorial text-lg text-[#242321] dark:text-[#F4F1EC]">
              {item.title}
            </p>
          </div>
        ) : (
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            onClick={() => onPreview(item)}
            className="w-full h-auto object-cover cursor-pointer transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}

        {/* Hover Overlay Controls */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3 pointer-events-none">
          <div className="flex items-center justify-between gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPreview(item);
              }}
              aria-label={`Quick preview ${item.title}`}
              className="w-9 h-9 rounded-xl bg-white/90 text-[#242321] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
            >
              <Expand className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(item);
              }}
              aria-label={saved ? `Remove ${item.title} from favorites` : `Save ${item.title}`}
              className={`h-9 px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                saved
                  ? 'bg-[#C5A6A0] text-[#141312]'
                  : 'bg-[#242321]/90 text-white hover:bg-[#242321]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          <div className="flex items-center justify-end pointer-events-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddToBoard(item);
              }}
              className="h-9 px-3 rounded-xl bg-white/95 text-[#242321] text-xs font-medium flex items-center gap-1.5 hover:bg-white transition-colors cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Add to board</span>
            </button>
          </div>
        </div>
      </div>

      {/* Card Caption — Clean unboxed metadata */}
      <div className="p-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onPreview(item)}
            className="text-left text-sm font-medium text-[#242321] dark:text-[#F4F1EC] hover:text-[#C5A6A0] transition-colors line-clamp-1 cursor-pointer"
          >
            {item.title}
          </button>
          <p className="text-xs text-[#85817B] dark:text-[#A59F97] mt-0.5 truncate">
            {item.category}
            {item.authorName ? ` · ${item.authorName}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleSave(item)}
          aria-label={saved ? 'Remove favorite' : 'Save favorite'}
          className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer md:hidden ${
            saved ? 'text-[#C5A6A0]' : 'text-[#85817B]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>
    </article>
  );
}
