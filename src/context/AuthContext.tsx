import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  ensureUserDocuments,
  updateUserPrivateSettingsDoc,
  updateUserProfileDoc,
} from '../services/firestoreService';
import type { UserPrivateSettings, UserProfile } from '../types/moodly';
import { useTheme } from './ThemeContext';
import { useToast } from './ToastContext';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  settings: UserPrivateSettings | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (updates: { username: string; displayName: string; bio: string; avatar: string }) => Promise<void>;
  saveSettings: (updates: Pick<UserPrivateSettings, 'themePreference' | 'defaultVisibility' | 'notificationsEnabled'>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserPrivateSettings | null>(null);
  const { setPreference } = useTheme();
  const { showToast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        try {
          const { profile: p, settings: s } = await ensureUserDocuments({
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName,
            avatar: fbUser.photoURL,
          });
          setProfile(p);
          setSettings(s);
          if (s.themePreference) {
            setPreference(s.themePreference);
          }
        } catch (err) {
          console.error('Failed to initialize user profile:', err);
        }
      } else {
        setProfile(null);
        setSettings(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [setPreference]);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast({
        type: 'success',
        title: 'Signed in to MOODLY',
        description: 'Your boards, palettes, and favorites now sync to your studio.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast({ type: 'error', title: 'Sign-in unavailable', description: msg });
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
    showToast({ type: 'info', title: 'Signed out' });
  };

  const saveProfile = async (updates: {
    username: string;
    displayName: string;
    bio: string;
    avatar: string;
  }) => {
    if (!user) return;
    await updateUserProfileDoc(user.uid, updates);
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            username: updates.username,
            displayName: updates.displayName,
            bio: updates.bio,
            avatar: updates.avatar,
            updatedAt: new Date().toISOString(),
          }
        : prev
    );
    showToast({ type: 'success', title: 'Profile updated' });
  };

  const saveSettings = async (
    updates: Pick<UserPrivateSettings, 'themePreference' | 'defaultVisibility' | 'notificationsEnabled'>
  ) => {
    setPreference(updates.themePreference);
    if (!user) {
      showToast({ type: 'success', title: 'Preferences saved locally' });
      return;
    }
    await updateUserPrivateSettingsDoc(user.uid, updates);
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            ...updates,
            updatedAt: new Date().toISOString(),
          }
        : prev
    );
    showToast({ type: 'success', title: 'Settings saved' });
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        profile,
        settings,
        signInWithGoogle,
        logout,
        saveProfile,
        saveSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
