import { useState } from 'react';
import { Download, Globe, Lock, LogIn, LogOut, Monitor, Moon, Sun, Trash2 } from 'lucide-react';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { useAuth } from '../context/AuthContext';
import { useStudio } from '../context/StudioContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import type { BoardVisibility, ThemePreference } from '../types/moodly';

export function SettingsPanel() {
  const { user, settings, signInWithGoogle, logout, saveSettings } = useAuth();
  const { preference, setPreference } = useTheme();
  const { userBoards, favorites, palettes, clearLocalWorkspace } = useStudio();
  const { showToast } = useToast();

  const [defaultVisibility, setDefaultVisibility] = useState<BoardVisibility>(
    settings?.defaultVisibility || 'private'
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    settings?.notificationsEnabled ?? true
  );
  const [saving, setSaving] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSavePrefs = async (nextTheme?: ThemePreference) => {
    const themeToSave = nextTheme ?? preference;
    setSaving(true);
    try {
      await saveSettings({
        themePreference: themeToSave,
        defaultVisibility,
        notificationsEnabled,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportWorkspace = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      boards: userBoards,
      favorites,
      palettes,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'moodly-studio-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast({ type: 'success', title: 'Workspace backup downloaded' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Account */}
      <section className="rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 space-y-4">
        <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
          Account
        </h2>
        {user ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC]">
                Signed in as {user.displayName}
              </p>
              <p className="text-xs text-[#85817B] dark:text-[#A59F97]">
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-rose-400 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#85817B] dark:text-[#A59F97]">
              Sign in with Google to back up your mood boards, favorites, and palettes to the cloud.
            </p>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in with Google</span>
            </button>
          </div>
        )}
      </section>

      {/* Appearance */}
      <section className="rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 space-y-4">
        <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
          Theme Preferences
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = preference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPreference(opt.id);
                  void handleSavePrefs(opt.id);
                }}
                className={`p-3.5 rounded-xl border text-xs font-medium flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] border-transparent'
                    : 'bg-[#FAF9F6] dark:bg-[#141312] border-[#EBE8E2] dark:border-[#2E2B27] text-[#242321] dark:text-[#F4F1EC]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Privacy & Notifications */}
      <section className="rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 space-y-5">
        <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
          Privacy &amp; Notifications
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC]">
              Default Board Visibility
            </p>
            <p className="text-xs text-[#85817B] dark:text-[#A59F97]">
              Applied automatically when creating new mood boards.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#262320]">
            <button
              type="button"
              onClick={() => setDefaultVisibility('private')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                defaultVisibility === 'private'
                  ? 'bg-white dark:bg-[#1D1B19] text-[#242321] dark:text-[#F4F1EC]'
                  : 'text-[#85817B]'
              }`}
            >
              <Lock className="w-3 h-3" />
              <span>Private</span>
            </button>
            <button
              type="button"
              onClick={() => setDefaultVisibility('public')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                defaultVisibility === 'public'
                  ? 'bg-white dark:bg-[#1D1B19] text-[#242321] dark:text-[#F4F1EC]'
                  : 'text-[#85817B]'
              }`}
            >
              <Globe className="w-3 h-3" />
              <span>Public</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#EBE8E2] dark:border-[#2E2B27]">
          <div>
            <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC]">
              Curated Studio Digests
            </p>
            <p className="text-xs text-[#85817B] dark:text-[#A59F97]">
              Receive seasonal aesthetic updates and creative prompts.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={notificationsEnabled}
            onClick={() => setNotificationsEnabled((v) => !v)}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
              notificationsEnabled ? 'bg-[#C5A6A0]' : 'bg-[#D6D1C9] dark:bg-[#3A3530]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSavePrefs()}
            className="px-4 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium hover:opacity-90 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 space-y-4">
        <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
          Data Management
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportWorkspace}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Studio JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Local Cache</span>
          </button>
        </div>
      </section>

      <ConfirmationDialog
        open={confirmClear}
        title="Clear Local Studio Cache"
        description="This removes locally stored guest boards, favorites, and palettes from this browser. Cloud-synced items in your Google account are unaffected."
        confirmLabel="Clear Cache"
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearLocalWorkspace();
          setConfirmClear(false);
        }}
      />
    </div>
  );
}
