import { Compass, Grid, Heart, LayoutGrid, Sparkles } from 'lucide-react';
import type { AppRoute } from '../types/moodly';

interface MobileNavigationProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const MOBILE_TABS: Array<{ route: AppRoute; label: string; icon: typeof Compass }> = [
  { route: 'discover', label: 'Discover', icon: Compass },
  { route: 'explore', label: 'Explore', icon: Grid },
  { route: 'boards', label: 'Boards', icon: LayoutGrid },
  { route: 'muse', label: 'Muse', icon: Sparkles },
  { route: 'favorites', label: 'Saved', icon: Heart },
];

export function MobileNavigation({ activeRoute, onNavigate }: MobileNavigationProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#FAF9F6]/95 dark:bg-[#141312]/95 backdrop-blur-md border-t border-[#EBE8E2] dark:border-[#2E2B27] flex items-center justify-around px-2"
    >
      {MOBILE_TABS.map((tab) => {
        const Icon = tab.icon;
        const active =
          activeRoute === tab.route || (tab.route === 'boards' && activeRoute === 'editor');
        return (
          <button
            key={tab.route}
            type="button"
            onClick={() => onNavigate(tab.route)}
            className={`flex flex-col items-center justify-center min-w-[56px] h-11 rounded-xl transition-colors cursor-pointer ${
              active
                ? 'text-[#242321] dark:text-[#F4F1EC]'
                : 'text-[#85817B] dark:text-[#A59F97]'
            }`}
          >
            <Icon className={`w-4 h-4 ${active ? 'stroke-[2.2]' : ''}`} />
            <span className="text-[11px] font-medium mt-0.5 leading-none">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
