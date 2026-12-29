import { useState } from 'react';
import {
  Ban,
  Check,
  Edit3,
  ExternalLink,
  Handshake,
  Mail,
  Package,
  Plus,
  Shield,
  ShieldOff,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAllUsers, useCoupons, useMessages, usePartners, useProducts } from '../hooks/useData';
import { makeId, updateDB } from '../lib/localStore';
import { CATEGORIES, PARTNER_CATEGORIES, categoryName } from '../lib/categories';
import { formatDate, formatPrice } from '../lib/format';
import type { Message, PartnerLink, Product, UserProfile } from '../lib/types';
import { EmptyState } from '../components/ProductGrid';

type Tab = 'offers' | 'partners' | 'users' | 'messages';

function OffersTab({ products }: { products: Product[] }) {
  const { user } = useAuth();
  const coupons = useCoupons();
  const toast = useToast();
  const [editing, setEditing] = useState<(Partial<Product> & { coupon?: string }) | null>(null);

  const openNew = () =>
    setEditing({
      title: '',
      description: '',
      category: CATEGORIES[0].id,
      price: 0,
      oldPrice: null,
      img: '',
      link: '',
      isPopular: false,
      exclusive: false,
      active: true,
      coupon: '',
    });

  const openEdit = (p: Product) => setEditing({ ...p, coupon: coupons[p.id] || '' });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !user) return;
    const id = editing.id || makeId('prod');
    const couponCode = (editing.coupon || '').trim().slice(0, 64);
    updateDB((db) => {
      const idx = db.products.findIndex((p) => p.id === id);
      const base = {
        title: String(editing.title || '').trim().slice(0, 160),
        description: String(editing.description || '').trim().slice(0, 600),
        category: String(editing.category || CATEGORIES[0].id),
        price: Number(editing.price) || 0,
        oldPrice: editing.oldPrice ? Number(editing.oldPrice) : null,
        img: String(editing.img || '').trim().slice(0, 500),
        link: String(editing.link || '').trim().slice(0, 500),
        isPopular: Boolean(editing.isPopular),
        exclusive: Boolean(editing.exclusive),
        active: editing.active !== false,
        updatedAt: Date.now(),
      };
      if (idx >= 0) {
        db.products[idx] = { ...db.products[idx], ...base };
      } else {
        db.products.unshift({ id, ...base, clicks: 0, createdAt: Date.now(), createdBy: user.uid });
      }
      if (couponCode) db.coupons[id] = couponCode;
      else delete db.coupons[id];
    });
    toast(editing.id ? 'Oferta atualizada' : 'Oferta criada');
    setEditing(null);
  };

  const remove = (p: Product) => {
    if (!confirm(`Eliminar "${p.title}"?`)) return;
    updateDB((db) => {
      db.products = db.products.filter((x) => x.id !== p.id);
      delete db.coupons[p.id];
    });
    toast('Oferta eliminada', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{products.length} ofertas no catálogo local</p>
        <button onClick={openNew} className="btn btn-primary"><Plus className="h-4 w-4" /> Nova oferta</button>
      </div>

      {editing && (
        <form onSubmit={save} className="card space-y-4 border-brand-500/30 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">{editing.id ? 'Editar oferta' : 'Nova oferta'}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-white cursor-pointer" aria-label="Fechar">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Título</label>
              <input className="input" required maxLength={160} value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Descrição</label>
              <textarea className="input min-h-20" maxLength={600} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Categoria</label>
              <select className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Cupão (opcional · só membros)</label>
              <input className="input font-mono" maxLength={64} value={editing.coupon || ''} onChange={(e) => setEditing({ ...editing, coupon: e.target.value })} placeholder="EX.: POUPA20" />
            </div>
            <div>
              <label className="label">Preço (€)</label>
              <input className="input" type="number" step="0.01" min="0" required value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="label">Preço anterior (€, opcional)</label>
              <input className="input" type="number" step="0.01" min="0" value={editing.oldPrice ?? ''} onChange={(e) => setEditing({ ...editing, oldPrice: e.target.value ? parseFloat(e.target.value) : null })} />
            </div>
            <div>
              <label className="label">URL da imagem</label>
              <input className="input" type="url" maxLength={500} value={editing.img || ''} onChange={(e) => setEditing({ ...editing, img: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <label className="label">Link de afiliado</label>
              <input className="input" type="url" required maxLength={500} value={editing.link || ''} onChange={(e) => setEditing({ ...editing, link: e.target.value })} placeholder="https://amzn.to/..." />
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
              Ativa (visível)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.isPopular)} onChange={(e) => setEditing({ ...editing, isPopular: e.target.checked })} />
              Em destaque
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.exclusive)} onChange={(e) => setEditing({ ...editing, exclusive: e.target.checked })} />
              Exclusiva
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/5 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Oferta</th>
              <th className="px-4 py-3">Preço</th>
              <th className="px-4 py-3">Cliques</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.img || '/logo.png'} alt="" className="h-10 w-10 rounded-lg bg-white object-contain p-0.5" />
                    <div className="min-w-0">
                      <p className="max-w-xs truncate font-medium text-white">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {categoryName(p.category)}
                        {coupons[p.id] ? ` · Cupão: ${coupons[p.id]}` : ''}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-200">{formatPrice(p.price)}</td>
                <td className="px-4 py-3 text-slate-300">{p.clicks ?? 0}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-500/15 text-slate-400'}`}>
                    {p.active ? 'Ativa' : 'Oculta'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost p-2" aria-label="Abrir link"><ExternalLink className="h-4 w-4" /></a>
                    <button onClick={() => openEdit(p)} className="btn btn-ghost p-2" aria-label="Editar"><Edit3 className="h-4 w-4" /></button>
                    <button onClick={() => remove(p)} className="btn btn-danger p-2" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PartnersTab({ partners }: { partners: PartnerLink[] }) {
  const toast = useToast();
  const [editing, setEditing] = useState<(Partial<PartnerLink> & { featuresText?: string }) | null>(null);

  const openNew = () =>
    setEditing({ name: '', badge: '', category: PARTNER_CATEGORIES[0].id, description: '', featuresText: '', url: '', cta: 'Abrir', img: '', order: partners.length + 1, active: true });

  const openEdit = (p: PartnerLink) => setEditing({ ...p, featuresText: (p.features || []).join(', ') });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const id = editing.id || makeId('part');
    updateDB((db) => {
      const record: PartnerLink = {
        id,
        name: String(editing.name || '').trim().slice(0, 80),
        badge: String(editing.badge || '').trim().slice(0, 40),
        category: String(editing.category || PARTNER_CATEGORIES[0].id),
        description: String(editing.description || '').trim().slice(0, 300),
        features: (editing.featuresText || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6),
        url: String(editing.url || '').trim().slice(0, 500),
        cta: String(editing.cta || 'Abrir').trim().slice(0, 40),
        img: String(editing.img || '').trim().slice(0, 500),
        order: Number(editing.order) || 0,
        active: editing.active !== false,
      };
      const idx = db.partners.findIndex((p) => p.id === id);
      if (idx >= 0) db.partners[idx] = record;
      else db.partners.push(record);
    });
    toast(editing.id ? 'Parceiro atualizado' : 'Parceiro criado');
    setEditing(null);
  };

  const remove = (p: PartnerLink) => {
    if (!confirm(`Eliminar "${p.name}"?`)) return;
    updateDB((db) => {
      db.partners = db.partners.filter((x) => x.id !== p.id);
    });
    toast('Parceiro eliminado', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{partners.length} parceiros</p>
        <button onClick={openNew} className="btn btn-primary"><Plus className="h-4 w-4" /> Novo parceiro</button>
      </div>

      {editing && (
        <form onSubmit={save} className="card space-y-4 border-brand-500/30 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">{editing.id ? 'Editar parceiro' : 'Novo parceiro'}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-white cursor-pointer"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Nome</label><input className="input" required maxLength={80} value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="label">Badge</label><input className="input" required maxLength={40} value={editing.badge || ''} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} /></div>
            <div>
              <label className="label">Categoria</label>
              <select className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {PARTNER_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="label">Ordem</label><input className="input" type="number" value={editing.order ?? 0} onChange={(e) => setEditing({ ...editing, order: parseInt(e.target.value, 10) || 0 })} /></div>
            <div className="sm:col-span-2"><label className="label">Descrição</label><input className="input" required maxLength={300} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Destaques (separados por vírgula)</label><input className="input" value={editing.featuresText || ''} onChange={(e) => setEditing({ ...editing, featuresText: e.target.value })} /></div>
            <div><label className="label">URL</label><input className="input" type="url" required maxLength={500} value={editing.url || ''} onChange={(e) => setEditing({ ...editing, url: e.target.value })} /></div>
            <div><label className="label">Texto do botão</label><input className="input" required maxLength={40} value={editing.cta || ''} onChange={(e) => setEditing({ ...editing, cta: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
            Ativo (visível)
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/5 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Parceiro</th>
              <th className="px-4 py-3">Categoria</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {partners.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-white">{p.name} <span className="text-xs text-slate-500">· {p.badge}</span></td>
                <td className="px-4 py-3 text-slate-300">{p.category}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${p.active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-500/15 text-slate-400'}`}>
                    {p.active ? 'Ativo' : 'Oculto'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => openEdit(p)} className="btn btn-ghost p-2" aria-label="Editar"><Edit3 className="h-4 w-4" /></button>
                    <button onClick={() => remove(p)} className="btn btn-danger p-2" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersTab({ users }: { users: UserProfile[] }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const addUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    updateDB((db) => {
      db.users.push({
        uid: makeId('demo'),
        displayName: name.trim().slice(0, 80),
        email: email.trim().slice(0, 120),
        photoURL: '',
        status: 'active',
        isAdmin: false,
        prefs: { categories: [] },
        createdAt: Date.now(),
        lastLoginAt: Date.now(),
      });
    });
    setName('');
    setEmail('');
    toast('Utilizador de demonstração criado');
  };

  const toggleBlock = (u: UserProfile) => {
    updateDB((db) => {
      const target = db.users.find((x) => x.uid === u.uid);
      if (target) target.status = target.status === 'blocked' ? 'active' : 'blocked';
    });
    toast(u.status === 'blocked' ? 'Utilizador reativado' : 'Utilizador suspenso');
  };

  const toggleAdmin = (u: UserProfile) => {
    if (u.uid === me?.uid) {
      toast('Não podes remover o teu próprio acesso.', 'info');
      return;
    }
    updateDB((db) => {
      const target = db.users.find((x) => x.uid === u.uid);
      if (target) target.isAdmin = !target.isAdmin;
    });
    toast(u.isAdmin ? 'Permissão de admin removida' : 'Promovido a administrador');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={addUser} className="card flex flex-col gap-3 p-4 sm:flex-row">
        <input className="input" placeholder="Nome (utilizador demo)" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className="input" type="email" placeholder="email@local.demo" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button type="submit" className="btn btn-primary shrink-0"><Plus className="h-4 w-4" /> Adicionar</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/5 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Utilizador</th>
              <th className="px-4 py-3">Último acesso</th>
              <th className="px-4 py-3">Perfil</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((u) => (
              <tr key={u.uid}>
                <td className="px-4 py-3">
                  <p className="font-medium text-white">{u.displayName}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3 text-slate-400">{formatDate(u.lastLoginAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {u.isAdmin && <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs text-brand-300">Admin</span>}
                    <span className={`rounded-full px-2 py-0.5 text-xs ${u.status === 'blocked' ? 'bg-red-500/15 text-red-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      {u.status === 'blocked' ? 'Suspenso' : 'Ativo'}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {u.uid !== me?.uid && (
                      <>
                        <button onClick={() => toggleAdmin(u)} className="btn btn-ghost p-2" title={u.isAdmin ? 'Remover admin' : 'Promover a admin'}>
                          {u.isAdmin ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                        </button>
                        <button onClick={() => toggleBlock(u)} className={u.status === 'blocked' ? 'btn btn-ghost p-2' : 'btn btn-danger p-2'} title={u.status === 'blocked' ? 'Reativar' : 'Suspender'}>
                          {u.status === 'blocked' ? <Check className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MessagesTab({ messages }: { messages: Message[] }) {
  const toast = useToast();
  if (!messages.length) return <EmptyState title="Sem mensagens" />;
  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div key={m.id} className={`card p-5 space-y-2 ${m.status === 'new' ? 'border-brand-500/30' : ''}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-white flex items-center gap-2">
                {m.subject}
                {m.status === 'new' && <span className="rounded-full bg-brand-500/20 px-2 py-0.5 text-[10px] uppercase text-brand-300">Nova</span>}
              </h3>
              <p className="text-xs text-slate-400">{m.name} · {m.email} · {formatDate(m.createdAt)}</p>
            </div>
            <div className="flex gap-1">
              {m.status === 'new' && (
                <button
                  onClick={() => {
                    updateDB((db) => {
                      const t = db.messages.find((x) => x.id === m.id);
                      if (t) t.status = 'read';
                    });
                    toast('Marcada como lida');
                  }}
                  className="btn btn-ghost p-2"
                  title="Marcar como lida"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={() => {
                  updateDB((db) => {
                    db.messages = db.messages.filter((x) => x.id !== m.id);
                  });
                  toast('Mensagem eliminada', 'info');
                }}
                className="btn btn-danger p-2"
                title="Eliminar"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p className="whitespace-pre-wrap text-sm text-slate-300">{m.body}</p>
        </div>
      ))}
    </div>
  );
}

export default function Admin() {
  const { user, isAdmin, signIn } = useAuth();
  const { products } = useProducts({ includeInactive: true });
  const { partners } = usePartners({ includeInactive: true });
  const users = useAllUsers();
  const messages = useMessages();
  const [tab, setTab] = useState<Tab>('offers');

  if (!user) {
    return (
      <EmptyState title="Área restrita (Demo)">
        <p>Entra com a conta <strong>Admin Demo</strong> para gerir o catálogo local.</p>
        <button onClick={() => signIn()} className="btn btn-primary mt-4">Entrar (Demo)</button>
      </EmptyState>
    );
  }
  if (!isAdmin) {
    return (
      <EmptyState title="Sem permissões de administrador">
        A conta atual ({user.email}) é apenas membro. Troca para <strong>Admin Demo</strong> para testar o painel.
      </EmptyState>
    );
  }

  const unread = messages.filter((m) => m.status === 'new').length;
  const totalClicks = products.reduce((sum, p) => sum + (p.clicks ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-extrabold text-white">
          <Shield className="h-7 w-7 text-brand-400" /> Administração (Local)
        </h1>
        <p className="mt-1 text-slate-400">Todas as alterações ficam guardadas apenas no teu navegador (`localStorage`).</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Ofertas ativas', value: products.filter((p) => p.active).length },
          { label: 'Cliques totais', value: totalClicks },
          { label: 'Utilizadores demo', value: users.length },
          { label: 'Mensagens novas', value: unread },
        ].map((k) => (
          <div key={k.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-white">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'offers', label: 'Ofertas', icon: Package },
            { id: 'partners', label: 'Parceiros', icon: Handshake },
            { id: 'users', label: 'Utilizadores', icon: Users },
            { id: 'messages', label: unread ? `Mensagens (${unread})` : 'Mensagens', icon: Mail },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={`chip ${tab === id ? 'chip-active' : ''}`}>
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'offers' && <OffersTab products={products} />}
      {tab === 'partners' && <PartnersTab partners={partners} />}
      {tab === 'users' && <UsersTab users={users} />}
      {tab === 'messages' && <MessagesTab messages={messages} />}
    </div>
  );
}
