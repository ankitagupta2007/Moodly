import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Copy, Download, FolderPlus, Heart, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { downloadImageAsset } from '../lib/imageService';
import type { GalleryItem } from '../types/moodly';

interface ImageLightboxProps {
  item: GalleryItem | null;
  hasPrev: boolean;
  hasNext: boolean;
  saved: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleSave: (item: GalleryItem) => void;
  onAddToBoard: (item: GalleryItem) => void;
}

export function ImageLightbox({
  item,
  hasPrev,
  hasNext,
  saved,
  onClose,
  onPrev,
  onNext,
  onToggleSave,
  onAddToBoard,
}: ImageLightboxProps) {
  const { showToast } = useToast();

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, hasPrev, hasNext, onClose, onPrev, onNext]);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      showToast({ type: 'success', title: `Copied ${hex}` });
    } catch {
      showToast({ type: 'info', title: hex });
    }
  };

  const handleDownload = async () => {
    if (!item) return;
    try {
      await downloadImageAsset(item.imageUrl, item.title);
      showToast({ type: 'success', title: 'Download started' });
    } catch {
      showToast({ type: 'error', title: 'Could not download this asset' });
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-8"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-5xl max-h-[90vh] rounded-2xl overflow-hidden bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-2xl grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Image Stage */}
            <div className="lg:col-span-7 bg-[#F3EFEA] dark:bg-[#141312] relative flex items-center justify-center min-h-[280px] max-h-[55vh] lg:max-h-[90vh] p-4">
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain rounded-xl"
              />

              {hasPrev && (
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-[#1D1B19]/90 text-[#242321] dark:text-[#F4F1EC] flex items-center justify-center shadow hover:scale-105 transition-transform cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {hasNext && (
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-[#1D1B19]/90 text-[#242321] dark:text-[#F4F1EC] flex items-center justify-center shadow hover:scale-105 transition-transform cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Detail Panel */}
            <div className="lg:col-span-5 p-6 flex flex-col justify-between overflow-y-auto max-h-[40vh] lg:max-h-[90vh]">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
                      {item.category}
                      {item.authorName ? ` · ${item.authorName}` : ''}
                    </p>
                    <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
                      {item.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close preview"
                    className="p-2 rounded-xl text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {item.description && (
                  <p className="text-sm text-[#5F5B56] dark:text-[#A59F97] leading-relaxed">
                    {item.description}
                  </p>
                )}

                {item.palette.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97] mb-2.5">
                      Color Extraction (click to copy)
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {item.palette.slice(0, 5).map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => handleCopyHex(hex)}
                          className="group text-left cursor-pointer"
                        >
                          <div
                            className="h-10 rounded-lg border border-[#EBE8E2] dark:border-[#2E2B27] mb-1 transition-transform group-hover:scale-105"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="font-mono-tabular text-[10px] text-[#85817B] dark:text-[#A59F97] flex items-center gap-0.5 truncate">
                            {hex}
                            <Copy className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 shrink-0" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {item.tags.length > 0 && (
                  <p className="text-xs text-[#85817B] dark:text-[#A59F97] leading-relaxed">
                    {item.tags.join(' · ')}
                  </p>
                )}
              </div>

              <div className="pt-6 mt-6 border-t border-[#EBE8E2] dark:border-[#2E2B27] flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleSave(item)}
                  className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    saved
                      ? 'bg-[#EAD8D5] dark:bg-[#3A2B29] text-[#242321] dark:text-[#F4F1EC]'
                      : 'border border-[#EBE8E2] dark:border-[#2E2B27] text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-current text-[#C5A6A0]' : ''}`} />
                  <span>{saved ? 'Saved' : 'Favorite'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddToBoard(item)}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Add to Board</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  aria-label="Download image"
                  className="px-3.5 py-2.5 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
