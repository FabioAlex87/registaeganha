import { useState } from 'react';
import {
  Ban,
  Check,
  Edit3,
  ExternalLink,
  Handshake,
  Link2,
  Mail,
  Package,
  Plus,
  RefreshCw,
  Shield,
  ShieldOff,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAllUsers, useCoupons, useMessages, usePartners, useProducts, useSettings } from '../hooks/useData';
import { makeId, updateDB } from '../lib/localStore';
import { applyAffiliateTag, bestSellerScore, buildAffiliateUrlFromAsin, extractAsin, getBestSellersByCategory } from '../lib/affiliate';
import { CATEGORIES, PARTNER_CATEGORIES, categoryName } from '../lib/categories';
import { formatDate, formatPrice } from '../lib/format';
import type { Message, PartnerLink, Product, UserProfile } from '../lib/types';
import { EmptyState } from '../components/ProductGrid';

type Tab = 'offers' | 'affiliate' | 'partners' | 'users' | 'messages';

function AffiliateTab({ products }: { products: Product[] }) {
  const { user } = useAuth();
  const settings = useSettings();
  const toast = useToast();
  const [tag, setTag] = useState(settings.affiliateTag);
  const [domain, setDomain] = useState(settings.affiliateDomain);
  const [autoApply, setAutoApply] = useState(settings.autoApplyAffiliateTag);

  const [asinInput, setAsinInput] = useState('');
  const [impTitle, setImpTitle] = useState('');
  const [impCategory, setImpCategory] = useState(CATEGORIES[12].id);
  const [impPrice, setImpPrice] = useState('');
  const [impOldPrice, setImpOldPrice] = useState('');
  const [impImg, setImpImg] = useState('');

  const byCat = getBestSellersByCategory(products, 3);
  const extracted = extractAsin(asinInput);
  const previewUrl = extracted ? buildAffiliateUrlFromAsin(extracted, { affiliateTag: tag, affiliateDomain: domain, autoApplyAffiliateTag: autoApply }) : '';

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateDB((db) => {
      db.settings = {
        affiliateTag: tag.trim(),
        affiliateDomain: domain.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '') || 'amazon.es',
        autoApplyAffiliateTag: autoApply,
      };
    });
    toast('Configurações de afiliado guardadas!');
  };

  const applyToAll = () => {
    let changed = 0;
    const current = { affiliateTag: tag.trim(), affiliateDomain: domain.trim() || 'amazon.es', autoApplyAffiliateTag: autoApply };
    updateDB((db) => {
      db.settings = current;
      for (const p of db.products) {
        const next = applyAffiliateTag(p.link, current);
        if (next !== p.link) {
          p.link = next;
          changed++;
        }
      }
    });
    toast(changed > 0 ? `Tag aplicada em ${changed} oferta(s) Amazon!` : 'Links atualizados (ou são links encurtados amzn.to)');
  };

  const importProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !previewUrl) return;
    const id = makeId('prod');
    updateDB((db) => {
      db.products.unshift({
        id,
        title: impTitle.trim().slice(0, 160),
        description: `ASIN: ${extracted}`,
        category: impCategory,
        price: parseFloat(impPrice) || 0,
        oldPrice: impOldPrice ? parseFloat(impOldPrice) : null,
        img: impImg.trim(),
        link: previewUrl,
        isPopular: true,
        exclusive: false,
        active: true,
        clicks: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        createdBy: user.uid,
      });
    });
    setAsinInput('');
    setImpTitle('');
    setImpPrice('');
    setImpOldPrice('');
    setImpImg('');
    toast('Produto adicionado com link de afiliado!');
  };

  return (
    <div className="space-y-5">
      <form onSubmit={saveSettings} className="card space-y-4 p-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f1111]">
            <Link2 className="h-5 w-5 text-[#e67a00]" /> Tag de Afiliado Amazon
          </h2>
          <p className="text-xs text-[#565959]">
            Aplica automaticamente o teu código de associado aos links <code>amazon.*</code> (links curtos <code>amzn.to</code> já trazem a tag embutida).
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Associate Tag</label>
            <input className="input font-mono" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="ex.: o-teu-tag-21" />
          </div>
          <div>
            <label className="label">Domínio Amazon</label>
            <select className="input" value={domain} onChange={(e) => setDomain(e.target.value)}>
              <option value="amazon.es">amazon.es (Portugal / Espanha)</option>
              <option value="amazon.de">amazon.de</option>
              <option value="amazon.fr">amazon.fr</option>
              <option value="amazon.it">amazon.it</option>
              <option value="amazon.co.uk">amazon.co.uk</option>
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-[#333333] cursor-pointer">
          <input type="checkbox" checked={autoApply} onChange={(e) => setAutoApply(e.target.checked)} />
          Aplicar automaticamente a tag nos botões “Ver na Amazon”
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary">Guardar configuração</button>
          <button type="button" onClick={applyToAll} className="btn btn-ghost">
            <RefreshCw className="h-4 w-4" /> Aplicar a todos os produtos
          </button>
        </div>
      </form>

      <form onSubmit={importProduct} className="card space-y-4 p-5">
        <div>
          <h2 className="text-lg font-bold text-[#0f1111]">Importar rapidamente por URL ou ASIN</h2>
          <p className="text-xs text-[#565959]">Cola o link de um produto da Amazon ou o código ASIN (10 caracteres) para gerar o link de afiliado automaticamente.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">URL da Amazon ou ASIN</label>
            <input className="input font-mono" value={asinInput} onChange={(e) => setAsinInput(e.target.value)} placeholder="https://www.amazon.es/dp/B0EXAMPLE1 ou B0EXAMPLE1" required />
            {previewUrl && (
              <p className="mt-1.5 rounded bg-[#f0f2f2] px-2.5 py-1 text-xs font-mono text-[#007600] break-all">
                Link gerado: {previewUrl}
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="label">Título do produto</label>
            <input className="input" value={impTitle} onChange={(e) => setImpTitle(e.target.value)} required placeholder="Nome do produto" />
          </div>
          <div>
            <label className="label">Categoria</label>
            <select className="input" value={impCategory} onChange={(e) => setImpCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">URL da imagem (opcional)</label>
            <input className="input" type="url" value={impImg} onChange={(e) => setImpImg(e.target.value)} placeholder="https://m.media-amazon.com/..." />
          </div>
          <div>
            <label className="label">Preço (€)</label>
            <input className="input" type="number" step="0.01" min="0" required value={impPrice} onChange={(e) => setImpPrice(e.target.value)} />
          </div>
          <div>
            <label className="label">Preço anterior (€, opcional)</label>
            <input className="input" type="number" step="0.01" min="0" value={impOldPrice} onChange={(e) => setImpOldPrice(e.target.value)} />
          </div>
        </div>
        <button type="submit" disabled={!previewUrl} className="btn btn-cta">
          <Plus className="h-4 w-4" /> Adicionar com link de afiliado
        </button>
      </form>

      <div className="card space-y-3 p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f1111]">
          <Trophy className="h-5 w-5 text-[#e67a00]" /> Ranking automático por categoria
        </h2>
        <p className="text-xs text-[#565959]">Pontuação = (cliques × 5) + (% desconto × 1,5) + destaque (+20) + exclusivo (+10).</p>
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(byCat).map(([cat, list]) => (
            <div key={cat} className="rounded-lg border border-[#d5d9d9] bg-[#f7fafa] p-3">
              <h3 className="mb-2 text-sm font-bold text-[#007185]">{categoryName(cat)}</h3>
              <ol className="space-y-1 text-xs text-[#0f1111]">
                {list.map((p, i) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <span className="truncate"><strong>#{i + 1}</strong> {p.title}</span>
                    <span className="shrink-0 font-mono text-[#565959]">{Math.round(bestSellerScore(p))} pts</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OffersTab({ products }: { products: Product[] }) {
  const { user } = useAuth();
  const coupons = useCoupons();
  const toast = useToast();
  const [editing, setEditing] = useState<(Partial<Product> & { coupon?: string }) | null>(null);

  const openNew = () =>
    setEditing({ title: '', description: '', category: CATEGORIES[0].id, price: 0, oldPrice: null, img: '', link: '', isPopular: false, exclusive: false, active: true, coupon: '' });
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
      if (idx >= 0) db.products[idx] = { ...db.products[idx], ...base };
      else db.products.unshift({ id, ...base, clicks: 0, createdAt: Date.now(), createdBy: user.uid });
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
        <p className="text-sm text-[#565959]">{products.length} ofertas no catálogo</p>
        <button onClick={openNew} className="btn btn-primary"><Plus className="h-4 w-4" /> Nova oferta</button>
      </div>

      {editing && (
        <form onSubmit={save} className="card space-y-4 border-[#ff9900] p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0f1111]">{editing.id ? 'Editar oferta' : 'Nova oferta'}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-[#565959] hover:text-[#0f1111] cursor-pointer" aria-label="Fechar"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Título</label><input className="input" required maxLength={160} value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Descrição</label><textarea className="input min-h-20" maxLength={600} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
            <div>
              <label className="label">Categoria</label>
              <select className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="label">Cupão (opcional)</label><input className="input font-mono" maxLength={64} value={editing.coupon || ''} onChange={(e) => setEditing({ ...editing, coupon: e.target.value })} placeholder="EX.: POUPA20" /></div>
            <div><label className="label">Preço (€)</label><input className="input" type="number" step="0.01" min="0" required value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) })} /></div>
            <div><label className="label">Preço anterior (€, opcional)</label><input className="input" type="number" step="0.01" min="0" value={editing.oldPrice ?? ''} onChange={(e) => setEditing({ ...editing, oldPrice: e.target.value ? parseFloat(e.target.value) : null })} /></div>
            <div><label className="label">URL da imagem</label><input className="input" type="url" maxLength={500} value={editing.img || ''} onChange={(e) => setEditing({ ...editing, img: e.target.value })} /></div>
            <div><label className="label">Link de afiliado</label><input className="input" type="url" required maxLength={500} value={editing.link || ''} onChange={(e) => setEditing({ ...editing, link: e.target.value })} /></div>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-[#333333]">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Ativa</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={Boolean(editing.isPopular)} onChange={(e) => setEditing({ ...editing, isPopular: e.target.checked })} /> Mais vendido / destaque</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={Boolean(editing.exclusive)} onChange={(e) => setEditing({ ...editing, exclusive: e.target.checked })} /> Exclusiva</label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#d5d9d9] bg-[#f7fafa] text-xs uppercase text-[#565959]">
            <tr>
              <th className="px-4 py-3">Oferta</th>
              <th className="px-4 py-3">Preço</th>
              <th className="px-4 py-3">Cliques</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eaeded]">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-[#f7fafa]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.img || `${import.meta.env.BASE_URL}logo.png`} alt="" className="h-10 w-10 rounded border border-[#eaeded] bg-white object-contain p-0.5" />
                    <div className="min-w-0">
                      <p className="max-w-xs truncate font-semibold text-[#0f1111]">{p.title}</p>
                      <p className="text-xs text-[#565959]">{categoryName(p.category)}{coupons[p.id] ? ` · Cupão: ${coupons[p.id]}` : ''}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap font-medium text-[#0f1111]">{formatPrice(p.price)}</td>
                <td className="px-4 py-3 text-[#333333]">{p.clicks ?? 0}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>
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

  const openNew = () => setEditing({ name: '', badge: '', category: PARTNER_CATEGORIES[0].id, description: '', featuresText: '', url: '', cta: 'Abrir', img: '', order: partners.length + 1, active: true });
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
    updateDB((db) => { db.partners = db.partners.filter((x) => x.id !== p.id); });
    toast('Parceiro eliminado', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#565959]">{partners.length} parceiros</p>
        <button onClick={openNew} className="btn btn-primary"><Plus className="h-4 w-4" /> Novo parceiro</button>
      </div>
      {editing && (
        <form onSubmit={save} className="card space-y-4 border-[#ff9900] p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0f1111]">{editing.id ? 'Editar parceiro' : 'Novo parceiro'}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-[#565959] hover:text-[#0f1111] cursor-pointer"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Nome</label><input className="input" required value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className="label">Badge</label><input className="input" required value={editing.badge || ''} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} /></div>
            <div>
              <label className="label">Categoria</label>
              <select className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {PARTNER_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="label">Ordem</label><input className="input" type="number" value={editing.order ?? 0} onChange={(e) => setEditing({ ...editing, order: parseInt(e.target.value, 10) || 0 })} /></div>
            <div className="sm:col-span-2"><label className="label">Descrição</label><input className="input" required value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Destaques (vírgula)</label><input className="input" value={editing.featuresText || ''} onChange={(e) => setEditing({ ...editing, featuresText: e.target.value })} /></div>
            <div><label className="label">URL</label><input className="input" type="url" required value={editing.url || ''} onChange={(e) => setEditing({ ...editing, url: e.target.value })} /></div>
            <div><label className="label">Texto do botão</label><input className="input" required value={editing.cta || ''} onChange={(e) => setEditing({ ...editing, cta: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-[#333333] cursor-pointer"><input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Ativo</label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </div>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#d5d9d9] bg-[#f7fafa] text-xs uppercase text-[#565959]">
            <tr><th className="px-4 py-3">Parceiro</th><th className="px-4 py-3">Categoria</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3 text-right">Ações</th></tr>
          </thead>
          <tbody className="divide-y divide-[#eaeded]">
            {partners.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold text-[#0f1111]">{p.name} <span className="text-xs font-normal text-[#565959]">· {p.badge}</span></td>
                <td className="px-4 py-3 text-[#333333]">{p.category}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>{p.active ? 'Ativo' : 'Oculto'}</span></td>
                <td className="px-4 py-3"><div className="flex justify-end gap-1"><button onClick={() => openEdit(p)} className="btn btn-ghost p-2"><Edit3 className="h-4 w-4" /></button><button onClick={() => remove(p)} className="btn btn-danger p-2"><Trash2 className="h-4 w-4" /></button></div></td>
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
      db.users.push({ uid: makeId('demo'), displayName: name.trim(), email: email.trim(), photoURL: '', status: 'active', isAdmin: false, prefs: { categories: [] }, createdAt: Date.now(), lastLoginAt: Date.now() });
    });
    setName('');
    setEmail('');
    toast('Utilizador de demonstração criado');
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
          <thead className="border-b border-[#d5d9d9] bg-[#f7fafa] text-xs uppercase text-[#565959]">
            <tr><th className="px-4 py-3">Utilizador</th><th className="px-4 py-3">Último acesso</th><th className="px-4 py-3">Perfil</th><th className="px-4 py-3 text-right">Ações</th></tr>
          </thead>
          <tbody className="divide-y divide-[#eaeded]">
            {users.map((u) => (
              <tr key={u.uid}>
                <td className="px-4 py-3"><p className="font-semibold text-[#0f1111]">{u.displayName}</p><p className="text-xs text-[#565959]">{u.email}</p></td>
                <td className="px-4 py-3 text-[#565959]">{formatDate(u.lastLoginAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {u.isAdmin && <span className="rounded-full bg-[#fff4e5] border border-[#ffd699] px-2 py-0.5 text-xs font-semibold text-[#c45500]">Admin</span>}
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${u.status === 'blocked' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>{u.status === 'blocked' ? 'Suspenso' : 'Ativo'}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {u.uid !== me?.uid && (
                    <div className="flex justify-end gap-1">
                      <button onClick={() => { updateDB((db) => { const t = db.users.find((x) => x.uid === u.uid); if (t) t.isAdmin = !t.isAdmin; }); toast('Perfil atualizado'); }} className="btn btn-ghost p-2">{u.isAdmin ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />}</button>
                      <button onClick={() => { updateDB((db) => { const t = db.users.find((x) => x.uid === u.uid); if (t) t.status = t.status === 'blocked' ? 'active' : 'blocked'; }); toast('Estado atualizado'); }} className={u.status === 'blocked' ? 'btn btn-ghost p-2' : 'btn btn-danger p-2'}>{u.status === 'blocked' ? <Check className="h-4 w-4" /> : <Ban className="h-4 w-4" />}</button>
                    </div>
                  )}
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
        <div key={m.id} className={`card p-5 space-y-2 ${m.status === 'new' ? 'border-[#ff9900]' : ''}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-[#0f1111] flex items-center gap-2">{m.subject}{m.status === 'new' && <span className="rounded bg-[#ff9900] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#131921]">Nova</span>}</h3>
              <p className="text-xs text-[#565959]">{m.name} · {m.email} · {formatDate(m.createdAt)}</p>
            </div>
            <div className="flex gap-1">
              {m.status === 'new' && <button onClick={() => { updateDB((db) => { const t = db.messages.find((x) => x.id === m.id); if (t) t.status = 'read'; }); toast('Marcada como lida'); }} className="btn btn-ghost p-2"><Check className="h-4 w-4" /></button>}
              <button onClick={() => { updateDB((db) => { db.messages = db.messages.filter((x) => x.id !== m.id); }); toast('Eliminada', 'info'); }} className="btn btn-danger p-2"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          <p className="whitespace-pre-wrap text-sm text-[#333333]">{m.body}</p>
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
  const [tab, setTab] = useState<Tab>('affiliate');

  if (!user) {
    return (
      <EmptyState title="Área restrita (Demo)">
        <p>Entra com a conta <strong>Admin Demo</strong> para gerir o catálogo e links de afiliado.</p>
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
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-extrabold text-[#0f1111]">
          <Shield className="h-7 w-7 text-[#e67a00]" /> Administração
        </h1>
        <p className="mt-1 text-sm text-[#565959]">Modo local: todas as alterações ficam guardadas no teu navegador.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Ofertas ativas', value: products.filter((p) => p.active).length },
          { label: 'Cliques totais', value: totalClicks },
          { label: 'Utilizadores demo', value: users.length },
          { label: 'Mensagens novas', value: unread },
        ].map((k) => (
          <div key={k.label} className="card p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#565959]">{k.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-[#0f1111]">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'affiliate', label: 'Afiliados & Auto-Top', icon: Link2 },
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

      {tab === 'affiliate' && <AffiliateTab products={products} />}
      {tab === 'offers' && <OffersTab products={products} />}
      {tab === 'partners' && <PartnersTab partners={partners} />}
      {tab === 'users' && <UsersTab users={users} />}
      {tab === 'messages' && <MessagesTab messages={messages} />}
    </div>
  );
}
