import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, Lock, X } from 'lucide-react';
import { AESTHETIC_CATEGORIES, CURATED_GALLERY_ITEMS } from '../data/curatedGallery';
import type { BoardVisibility, MoodBoard } from '../types/moodly';

interface CreateBoardDialogProps {
  open: boolean;
  editingBoard?: MoodBoard | null;
  defaultVisibility?: BoardVisibility;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    coverImage: string;
    theme: string;
    visibility: BoardVisibility;
    canvasBg: string;
  }) => Promise<void>;
}

const CANVAS_BACKGROUNDS = [
  { label: 'Warm Alabaster', hex: '#FAF9F6' },
  { label: 'Soft Blush', hex: '#F9F3F2' },
  { label: 'Warm Linen', hex: '#E9E1D6' },
  { label: 'Sage Mist', hex: '#EDF0EA' },
  { label: 'Deep Espresso', hex: '#1E1B18' },
];

export function CreateBoardDialog({
  open,
  editingBoard,
  defaultVisibility = 'private',
  onClose,
  onSubmit,
}: CreateBoardDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [theme, setTheme] = useState('Minimalist');
  const [visibility, setVisibility] = useState<BoardVisibility>(defaultVisibility);
  const [coverImage, setCoverImage] = useState(CURATED_GALLERY_ITEMS[0].imageUrl);
  const [canvasBg, setCanvasBg] = useState('#FAF9F6');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingBoard) {
      setTitle(editingBoard.title);
      setDescription(editingBoard.description || '');
      setTheme(editingBoard.theme || 'Minimalist');
      setVisibility(editingBoard.visibility);
      setCoverImage(editingBoard.coverImage || CURATED_GALLERY_ITEMS[0].imageUrl);
      setCanvasBg(editingBoard.canvasBg || '#FAF9F6');
    } else {
      setTitle('');
      setDescription('');
      setTheme('Minimalist');
      setVisibility(defaultVisibility);
      setCoverImage(CURATED_GALLERY_ITEMS[1].imageUrl);
      setCanvasBg('#FAF9F6');
    }
  }, [open, editingBoard, defaultVisibility]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        coverImage,
        theme,
        visibility,
        canvasBg,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="board-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-xl p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2
                id="board-dialog-title"
                className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]"
              >
                {editingBoard ? 'Edit Mood Board' : 'Create Mood Board'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                  Board Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., My Dream Room, Autumn Editorial..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Notes on textures, silhouettes, lighting, or mood..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                    Aesthetic Theme
                  </label>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0]"
                  >
                    {AESTHETIC_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                    Visibility
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setVisibility('private')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                        visibility === 'private'
                          ? 'bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] border-transparent'
                          : 'bg-[#FAF9F6] dark:bg-[#141312] border-[#EBE8E2] dark:border-[#2E2B27] text-[#5F5B56] dark:text-[#A59F97]'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Private</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibility('public')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                        visibility === 'public'
                          ? 'bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] border-transparent'
                          : 'bg-[#FAF9F6] dark:bg-[#141312] border-[#EBE8E2] dark:border-[#2E2B27] text-[#5F5B56] dark:text-[#A59F97]'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Public</span>
                    </button>
                  </div>
                </div>
              </div>

              {!editingBoard && (
                <div>
                  <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-2">
                    Canvas Surface Tone
                  </label>
                  <div className="flex items-center gap-2.5">
                    {CANVAS_BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.hex}
                        type="button"
                        onClick={() => setCanvasBg(bg.hex)}
                        title={bg.label}
                        aria-label={bg.label}
                        className={`w-8 h-8 rounded-full border transition-transform cursor-pointer ${
                          canvasBg === bg.hex
                            ? 'ring-2 ring-[#C5A6A0] ring-offset-2 dark:ring-offset-[#1D1B19] scale-110'
                            : 'border-[#EBE8E2] dark:border-[#2E2B27]'
                        }`}
                        style={{ backgroundColor: bg.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-2">
                  Cover Image
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {CURATED_GALLERY_ITEMS.slice(0, 6).map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setCoverImage(img.imageUrl)}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        coverImage === img.imageUrl
                          ? 'border-[#C5A6A0] scale-105'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.imageUrl}
                        alt={img.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium border border-[#EBE8E2] dark:border-[#2E2B27] text-[#242321] dark:text-[#F4F1EC] hover:bg-[#FAF9F6] dark:hover:bg-[#262320] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !title.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                >
                  {submitting
                    ? 'Saving...'
                    : editingBoard
                    ? 'Save Changes'
                    : 'Create & Open Canvas'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
