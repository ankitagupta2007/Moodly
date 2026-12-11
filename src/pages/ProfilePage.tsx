import { Settings } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { MoodBoardCard } from '../components/MoodBoardCard';
import { ProfileCard } from '../components/ProfileCard';
import { useStudio } from '../context/StudioContext';
import type { AppRoute, MoodBoard } from '../types/moodly';

interface ProfilePageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenBoard: (board: MoodBoard) => void;
  onDuplicateBoard: (board: MoodBoard) => void;
}

export function ProfilePage({
  onNavigate,
  onOpenBoard,
  onDuplicateBoard,
}: ProfilePageProps) {
  const { userBoards, collections, favorites, palettes } = useStudio();
  const publicUserBoards = userBoards.filter((b) => b.visibility === 'public');

  return (
    <div className="space-y-10 pb-16">
      <div className="flex items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <div>
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
            Creative Identity
          </p>
          <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
            Creator Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Account Settings</span>
        </button>
      </div>

      <ProfileCard />

      {/* Summary Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Boards', value: userBoards.length },
          { label: 'Public Boards', value: publicUserBoards.length },
          { label: 'Saved Favorites', value: favorites.length },
          { label: 'Saved Palettes', value: palettes.length },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-5"
          >
            <p className="text-xs text-[#85817B] dark:text-[#A59F97]">{stat.label}</p>
            <p className="text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] font-mono-tabular mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Public Mood Boards */}
      <section className="space-y-5">
        <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
          Public Mood Boards
        </h2>
        {publicUserBoards.length === 0 ? (
          <EmptyState
            icon={<Settings className="w-6 h-6" />}
            title="No public mood boards yet"
            description="Switch any of your boards to Public visibility in My Boards to showcase them on your profile."
            actionLabel="Manage My Boards"
            onAction={() => onNavigate('boards')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {publicUserBoards.map((board) => (
              <MoodBoardCard
                key={board.id}
                board={board}
                onOpen={onOpenBoard}
                onDuplicate={onDuplicateBoard}
              />
            ))}
          </div>
        )}
      </section>

      {/* Saved Collections */}
      {collections.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
            Saved Collections
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {collections.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onNavigate('favorites')}
                className="p-5 rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] text-left cursor-pointer"
              >
                <p className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
                  {c.name}
                </p>
                <p className="text-xs text-[#85817B] dark:text-[#A59F97] mt-1 font-mono-tabular">
                  {favorites.filter((f) => f.collectionId === c.id).length} items
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
