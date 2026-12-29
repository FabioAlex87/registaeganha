import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Shield, User as UserIcon, X } from 'lucide-react';
import { getDB, subscribeDB, updateDB } from '../lib/localStore';
import type { UserProfile } from '../lib/types';

const SESSION_KEY = 'registaeganha_local_uid';

interface AuthContextValue {
  user: UserProfile | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isBlocked: boolean;
  loading: boolean;
  signIn: () => Promise<UserProfile | null>;
  signInAs: (uid: string) => UserProfile | null;
  ensureSignedIn: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [uid, setUid] = useState<string | null>(() => localStorage.getItem(SESSION_KEY));
  const [users, setUsers] = useState<UserProfile[]>(() => [...getDB().users]);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => subscribeDB(() => setUsers([...getDB().users])), []);

  const profile = useMemo(() => (uid ? users.find((u) => u.uid === uid) ?? null : null), [uid, users]);

  const signInAs = useCallback((targetUid: string) => {
    const found = getDB().users.find((u) => u.uid === targetUid) ?? null;
    if (!found) return null;
    localStorage.setItem(SESSION_KEY, found.uid);
    updateDB((db) => {
      const u = db.users.find((x) => x.uid === found.uid);
      if (u) u.lastLoginAt = Date.now();
    });
    setUid(found.uid);
    setModalOpen(false);
    return found;
  }, []);

  const signIn = useCallback(async () => {
    setModalOpen(true);
    return null;
  }, []);

  const ensureSignedIn = useCallback(async () => {
    if (profile) return profile;
    setModalOpen(true);
    return null;
  }, [profile]);

  const signOut = useCallback(async () => {
    localStorage.removeItem(SESSION_KEY);
    setUid(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: profile,
      profile,
      isAdmin: Boolean(profile?.isAdmin && profile.status !== 'blocked'),
      isBlocked: profile?.status === 'blocked',
      loading: false,
      signIn,
      signInAs,
      ensureSignedIn,
      signOut,
    }),
    [profile, signIn, signInAs, ensureSignedIn, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Entrar em modo local de demonstração"
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div className="card w-full max-w-md space-y-4 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold text-[#0f1111]">Sessão Local (Demo)</h2>
                <p className="mt-1 text-xs text-[#565959]">
                  Apenas para fins educativos. Os dados ficam guardados no navegador (<code>localStorage</code>), sem servidor externo nem contas reais.
                </p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-[#565959] hover:text-[#0f1111] cursor-pointer" aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2">
              {users.map((u) => (
                <button
                  key={u.uid}
                  onClick={() => signInAs(u.uid)}
                  className="flex w-full items-center gap-3 rounded-xl border border-[#d5d9d9] bg-[#f7fafa] p-3 text-left transition hover:border-[#e77600] hover:bg-[#fffaf0] cursor-pointer"
                >
                  <div className={`grid h-10 w-10 place-items-center rounded-lg ${u.isAdmin ? 'bg-[#ff9900] text-[#131921]' : 'bg-[#232f3e] text-white'}`}>
                    {u.isAdmin ? <Shield className="h-5 w-5" /> : <UserIcon className="h-5 w-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#0f1111]">{u.displayName}</p>
                    <p className="truncate text-xs text-[#565959]">
                      {u.email} · {u.isAdmin ? 'Administrador' : 'Membro'}
                      {u.status === 'blocked' ? ' (Suspenso)' : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
