import { useEffect, useState } from 'react';
import { LogOut, RotateCcw, Save, Shield, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resetDB, updateDB } from '../lib/localStore';
import { CATEGORIES } from '../lib/categories';
import { formatDate } from '../lib/format';
import { EmptyState } from '../components/ProductGrid';

export default function Account() {
  const { user, profile, isAdmin, isBlocked, signIn, signOut } = useAuth();
  const toast = useToast();
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    setSelected(profile?.prefs?.categories ?? []);
  }, [profile]);

  if (!user) {
    return (
      <EmptyState title="A tua conta local (Demo)">
        <p>Entra com um perfil de demonstração para testares favoritos, cupões e preferências localmente.</p>
        <button onClick={() => signIn()} className="btn btn-primary mt-4">Entrar (Demo)</button>
      </EmptyState>
    );
  }

  const toggleCat = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const save = () => {
    updateDB((db) => {
      const u = db.users.find((x) => x.uid === user.uid);
      if (u) u.prefs = { categories: selected };
    });
    toast('Preferências guardadas localmente');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <div className={`grid h-16 w-16 place-items-center rounded-2xl ${isAdmin ? 'bg-brand-500/20 text-brand-300' : 'bg-white/10 text-slate-300'}`}>
          {isAdmin ? <Shield className="h-8 w-8" /> : <UserIcon className="h-8 w-8" />}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white">{profile?.displayName || 'Utilizador Demo'}</h1>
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
          <p className="mt-1 text-xs text-slate-500">Sessão local educativa · desde {formatDate(profile?.createdAt)}</p>
        </div>
        <button onClick={() => signOut()} className="btn btn-ghost">
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </div>

      {isAdmin && (
        <div className="card flex items-center justify-between gap-4 border-brand-500/30 p-5">
          <div>
            <h2 className="font-bold text-white">Painel de Administração</h2>
            <p className="text-sm text-slate-400">Gere ofertas, cupões, parceiros, utilizadores e mensagens (modo local).</p>
          </div>
          <Link to="/admin" className="btn btn-primary shrink-0">
            Abrir painel
          </Link>
        </div>
      )}

      <div className="card space-y-4 p-6">
        <div>
          <h2 className="text-lg font-bold text-white">Categorias de interesse</h2>
          <p className="text-sm text-slate-400">Guardadas apenas no `localStorage` deste navegador.</p>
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
        <div className="flex flex-wrap justify-between gap-2">
          <button
            onClick={() => {
              if (confirm('Repor todos os dados locais de demonstração para o estado inicial?')) {
                resetDB();
                toast('Dados locais repostos', 'info');
              }
            }}
            className="btn btn-ghost text-xs"
          >
            <RotateCcw className="h-4 w-4" /> Repor dados de demonstração
          </button>
          <button onClick={save} disabled={isBlocked} className="btn btn-primary">
            <Save className="h-4 w-4" /> Guardar preferências
          </button>
        </div>
      </div>
    </div>
  );
}
