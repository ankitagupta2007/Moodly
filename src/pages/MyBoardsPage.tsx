import { useState } from 'react';
import { LayoutGrid, Plus, Sparkles } from 'lucide-react';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { EmptyState } from '../components/EmptyState';
import { MoodBoardCard } from '../components/MoodBoardCard';
import { useStudio } from '../context/StudioContext';
import type { AppRoute, MoodBoard } from '../types/moodly';

interface MyBoardsPageProps {
  onOpenBoard: (board: MoodBoard) => void;
  onOpenCreateBoard: () => void;
  onEditBoard: (board: MoodBoard) => void;
  onDuplicateBoard: (board: MoodBoard) => void;
  onNavigate: (route: AppRoute) => void;
}

export function MyBoardsPage({
  onOpenBoard,
  onOpenCreateBoard,
  onEditBoard,
  onDuplicateBoard,
  onNavigate,
}: MyBoardsPageProps) {
  const { userBoards, curatedBoards, deleteBoard } = useStudio();
  const [boardToDelete, setBoardToDelete] = useState<MoodBoard | null>(null);

  return (
    <div className="space-y-12 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <div>
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
            Personal Creative Spaces · {userBoards.length} Boards
          </p>
          <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
            My Mood Boards
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('muse')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] bg-white dark:bg-[#1D1B19] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A6A0]" />
            <span>Generate with Muse</span>
          </button>
          <button
            type="button"
            onClick={onOpenCreateBoard}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Mood Board</span>
          </button>
        </div>
      </div>

      {/* Personal Boards */}
      {userBoards.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid className="w-6 h-6" />}
          title="Your canvas awaits"
          description="Create your first mood board to arrange imagery, color swatches, sticky notes, and typography — or clone one of the curated templates below."
          actionLabel="Create Mood Board"
          onAction={onOpenCreateBoard}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {userBoards.map((board) => (
            <MoodBoardCard
              key={board.id}
              board={board}
              onOpen={onOpenBoard}
              onEdit={onEditBoard}
              onDuplicate={onDuplicateBoard}
              onDelete={(b) => setBoardToDelete(b)}
            />
          ))}
        </div>
      )}

      {/* Curated Starter Templates */}
      <section className="space-y-6 pt-4">
        <div className="border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-4">
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
            8 Curated Collections · Preview or Clone
          </p>
          <h2 className="text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
            Starter Templates
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {curatedBoards.map(({ board }) => (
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

      <ConfirmationDialog
        open={Boolean(boardToDelete)}
        title="Delete Mood Board"
        description={`Are you sure you want to delete "${boardToDelete?.title}"? All elements arranged on its canvas will be permanently removed.`}
        confirmLabel="Delete Board"
        destructive
        onCancel={() => setBoardToDelete(null)}
        onConfirm={async () => {
          if (boardToDelete) {
            await deleteBoard(boardToDelete.id);
            setBoardToDelete(null);
          }
        }}
      />
    </div>
  );
}
