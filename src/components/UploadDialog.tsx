import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, Lock, Upload, X } from 'lucide-react';
import { AESTHETIC_CATEGORIES } from '../data/curatedGallery';
import { processImageUpload, type ProcessedImageResult } from '../lib/imageService';
import type { BoardVisibility, MoodBoard } from '../types/moodly';

interface UploadDialogProps {
  open: boolean;
  boards: MoodBoard[];
  onClose: () => void;
  onUpload: (data: {
    imageUrl: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    aspectRatio: ProcessedImageResult['aspectRatio'];
    palette: string[];
    visibility: BoardVisibility;
    targetBoardId?: string;
  }) => Promise<void>;
}

export function UploadDialog({ open, boards, onClose, onUpload }: UploadDialogProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [processed, setProcessed] = useState<ProcessedImageResult | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Photography');
  const [tagsText, setTagsText] = useState('');
  const [visibility, setVisibility] = useState<BoardVisibility>('private');
  const [targetBoardId, setTargetBoardId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setProcessed(null);
    setTitle('');
    setDescription('');
    setCategory('Photography');
    setTagsText('');
    setVisibility('private');
    setTargetBoardId('');
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = async (file: File) => {
    setError(null);
    setProcessing(true);
    try {
      const result = await processImageUpload(file);
      setProcessed(result);
      if (!title) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        setTitle(cleanName.slice(0, 80) || 'Uploaded Study');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processed || !title.trim()) return;
    setSubmitting(true);
    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 10);

      await onUpload({
        imageUrl: processed.dataUrl,
        title: title.trim(),
        description: description.trim(),
        category,
        tags,
        aspectRatio: processed.aspectRatio,
        palette: processed.palette,
        visibility,
        targetBoardId: targetBoardId || undefined,
      });
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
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
          aria-labelledby="upload-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-xl p-6"
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2
                id="upload-dialog-title"
                className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]"
              >
                Upload Inspiration
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close upload dialog"
                className="p-1.5 rounded-lg text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!processed ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) void handleFile(file);
                  }}
                  onClick={() => inputRef.current?.click()}
                  className="border-2 border-dashed border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] rounded-2xl p-10 text-center cursor-pointer transition-colors bg-[#FAF9F6] dark:bg-[#141312]"
                >
                  <Upload className="w-8 h-8 text-[#C5A6A0] mx-auto mb-3" />
                  <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC]">
                    {processing ? 'Optimizing image & extracting palette...' : 'Drop an image here, or click to browse'}
                  </p>
                  <p className="text-xs text-[#85817B] dark:text-[#A59F97] mt-1">
                    JPG, PNG, WebP, GIF or SVG up to 10 MB
                  </p>
                  <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleFile(file);
                    }}
                  />
                </div>
              ) : (
                <div className="rounded-2xl overflow-hidden bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] p-3 space-y-3">
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#EFECE6] dark:bg-[#262320]">
                    <img
                      src={processed.dataUrl}
                      alt="Upload preview"
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setProcessed(null)}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#85817B] dark:text-[#A59F97]">
                      Extracted Palette
                    </span>
                    <div className="flex items-center gap-1.5">
                      {processed.palette.map((hex) => (
                        <span
                          key={hex}
                          title={hex}
                          className="w-5 h-5 rounded-full border border-[#EBE8E2] dark:border-[#2E2B27]"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs text-rose-700 dark:text-rose-400">{error}</p>
              )}

              <div>
                <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give this inspiration a title"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC]"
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
                      className={`py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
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
                      className={`py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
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

              <div>
                <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="linen, warm light, vintage, ceramic"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0]"
                />
              </div>

              {boards.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[#5F5B56] dark:text-[#A59F97] mb-1.5">
                    Also pin to Mood Board (optional)
                  </label>
                  <select
                    value={targetBoardId}
                    onChange={(e) => setTargetBoardId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC]"
                  >
                    <option value="">Gallery only</option>
                    {boards.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium border border-[#EBE8E2] dark:border-[#2E2B27] text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!processed || !title.trim() || submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Uploading...' : 'Save Image'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
