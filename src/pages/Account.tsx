import { useEffect, useState } from 'react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { LogOut, Save, Shield, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../lib/firebase';
import { friendlyError, handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { CATEGORIES } from '../lib/categories';
import { formatDate } from '../lib/format';
import { EmptyState } from '../components/ProductGrid';

export default function Account() {
  const { user, profile, isAdmin, isBlocked, loading, signIn, signOut } = useAuth();
  const toast = useToast();
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelected(profile?.prefs?.categories ?? []);
  }, [profile]);

  if (loading) return <div className="card h-48 animate-pulse" />;

  if (!user) {
    return (
      <EmptyState title="A tua conta Regista & Ganha">
        <p>Entra com Google para gerires as tuas categorias preferidas, favoritos e cupões exclusivos.</p>
        <button onClick={() => signIn()} className="btn btn-primary mt-4">Entrar com Google</button>
      </EmptyState>
    );
  }

  const toggleCat = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const save = async () => {
    setSaving(true);
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        prefs: { categories: selected },
        updatedAt: serverTimestamp(),
      });
      toast('Preferências guardadas');
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        {profile?.photoURL || user.photoURL ? (
          <img src={profile?.photoURL || user.photoURL || ''} alt="" className="h-16 w-16 rounded-2xl object-cover" referrerPolicy="no-referrer" />
        ) : (
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-500/20 text-brand-300">
            <UserIcon className="h-8 w-8" />
          </div>
        )}
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white">{profile?.displayName || user.displayName || 'Utilizador'}</h1>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-0.5 text-xs font-semibold text-brand-300">
                <Shield className="h-3 w-3" /> Administrador
              </span>
            )}
            {isBlocked && (
              <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-300">Conta suspensa</span>
            )}
          </div>
          <p className="text-sm text-slate-400">{user.email}</p>
          <p className="mt-1 text-xs text-slate-500">Membro desde {formatDate(profile?.createdAt)}</p>
        </div>
        <button onClick={() => signOut()} className="btn btn-ghost">
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </div>

      {isAdmin && (
        <div className="card flex items-center justify-between gap-4 border-brand-500/30 p-5">
          <div>
            <h2 className="font-bold text-white">Painel de Administração</h2>
            <p className="text-sm text-slate-400">Gere ofertas, cupões, parceiros, utilizadores e mensagens.</p>
          </div>
          <Link to="/admin" className="btn btn-primary shrink-0">
            Abrir painel
          </Link>
        </div>
      )}

      <div className="card space-y-4 p-6">
        <div>
          <h2 className="text-lg font-bold text-white">Categorias de interesse</h2>
          <p className="text-sm text-slate-400">Escolhe os temas que mais te interessam.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = selected.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCat(c.id)}
                disabled={isBlocked}
                className={`chip ${active ? 'chip-active' : ''}`}
                aria-pressed={active}
              >
                {c.emoji} {c.name}
              </button>
            );
          })}
        </div>
        <div className="flex justify-end">
          <button onClick={save} disabled={saving || isBlocked} className="btn btn-primary">
            <Save className="h-4 w-4" /> {saving ? 'A guardar…' : 'Guardar preferências'}
          </button>
        </div>
      </div>
    </div>
  );
}
