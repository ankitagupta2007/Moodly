import {
  Bookmark,
  Compass,
  Grid,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Moon,
  Palette,
  Settings,
  Sparkles,
  Sun,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { AppRoute } from '../types/moodly';
import { SearchBar } from './SearchBar';

interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenUpload: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const STUDIO_NAV: Array<{ route: AppRoute; label: string; icon: typeof Compass }> = [
  { route: 'discover', label: 'Discover', icon: Compass },
  { route: 'explore', label: 'Explore Aesthetics', icon: Grid },
  { route: 'boards', label: 'My Mood Boards', icon: LayoutGrid },
  { route: 'gallery', label: 'Aesthetic Gallery', icon: ImageIcon },
  { route: 'colors', label: 'Color Studio', icon: Palette },
  { route: 'muse', label: 'Muse AI Assistant', icon: Sparkles },
  { route: 'favorites', label: 'Favorites', icon: Heart },
];

const ACCOUNT_NAV: Array<{ route: AppRoute; label: string; icon: typeof UserIcon }> = [
  { route: 'profile', label: 'Profile', icon: UserIcon },
  { route: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeRoute,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenUpload,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { user, profile, signInWithGoogle } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex flex-col h-full justify-between p-4 gap-6 bg-[#FAF9F6] dark:bg-[#141312] border-r border-[#EBE8E2] dark:border-[#2E2B27]">
      <div className="space-y-5 overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between lg:hidden pb-2 border-b border-[#EBE8E2] dark:border-[#2E2B27]">
          <span className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
            MOODLY
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="p-1.5 rounded-lg text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search visuals..."
          onSubmit={() => handleNav('explore')}
        />

        <div className="space-y-1">
          <p className="px-3 text-xs font-medium text-[#85817B] dark:text-[#A59F97] mb-2">
            Creative Studio
          </p>
          {STUDIO_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              activeRoute === item.route || (item.route === 'boards' && activeRoute === 'editor');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EAD8D5]/70 dark:bg-[#3A2B29] text-[#242321] dark:text-[#F4F1EC]'
                    : 'text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#EFECE6] dark:hover:bg-[#262320] hover:text-[#242321] dark:hover:text-[#F4F1EC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#EBE8E2] dark:border-[#2E2B27] space-y-1">
          <button
            type="button"
            onClick={() => {
              onOpenUpload();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#242321] dark:text-[#F4F1EC] bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0 text-[#C5A6A0]" />
            <span>Upload Image</span>
          </button>
        </div>

        <div className="pt-2 border-t border-[#EBE8E2] dark:border-[#2E2B27] space-y-1">
          <p className="px-3 text-xs font-medium text-[#85817B] dark:text-[#A59F97] mb-2">
            Library & Account
          </p>
          {ACCOUNT_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EAD8D5]/70 dark:bg-[#3A2B29] text-[#242321] dark:text-[#F4F1EC]'
                    : 'text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#EFECE6] dark:hover:bg-[#262320] hover:text-[#242321] dark:hover:text-[#F4F1EC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-[#5F5B56] dark:text-[#A59F97] hover:bg-[#EFECE6] dark:hover:bg-[#262320] hover:text-[#242321] dark:hover:text-[#F4F1EC] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              {resolvedTheme === 'dark' ? (
                <Sun className="w-4 h-4 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" />
              )}
              <span>{resolvedTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Profile / Sign-In Card */}
      <div className="pt-3 border-t border-[#EBE8E2] dark:border-[#2E2B27]">
        {user ? (
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] hover:border-[#C5A6A0] transition-colors text-left cursor-pointer"
          >
            {profile?.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#EAD8D5] dark:bg-[#3A2B29] flex items-center justify-center text-sm font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] shrink-0">
                {(profile?.displayName || user.displayName || 'M')[0]}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] truncate">
                {profile?.displayName || user.displayName || 'Creator'}
              </p>
              <p className="text-xs text-[#85817B] dark:text-[#A59F97] truncate">
                @{profile?.username || 'studio'}
              </p>
            </div>
          </button>
        ) : (
          <div className="p-3 rounded-xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-[#85817B] dark:text-[#A59F97]">
              <Bookmark className="w-3.5 h-3.5 text-[#C5A6A0] shrink-0" />
              <span>Sync boards across devices</span>
            </div>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full py-2 px-3 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />
          <div className="relative z-10 w-72 max-w-[82vw] h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
