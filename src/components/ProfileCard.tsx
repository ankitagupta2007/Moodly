import React, { useRef, useState } from 'react';
import { Camera, Edit3, LogIn, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { processImageUpload } from '../lib/imageService';

export function ProfileCard() {
  const { user, profile, signInWithGoogle, saveProfile } = useAuth();
  const { showToast } = useToast();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '');
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setDisplayName(profile?.displayName || user?.displayName || 'Moodly Creator');
    setUsername(profile?.username || 'creator');
    setBio(profile?.bio || '');
    setAvatar(profile?.avatar || '');
    setEditing(true);
  };

  const handleAvatarUpload = async (file: File) => {
    try {
      const processed = await processImageUpload(file);
      setAvatar(processed.dataUrl);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Invalid avatar image',
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !username.trim()) return;
    setSaving(true);
    try {
      await saveProfile({
        displayName: displayName.trim(),
        username: username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, ''),
        bio: bio.trim(),
        avatar,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-[#EAD8D5] dark:bg-[#3A2B29] flex items-center justify-center text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] shrink-0">
            M
          </div>
          <div>
            <h2 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
              Guest Creative Studio
            </h2>
            <p className="text-sm text-[#85817B] dark:text-[#A59F97] mt-1 max-w-md">
              Your mood boards and palettes are currently saved in this browser. Sign in with Google to create a personal creator profile and sync across devices.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign in with Google</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-6 md:p-8">
      {!editing ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {profile?.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover border border-[#EBE8E2] dark:border-[#2E2B27] shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#EAD8D5] dark:bg-[#3A2B29] flex items-center justify-center text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] shrink-0">
                {(profile?.displayName || 'M')[0]}
              </div>
            )}

            <div>
              <h2 className="text-3xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC]">
                {profile?.displayName}
              </h2>
              <p className="text-xs font-mono-tabular text-[#85817B] dark:text-[#A59F97] mt-0.5">
                @{profile?.username}
              </p>
              {profile?.bio && (
                <p className="text-sm text-[#5F5B56] dark:text-[#A59F97] mt-2 max-w-xl leading-relaxed">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={startEdit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] hover:border-[#C5A6A0] self-start sm:self-center cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-editorial text-2xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
              Edit Creator Profile
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              aria-label="Cancel profile edit"
              className="p-1.5 rounded-lg text-[#85817B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            {avatar ? (
              <img
                src={avatar}
                alt="Avatar preview"
                className="w-16 h-16 rounded-full object-cover border border-[#EBE8E2]"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#EAD8D5] flex items-center justify-center text-xl font-serif-editorial">
                {(displayName || 'M')[0]}
              </div>
            )}
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium text-[#242321] dark:text-[#F4F1EC] cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Change Avatar</span>
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleAvatarUpload(file);
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#85817B] mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#85817B] mb-1">
                Username
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#85817B] mb-1">
              Short Bio
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
