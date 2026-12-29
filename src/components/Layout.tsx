import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Heart, LogIn, LogOut, Menu, Search, Shield, User as UserIcon, X, Send, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from '../lib/categories';
import CookieBanner from './CookieBanner';

const NAV = [
  { to: '/', label: 'Início', end: true },
  { to: '/ofertas', label: 'Todas as ofertas' },
  { to: '/ofertas?sort=clicks', label: 'Mais vendidos' },
  { to: '/ofertas?sort=discount', label: 'Maiores descontos' },
  { to: '/parceiros', label: 'Parceiros' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/contacto', label: 'Contacto' },
];

function UserMenu() {
  const { user, isAdmin, signIn, signOut, loading } = useAuth();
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
      <button
        onClick={() => signIn()}
        className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-left text-xs text-white transition hover:border-white cursor-pointer"
      >
        <LogIn className="h-4 w-4 text-[#febd69]" />
        <span className="hidden sm:flex sm:flex-col sm:leading-tight">
          <span className="text-[11px] text-slate-300">Olá, visitante</span>
          <span className="font-bold">Entrar (Demo)</span>
        </span>
        <span className="font-semibold sm:hidden">Entrar</span>
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        className="flex items-center gap-2 rounded-lg border border-white/20 px-2.5 py-1.5 text-left text-xs text-white hover:border-white cursor-pointer"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-[#ff9900] text-xs font-extrabold text-[#131921]">
          {(user.displayName || user.email || '?')[0]?.toUpperCase()}
        </span>
        <span className="hidden max-w-28 flex-col leading-tight md:flex">
          <span className="truncate text-[11px] text-slate-300">Olá, {user.displayName?.split(' ')[0] || 'Conta'}</span>
          <span className="font-bold">{isAdmin ? 'Admin' : 'Membro'}</span>
        </span>
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 mt-2 w-56 overflow-hidden p-1.5 text-sm text-[#0f1111] shadow-lg" onClick={() => setOpen(false)}>
          <div className="border-b border-[#eaeded] px-3 py-2 text-xs text-[#565959] truncate">{user.email}</div>
          <Link to="/conta" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-[#f0f2f2]" role="menuitem">
            <UserIcon className="h-4 w-4 text-[#565959]" /> A minha conta
          </Link>
          <Link to="/favoritos" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-[#f0f2f2]" role="menuitem">
            <Heart className="h-4 w-4 text-[#cc0c39]" /> Favoritos
          </Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 font-semibold text-[#c45500] hover:bg-[#fff6e5]" role="menuitem">
              <Shield className="h-4 w-4" /> Administração
            </Link>
          )}
          <button
            onClick={() => signOut()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[#565959] hover:bg-[#f0f2f2] cursor-pointer"
            role="menuitem"
          >
            <LogOut className="h-4 w-4" /> Terminar sessão
          </button>
        </div>
      )}
    </div>
  );
}

function LocalModeBanner() {
  return (
    <div className="bg-[#fff4e5] px-4 py-1 text-center text-xs text-[#663c00] border-b border-[#ffd699]">
      Modo local educativo — dados guardados apenas no navegador (sem cloud, sem contas reais, sem chaves API).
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
  }, [location.pathname, location.search]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/ofertas${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <LocalModeBanner />

      <header className="sticky top-0 z-40 shadow-md">
        {/* Top bar — Amazon squid ink */}
        <div className="bg-[#131921] text-white">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
            <Link to="/" className="flex shrink-0 items-center gap-2 rounded-md border border-transparent px-1 py-0.5 hover:border-white/40">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#ff9900] text-[#131921] shadow">
                <Tag className="h-5 w-5" />
              </span>
              <span className="hidden leading-none sm:flex sm:flex-col">
                <span className="text-base font-extrabold tracking-tight text-white">
                  Descontos <span className="text-[#ff9900]">Prime</span>
                </span>
                <span className="text-[10px] font-semibold tracking-widest text-slate-300">PORTUGAL</span>
              </span>
            </Link>

            <form onSubmit={submitSearch} className="hidden flex-1 md:flex md:max-w-2xl md:mx-auto">
              <label className="sr-only" htmlFor="header-search">Pesquisar ofertas</label>
              <input
                id="header-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Pesquisar ofertas, marcas ou categorias na Amazon…"
                className="w-full rounded-l-lg bg-white px-4 py-2 text-sm text-[#0f1111] placeholder:text-[#565959] focus:outline-none focus:ring-2 focus:ring-[#ff9900]"
              />
              <button
                type="submit"
                aria-label="Pesquisar"
                className="rounded-r-lg bg-[#febd69] px-4 text-[#131921] transition hover:bg-[#f3a847] cursor-pointer"
              >
                <Search className="h-5 w-5" />
              </button>
            </form>

            <div className="ml-auto flex items-center gap-2 md:ml-0">
              <Link
                to="/favoritos"
                className="hidden items-center gap-1 rounded-lg border border-transparent px-2.5 py-2 text-xs font-bold text-white hover:border-white/40 lg:inline-flex"
              >
                <Heart className="h-4 w-4 text-[#febd69]" /> Favoritos
              </Link>
              <UserMenu />
              <button
                className="rounded-lg border border-white/20 p-2 text-white lg:hidden cursor-pointer"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Abrir menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Secondary nav — Amazon slate navy */}
        <div className="hidden bg-[#232f3e] text-white lg:block">
          <nav className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-1 text-sm">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-sm border border-transparent px-2.5 py-1 font-medium whitespace-nowrap transition hover:border-white ${
                    isActive && !n.to.includes('?') ? 'border-white/60 text-[#febd69]' : 'text-slate-100'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <span className="ml-auto flex items-center gap-2 text-xs text-slate-300">
              {CATEGORIES.slice(9, 13).map((c) => (
                <Link key={c.id} to={`/ofertas?cat=${c.id}`} className="rounded px-2 py-1 hover:bg-white/10 hover:text-white">
                  {c.name}
                </Link>
              ))}
            </span>
          </nav>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="bg-[#232f3e] px-4 pb-4 text-white lg:hidden">
            <form onSubmit={submitSearch} className="mt-2 flex md:hidden">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Pesquisar ofertas…"
                className="w-full rounded-l-lg bg-white px-3 py-2 text-sm text-[#0f1111]"
              />
              <button type="submit" className="rounded-r-lg bg-[#febd69] px-3 text-[#131921]">
                <Search className="h-4 w-4" />
              </button>
            </form>
            <nav className="mt-2 grid gap-1 text-sm">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className="rounded-lg px-3 py-2 text-slate-100 hover:bg-white/10"
                >
                  {n.label}
                </NavLink>
              ))}
              <Link to="/favoritos" className="rounded-lg px-3 py-2 text-slate-100 hover:bg-white/10">
                Favoritos
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="mt-8 text-white">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-full bg-[#37475a] py-3 text-center text-xs font-semibold hover:bg-[#485769] cursor-pointer"
        >
          Voltar ao topo
        </button>
        <div className="bg-[#232f3e]">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-slate-300 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 text-white">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#ff9900] text-[#131921]">
                  <Tag className="h-4 w-4" />
                </span>
                <span className="font-extrabold">Descontos Prime PT</span>
              </div>
              <p className="mt-3 max-w-xs text-slate-400">
                Mais vendidos por categoria, ofertas verificadas e cupões Amazon para Portugal.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/ofertas" className="hover:text-white hover:underline">Ofertas</Link>
              <Link to="/parceiros" className="hover:text-white hover:underline">Parceiros</Link>
              <Link to="/sobre" className="hover:text-white hover:underline">Sobre nós</Link>
              <Link to="/contacto" className="hover:text-white hover:underline">Contacto</Link>
              <Link to="/privacidade" className="hover:text-white hover:underline">Privacidade</Link>
              <Link to="/cookies" className="hover:text-white hover:underline">Cookies</Link>
            </div>
            <div>
              <a
                href="https://t.me/registaganha"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-[#febd69] hover:bg-white/10"
              >
                <Send className="h-4 w-4" /> Canal Telegram
              </a>
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Enquanto Associado da Amazon, recebemos comissões por compras qualificadas. Os preços podem variar.
              </p>
            </div>
          </div>
        </div>
        <div className="bg-[#131921] py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Descontos Prime PT. Projeto em modo local educativo.
        </div>
      </footer>

      <CookieBanner />
    </div>
  );
}
