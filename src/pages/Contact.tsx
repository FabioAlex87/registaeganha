import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { makeId, updateDB } from '../lib/localStore';

export default function Contact() {
  const { user, ensureSignedIn } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.displayName || '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = await ensureSignedIn();
    if (!u) return;
    updateDB((db) => {
      db.messages.push({
        id: makeId('msg'),
        ownerId: u.uid,
        name: (name.trim() || u.displayName || 'Utilizador').slice(0, 120),
        email: u.email,
        subject: subject.trim().slice(0, 140),
        body: body.trim().slice(0, 2000),
        status: 'new',
        createdAt: Date.now(),
      });
    });
    setSent(true);
    setSubject('');
    setBody('');
    toast('Mensagem guardada localmente!');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Contacto</h1>
        <p className="mt-1 text-slate-400">Em modo local, as mensagens ficam guardadas na caixa de entrada do painel de administração.</p>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-6">
        {sent && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
            Obrigado! A mensagem foi guardada localmente para fins educativos.
          </div>
        )}
        <div>
          <label className="label" htmlFor="c-name">Nome</label>
          <input id="c-name" className="input" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder={user?.displayName || 'O teu nome'} />
        </div>
        <div>
          <label className="label" htmlFor="c-subject">Assunto</label>
          <input id="c-subject" className="input" required minLength={3} maxLength={140} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ex.: Dúvida sobre um cupão" />
        </div>
        <div>
          <label className="label" htmlFor="c-body">Mensagem</label>
          <textarea id="c-body" className="input min-h-36" required minLength={10} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Escreve aqui a tua mensagem…" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {user ? `A enviar como ${user.email}` : 'Entra com um perfil Demo ao enviar.'}
          </span>
          <button type="submit" className="btn btn-primary">
            <Send className="h-4 w-4" /> Enviar mensagem
          </button>
        </div>
      </form>

      <div className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-bold text-white">Email</h2>
          <p className="text-sm text-slate-400">Exemplo estático de contacto direto.</p>
        </div>
        <a href="mailto:registaeganha@proton.me" className="btn btn-ghost">
          <Mail className="h-4 w-4" /> registaeganha@proton.me
        </a>
      </div>
    </div>
  );
}
