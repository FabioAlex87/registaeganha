import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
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
import { useCoupons, usePartners, useProducts } from '../hooks/useData';
import { db } from '../lib/firebase';
import { friendlyError, handleFirestoreError, OperationType, reportFirestoreError } from '../lib/firestoreErrors';
import { CATEGORIES, PARTNER_CATEGORIES, categoryName } from '../lib/categories';
import { formatDate, formatPrice } from '../lib/format';
import type { Message, PartnerLink, Product, UserProfile } from '../lib/types';
import { EmptyState } from '../components/ProductGrid';

type Tab = 'offers' | 'partners' | 'users' | 'messages';

function slugId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

// ---------- Products Tab ----------
function OffersTab({ products }: { products: Product[] }) {
  const { user } = useAuth();
  const coupons = useCoupons();
  const toast = useToast();
  const [editing, setEditing] = useState<Partial<Product> & { coupon?: string } | null>(null);
  const [saving, setSaving] = useState(false);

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

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !user) return;
    setSaving(true);
    const id = editing.id || slugId('prod');
    const couponCode = (editing.coupon || '').trim().slice(0, 64);
    try {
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
        updatedAt: serverTimestamp(),
      };
      if (editing.id) {
        await updateDoc(doc(db, 'products', id), base);
      } else {
        await setDoc(doc(db, 'products', id), {
          ...base,
          clicks: 0,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
        });
      }
      if (couponCode) {
        await setDoc(doc(db, 'coupons', id), { productId: id, code: couponCode, updatedAt: serverTimestamp() });
      } else if (coupons[id]) {
        await deleteDoc(doc(db, 'coupons', id));
      }
      toast(editing.id ? 'Oferta atualizada' : 'Oferta criada');
      setEditing(null);
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, editing.id ? OperationType.UPDATE : OperationType.CREATE, `products/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Product) => {
    if (!confirm(`Eliminar "${p.title}"?`)) return;
    try {
      await deleteDoc(doc(db, 'products', p.id));
      if (coupons[p.id]) await deleteDoc(doc(db, 'coupons', p.id));
      toast('Oferta eliminada', 'info');
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.DELETE, `products/${p.id}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{products.length} ofertas no catálogo</p>
        <button onClick={openNew} className="btn btn-primary">
          <Plus className="h-4 w-4" /> Nova oferta
        </button>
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
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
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
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'A guardar…' : 'Guardar'}</button>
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
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost p-2" aria-label="Abrir link">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button onClick={() => openEdit(p)} className="btn btn-ghost p-2" aria-label="Editar">
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button onClick={() => remove(p)} className="btn btn-danger p-2" aria-label="Eliminar">
                      <Trash2 className="h-4 w-4" />
                    </button>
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

