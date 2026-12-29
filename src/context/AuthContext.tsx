import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as fbSignOut, type User } from 'firebase/auth';
import { doc, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { OperationType, reportFirestoreError } from '../lib/firestoreErrors';
import type { UserProfile } from '../lib/types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isBlocked: boolean;
  loading: boolean;
  /** Set when the popup cannot open (embedded preview, blocked popup, unauthorized domain). */
  signInFallbackUrl: string | null;
  signIn: () => Promise<User | null>;
  /** Returns the current user, prompting Google sign-in first when needed. */
  ensureSignedIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  dismissFallback: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const FALLBACK_CODES = [
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/unauthorized-domain',
];

function standaloneUrl(): string {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') url.hostname = 'localhost';
  return url.toString();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [signInFallbackUrl, setFallback] = useState<string | null>(null);

  // Firebase Auth pre-authorizes `localhost`, not `127.0.0.1`.
  useEffect(() => {
    if (window.location.hostname === '127.0.0.1') {
      window.location.replace(standaloneUrl());
    }
  }, []);

  useEffect(() => {
    let unsubProfile: Unsubscribe | null = null;
    let unsubAdmin: Unsubscribe | null = null;

    const cleanup = () => {
      unsubProfile?.();
      unsubAdmin?.();
      unsubProfile = null;
      unsubAdmin = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      cleanup();
      setUser(u);
      if (!u) {
        setProfile(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      try {
        // Server upserts the profile document and applies admin bootstrap.
        const token = await u.getIdToken();
        const res = await fetch('/api/session', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const data = (await res.json()) as { isAdmin: boolean };
          setIsAdmin(Boolean(data.isAdmin));
        }
      } catch (err) {
        console.error('Session sync failed', err);
      }
      if (auth.currentUser?.uid !== u.uid) return;

      const profilePath = `users/${u.uid}`;
      unsubProfile = onSnapshot(
        doc(db, 'users', u.uid),
        (snap) => {
          setProfile(snap.exists() ? ({ uid: snap.id, ...snap.data() } as UserProfile) : null);
          setLoading(false);
        },
        (err) => {
          reportFirestoreError(err, OperationType.GET, profilePath);
          setLoading(false);
        },
      );
      const adminPath = `admins/${u.uid}`;
      unsubAdmin = onSnapshot(
        doc(db, 'admins', u.uid),
        (snap) => setIsAdmin(snap.exists()),
        (err) => reportFirestoreError(err, OperationType.GET, adminPath),
      );
    });

    return () => {
      cleanup();
      unsubAuth();
    };
  }, []);

  const signIn = useCallback(async () => {
    if (window.self !== window.top) {
      setFallback(standaloneUrl());
    }
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      setFallback(null);
      return cred.user;
    } catch (err) {
      const code = (err as { code?: string }).code ?? '';
      if (FALLBACK_CODES.includes(code)) setFallback(standaloneUrl());
      else console.error('Sign-in failed', err);
      return null;
    }
  }, []);

  const ensureSignedIn = useCallback(async () => auth.currentUser ?? (await signIn()), [signIn]);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isAdmin,
      isBlocked: profile?.status === 'blocked',
      loading,
      signInFallbackUrl,
      signIn,
      ensureSignedIn,
      signOut,
      dismissFallback: () => setFallback(null),
    }),
    [user, profile, isAdmin, loading, signInFallbackUrl, signIn, ensureSignedIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
