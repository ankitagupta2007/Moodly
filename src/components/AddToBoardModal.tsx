import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Plus, X } from 'lucide-react';
import type { MoodBoard } from '../types/moodly';

interface AddToBoardModalProps {
  open: boolean;
  title: string;
  boards: MoodBoard[];
  onClose: () => void;
  onSelectBoard: (boardId: string) => Promise<void>;
  onCreateNewBoard: (name: string) => Promise<void>;
}

export function AddToBoardModal({
  open,
  title,
  boards,
  onClose,
  onSelectBoard,
  onCreateNewBoard,
}: AddToBoardModalProps) {
  const [newName, setNewName] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-to-board-title"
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
            className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-xl p-6"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2
                  id="add-to-board-title"
                  className="text-xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]"
                >
                  Add to Mood Board
                </h2>
                <p className="text-xs text-[#85817B] dark:text-[#A59F97] mt-0.5 truncate max-w-xs">
                  {title}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-1.5 rounded-lg text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto mb-4 pr-1">
              {boards.length === 0 ? (
                <p className="text-xs text-[#85817B] dark:text-[#A59F97] py-4 text-center">
                  No personal boards yet. Create one below.
                </p>
              ) : (
                boards.map((board) => (
                  <button
                    key={board.id}
                    type="button"
                    disabled={busyId !== null}
                    onClick={async () => {
                      setBusyId(board.id);
                      try {
                        await onSelectBoard(board.id);
                        onClose();
                      } finally {
                        setBusyId(null);
                      }
                    }}
                    className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] bg-[#FAF9F6] dark:bg-[#141312] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-lg overflow-hidden shrink-0"
                        style={{ backgroundColor: board.canvasBg }}
                      >
                        {board.coverImage && (
                          <img
                            src={board.coverImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] truncate">
                          {board.title}
                        </p>
                        <p className="text-xs text-[#85817B] dark:text-[#A59F97] font-mono-tabular">
                          {board.elementCount} items
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#C5A6A0] shrink-0">
                      {busyId === board.id ? <Check className="w-4 h-4" /> : 'Add'}
                    </span>
                  </button>
                ))
              )}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newName.trim()) return;
                setBusyId('new');
                try {
                  await onCreateNewBoard(newName.trim());
                  setNewName('');
                  onClose();
                } finally {
                  setBusyId(null);
                }
              }}
              className="pt-3 border-t border-[#EBE8E2] dark:border-[#2E2B27] flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={80}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="New board title..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-xs text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0]"
              />
              <button
                type="submit"
                disabled={!newName.trim() || busyId !== null}
                className="px-3.5 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create & Add</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
