import { useState } from 'react';
import { Copy, Edit3, Globe, Lock, MoreHorizontal, Trash2 } from 'lucide-react';
import type { MoodBoard } from '../types/moodly';

interface MoodBoardCardProps {
  board: MoodBoard;
  onOpen: (board: MoodBoard) => void;
  onEdit?: (board: MoodBoard) => void;
  onDuplicate: (board: MoodBoard) => void;
  onDelete?: (board: MoodBoard) => void;
  readonly?: boolean;
}

export function MoodBoardCard({
  board,
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
  readonly = false,
}: MoodBoardCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const formattedDate = (() => {
    try {
      return new Date(board.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Recently';
    }
  })();

  return (
    <article className="group relative rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
      <div
        onClick={() => onOpen(board)}
        className="aspect-[4/3] w-full overflow-hidden cursor-pointer relative"
        style={{ backgroundColor: board.canvasBg || '#EFECE6' }}
      >
        {board.coverImage && !imgFailed ? (
          <img
            src={board.coverImage}
            alt={board.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <span className="font-serif-editorial italic text-2xl text-[#242321]/70 dark:text-[#242321]">
              {board.title}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
          <span className="text-xs font-medium text-white">
            {readonly ? 'Preview Canvas →' : 'Open Canvas Editor →'}
          </span>
        </div>
      </div>

      <div className="p-4 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpen(board)}
            className="text-left font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC] hover:text-[#C5A6A0] transition-colors truncate block w-full cursor-pointer"
          >
            {board.title}
          </button>
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-[#85817B] dark:text-[#A59F97] mt-1 font-mono-tabular">
            <span>{board.elementCount} elements</span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              {board.visibility === 'public' ? (
                <Globe className="w-3 h-3" />
              ) : (
                <Lock className="w-3 h-3" />
              )}
              {board.visibility === 'public' ? 'Public' : 'Private'}
            </span>
          </div>
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={`Actions for ${board.title}`}
            className="p-1.5 rounded-lg text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <>
              <div
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 z-10"
              />
              <div className="absolute right-0 bottom-8 z-20 w-44 rounded-xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-lg py-1.5 text-xs">
                {!readonly && onEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(board);
                    }}
                    className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDuplicate(board);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{readonly ? 'Clone to My Boards' : 'Duplicate Board'}</span>
                </button>
                {!readonly && onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(board);
                    }}
                    className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Board</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