// ---------- Partners Tab ----------
function PartnersTab({ partners }: { partners: PartnerLink[] }) {
  const toast = useToast();
  const [editing, setEditing] = useState<(Partial<PartnerLink> & { featuresText?: string }) | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () =>
    setEditing({
      name: '',
      badge: '',
      category: PARTNER_CATEGORIES[0].id,
      description: '',
      featuresText: '',
      url: '',
      cta: 'Abrir',
      img: '',
      order: partners.length + 1,
      active: true,
    });

  const openEdit = (p: PartnerLink) => setEditing({ ...p, featuresText: (p.features || []).join(', ') });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const id = editing.id || slugId('part');
    try {
      await setDoc(doc(db, 'partnerLinks', id), {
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
        updatedAt: serverTimestamp(),
      });
      toast(editing.id ? 'Parceiro atualizado' : 'Parceiro criado');
      setEditing(null);
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.WRITE, `partnerLinks/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: PartnerLink) => {
    if (!confirm(`Eliminar "${p.name}"?`)) return;
    try {
      await deleteDoc(doc(db, 'partnerLinks', p.id));
      toast('Parceiro eliminado', 'info');
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.DELETE, `partnerLinks/${p.id}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{partners.length} parceiros</p>
        <button onClick={openNew} className="btn btn-primary">
          <Plus className="h-4 w-4" /> Novo parceiro
        </button>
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
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'A guardar…' : 'Guardar'}</button>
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

// ---------- Users Tab ----------
function UsersTab({ users, adminIds }: { users: UserProfile[]; adminIds: Set<string> }) {
  const { user: me } = useAuth();
  const toast = useToast();

  const toggleBlock = async (u: UserProfile) => {
    const next = u.status === 'blocked' ? 'active' : 'blocked';
    try {
      await updateDoc(doc(db, 'users', u.uid), { status: next });
      toast(next === 'blocked' ? 'Utilizador suspenso' : 'Utilizador reativado');
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.UPDATE, `users/${u.uid}`);
    }
  };

  const toggleAdmin = async (u: UserProfile) => {
    const isAdm = adminIds.has(u.uid);
    if (isAdm && u.uid === me?.uid) {
      toast('Não podes remover o teu próprio acesso de administrador.', 'info');
      return;
    }
    try {
      if (isAdm) {
        await deleteDoc(doc(db, 'admins', u.uid));
        toast('Permissão de admin removida', 'info');
      } else {
        await setDoc(doc(db, 'admins', u.uid), {
          uid: u.uid,
          email: u.email,
          grantedBy: me?.uid || 'admin',
          createdAt: serverTimestamp(),
        });
        toast('Utilizador promovido a administrador');
      }
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, isAdm ? OperationType.DELETE : OperationType.CREATE, `admins/${u.uid}`);
    }
  };

  return (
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
          {users.map((u) => {
            const adm = adminIds.has(u.uid);
            const blocked = u.status === 'blocked';
            return (
              <tr key={u.uid}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {u.photoURL ? (
                      <img src={u.photoURL} alt="" className="h-8 w-8 rounded-full" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-xs font-bold">{(u.displayName || u.email || '?')[0]?.toUpperCase()}</div>
                    )}
                    <div>
                      <p className="font-medium text-white">{u.displayName || 'Sem nome'}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400">{formatDate(u.lastLoginAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {adm && <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs text-brand-300">Admin</span>}
                    {blocked ? (
                      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-300">Suspenso</span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">Ativo</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => toggleAdmin(u)} className="btn btn-ghost p-2" title={adm ? 'Remover admin' : 'Promover a admin'}>
                      {adm ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                    </button>
                    {u.uid !== me?.uid && (
                      <button onClick={() => toggleBlock(u)} className={blocked ? 'btn btn-ghost p-2' : 'btn btn-danger p-2'} title={blocked ? 'Reativar' : 'Suspender'}>
                        {blocked ? <Check className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ---------- Messages Tab ----------
function MessagesTab({ messages }: { messages: Message[] }) {
  const toast = useToast();

  const markRead = async (m: Message) => {
    try {
      await updateDoc(doc(db, 'messages', m.id), { status: 'read' });
      toast('Marcada como lida');
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.UPDATE, `messages/${m.id}`);
    }
  };

  const remove = async (m: Message) => {
    if (!confirm('Eliminar esta mensagem?')) return;
    try {
      await deleteDoc(doc(db, 'messages', m.id));
      toast('Mensagem eliminada', 'info');
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.DELETE, `messages/${m.id}`);
    }
  };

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
                <button onClick={() => markRead(m)} className="btn btn-ghost p-2" title="Marcar como lida"><Check className="h-4 w-4" /></button>
              )}
              <button onClick={() => remove(m)} className="btn btn-danger p-2" title="Eliminar"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          <p className="whitespace-pre-wrap text-sm text-slate-300">{m.body}</p>
        </div>
      ))}
    </div>
  );
}

// ---------- Main ----------
export default function Admin() {
  const { user, isAdmin, loading: authLoading, signIn } = useAuth();
  const { products } = useProducts({ includeInactive: true });
  const { partners } = usePartners({ includeInactive: true });
  const [tab, setTab] = useState<Tab>('offers');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [adminIds, setAdminIds] = useState<Set<string>>(new Set());
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    const u1 = onSnapshot(
      collection(db, 'users'),
      (snap) => setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() }) as UserProfile)),
      (err) => reportFirestoreError(err, OperationType.LIST, 'users'),
    );
    const u2 = onSnapshot(
      collection(db, 'admins'),
      (snap) => setAdminIds(new Set(snap.docs.map((d) => d.id))),
      (err) => reportFirestoreError(err, OperationType.LIST, 'admins'),
    );
    const u3 = onSnapshot(
      collection(db, 'messages'),
      (snap) =>
        setMessages(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }) as Message)
            .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)),
        ),
      (err) => reportFirestoreError(err, OperationType.LIST, 'messages'),
    );
    return () => {
      u1();
      u2();
      u3();
    };
  }, [user, isAdmin]);

  if (authLoading) return <div className="card h-48 animate-pulse" />;
  if (!user) {
    return (
      <EmptyState title="Área restrita">
        <p>Entra com a tua conta Google de administrador.</p>
        <button onClick={() => signIn()} className="btn btn-primary mt-4">Entrar com Google</button>
      </EmptyState>
    );
  }
  if (!isAdmin) {
    return (
      <EmptyState title="Sem permissões de administrador">
        A tua conta ({user.email}) não tem acesso ao painel de administração.
      </EmptyState>
    );
  }

  const unread = messages.filter((m) => m.status === 'new').length;
  const totalClicks = products.reduce((sum, p) => sum + (p.clicks ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-extrabold text-white">
          <Shield className="h-7 w-7 text-brand-400" /> Administração
        </h1>
        <p className="mt-1 text-slate-400">Gere o catálogo, parceiros, utilizadores e mensagens em tempo real.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Ofertas ativas', value: products.filter((p) => p.active).length },
          { label: 'Cliques totais', value: totalClicks },
          { label: 'Utilizadores', value: users.length },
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
      {tab === 'users' && <UsersTab users={users} adminIds={adminIds} />}
      {tab === 'messages' && <MessagesTab messages={messages} />}
    </div>
  );
}
