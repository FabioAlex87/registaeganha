import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Cookie } from 'lucide-react';

const KEY = 'cookiesChoice';

export default function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(KEY)) {
      const t = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  if (!show) return null;
  const choose = (v: 'accepted' | 'rejected') => {
    localStorage.setItem(KEY, v);
    setShow(false);
  };

  return (
    <div role="dialog" aria-label="Preferências de cookies" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-2xl">
      <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <Cookie className="hidden h-8 w-8 shrink-0 text-brand-400 sm:block" />
        <p className="flex-1 text-sm text-slate-300">
          Usamos cookies essenciais e de afiliação para o site funcionar e medir conversões.{' '}
          <Link to="/cookies" className="text-brand-300 underline">Saber mais</Link>
        </p>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => choose('rejected')}>Recusar</button>
          <button className="btn btn-primary" onClick={() => choose('accepted')}>Aceitar</button>
        </div>
      </div>
    </div>
  );
}
