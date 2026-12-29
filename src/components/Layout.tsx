import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Heart, LogIn, LogOut, Menu, Search, Shield, User as UserIcon, X, ExternalLink, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import CookieBanner from './CookieBanner';

const NAV = [
  { to: '/', label: 'Início', end: true },
  { to: '/ofertas', label: 'Ofertas' },
  { to: '/parceiros', label: 'Parceiros' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/contacto', label: 'Contacto' },
];

function UserMenu() {
  const { user, profile, isAdmin, signIn, signOut, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  if (loading && !user) return <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />;

  if (!user) {
    return (
      <button className="btn btn-primary" onClick={() => signIn()}>
        <LogIn className="h-4 w-4" />
        <span className="hidden sm:inline">Entrar com Google</span>
        <span className="sm:hidden">Entrar</span>
      </button>
    );
  }

  const photo = profile?.photoURL || user.photoURL;
  return (
    <div className="relative" ref={ref}>
      <button
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 pr-3 hover:bg-white/10 cursor-pointer"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {photo ? (
          <img src={photo} alt="" className="h-7 w-7 rounded-full" referrerPolicy="no-referrer" />
        ) : (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white">
            {(user.displayName || user.email || '?')[0]?.toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-28 truncate text-sm md:inline">{user.displayName?.split(' ')[0] || 'Conta'}</span>
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 mt-2 w-56 overflow-hidden p-1.5 text-sm" onClick={() => setOpen(false)}>
          <div className="px-3 py-2 text-xs text-slate-400 truncate">{user.email}</div>
          <Link to="/conta" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/5" role="menuitem">
            <UserIcon className="h-4 w-4" /> A minha conta
          </Link>
          <Link to="/favoritos" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/5" role="menuitem">
            <Heart className="h-4 w-4" /> Favoritos
          </Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-brand-300 hover:bg-white/5" role="menuitem">
              <Shield className="h-4 w-4" /> Administração
            </Link>
          )}
          <button
            onClick={() => signOut()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-slate-300 hover:bg-white/5 cursor-pointer"
            role="menuitem"
          >
            <LogOut className="h-4 w-4" /> Terminar sessão
          </button>
        </div>
      )}
    </div>
  );
}

function SignInFallback() {
  const { signInFallbackUrl, dismissFallback } = useAuth();
  if (!signInFallbackUrl) return null;
  return (
    <div role="alert" className="border-b border-brand-500/30 bg-brand-500/10 px-4 py-2 text-center text-sm text-brand-200">
      Não foi possível abrir a janela de login aqui.{' '}
      <a href={signInFallbackUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
        Abrir no navegador para entrar <ExternalLink className="inline h-3.5 w-3.5" />
      </a>
      <button onClick={dismissFallback} className="ml-3 align-middle text-brand-300 cursor-pointer" aria-label="Fechar">
        <X className="inline h-4 w-4" />
      </button>
    </div>
  );
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/ofertas${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SignInFallback />
      <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img src="/logo.png" alt="" className="h-9 w-9 rounded-xl object-cover" />
            <span className="hidden text-lg font-extrabold tracking-tight text-white sm:block">
              Regista <span className="text-brand-400">&amp;</span> Ganha
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <form onSubmit={submitSearch} className="ml-auto hidden max-w-xs flex-1 md:block">
            <label className="relative block">
              <span className="sr-only">Pesquisar ofertas</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar ofertas…" className="input pl-9" />
            </label>
          </form>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <UserMenu />
            <button
              className="btn btn-ghost px-2.5 lg:hidden"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Abrir menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/5 px-4 pb-4 lg:hidden">
            <form onSubmit={submitSearch} className="mt-3 md:hidden">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar ofertas…" className="input" />
            </form>
            <nav className="mt-2 grid gap-1">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) => `rounded-lg px-3 py-2.5 text-sm ${isActive ? 'bg-white/10 text-white' : 'text-slate-300'}`}
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-white/5 bg-ink-950/60">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-slate-400 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-white">
              <img src="/logo.png" alt="" className="h-8 w-8 rounded-lg" />
              <span className="font-bold">Regista &amp; Ganha</span>
            </div>
            <p className="mt-3 max-w-xs">As melhores oportunidades da Amazon, verificadas todos os dias.</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/ofertas" className="hover:text-white">Ofertas</Link>
            <Link to="/parceiros" className="hover:text-white">Parceiros</Link>
            <Link to="/sobre" className="hover:text-white">Sobre nós</Link>
            <Link to="/contacto" className="hover:text-white">Contacto</Link>
            <Link to="/privacidade" className="hover:text-white">Privacidade</Link>
            <Link to="/cookies" className="hover:text-white">Cookies</Link>
          </div>
          <div>
            <a href="https://t.me/registaganha" target="_blank" rel="noopener noreferrer" className="btn btn-ghost text-[#3aa8e0]">
              <Send className="h-4 w-4" /> Canal Telegram
            </a>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Enquanto Associado da Amazon, recebemos comissões por compras qualificadas. Os preços podem variar.
            </p>
          </div>
        </div>
        <div className="border-t border-white/5 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Regista &amp; Ganha. Todos os direitos reservados.
        </div>
      </footer>

      <CookieBanner />
    </div>
  );
}
