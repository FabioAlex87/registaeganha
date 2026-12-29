import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Mail, Send } from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { friendlyError, handleFirestoreError, OperationType } from '../lib/firestoreErrors';

export default function Contact() {
  const { user, ensureSignedIn } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.displayName || '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = await ensureSignedIn();
    if (!u) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'messages'), {
        ownerId: u.uid,
        name: (name.trim() || u.displayName || 'Utilizador').slice(0, 120),
        email: (u.email || '').slice(0, 200),
        subject: subject.trim().slice(0, 140),
        body: body.trim().slice(0, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setSubject('');
      setBody('');
      toast('Mensagem enviada!');
    } catch (err) {
      toast(friendlyError(err), 'error');
      handleFirestoreError(err, OperationType.CREATE, 'messages');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Contacto</h1>
        <p className="mt-1 text-slate-400">Tens alguma dúvida sobre um cupão ou sugestão de parceria?</p>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-6">
        {sent && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
            Obrigado! A tua mensagem foi recebida.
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
            {user ? `A enviar como ${user.email}` : 'Serás convidado a entrar com Google ao enviar.'}
          </span>
          <button type="submit" disabled={sending} className="btn btn-primary">
            <Send className="h-4 w-4" /> {sending ? 'A enviar…' : 'Enviar mensagem'}
          </button>
        </div>
      </form>

      <div className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-bold text-white">Prefere email direto?</h2>
          <p className="text-sm text-slate-400">Escreve diretamente para a nossa caixa de entrada.</p>
        </div>
        <a href="mailto:registaeganha@proton.me" className="btn btn-ghost">
          <Mail className="h-4 w-4" /> registaeganha@proton.me
        </a>
      </div>
    </div>
  );
}
