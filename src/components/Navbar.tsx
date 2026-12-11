import { Menu, Plus } from 'lucide-react';
import type { AppRoute } from '../types/moodly';

interface NavbarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenCreateBoard: () => void;
  onToggleMobileMenu: () => void;
}

const TOP_NAV_ITEMS: Array<{ route: AppRoute; label: string }> = [
  { route: 'discover', label: 'Discover' },
  { route: 'explore', label: 'Explore' },
  { route: 'boards', label: 'My Boards' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'favorites', label: 'Favorites' },
];

export function Navbar({
  activeRoute,
  onNavigate,
  onOpenCreateBoard,
  onToggleMobileMenu,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FAF9F6]/90 dark:bg-[#141312]/90 backdrop-blur-md border-b border-[#EBE8E2] dark:border-[#2E2B27] px-4 md:px-8 flex items-center justify-between gap-8">
      {/* Zone 1: Brand Wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="Open studio navigation"
          className="lg:hidden p-2 -ml-2 rounded-xl text-[#242321] dark:text-[#F4F1EC] hover:bg-[#EFECE6] dark:hover:bg-[#262320] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="font-serif-editorial text-2xl font-semibold tracking-tight text-[#242321] dark:text-[#F4F1EC] whitespace-nowrap shrink-0 cursor-pointer"
        >
          MOODLY
        </button>
      </div>

      {/* Zone 2: 5 Concise Single-Line Nav Links */}
      <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
        {TOP_NAV_ITEMS.map((item) => {
          const isActive =
            activeRoute === item.route || (item.route === 'boards' && activeRoute === 'editor');
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 cursor-pointer ${
                isActive
                  ? 'text-[#242321] dark:text-[#F4F1EC] border-[#C5A6A0]'
                  : 'text-[#85817B] dark:text-[#A59F97] border-transparent hover:text-[#242321] dark:hover:text-[#F4F1EC]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 Primary Action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenCreateBoard}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Board</span>
        </button>
      </div>
    </header>
  );
}
