import { Link } from 'react-router';
import { ShieldCheck, Sparkles, Tag } from 'lucide-react';

export function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#0f1111]">Sobre Nós</h1>
        <p className="mt-2 text-[#565959]">
          No <strong className="text-[#0f1111]">Descontos Prime PT</strong>, reunimos as melhores oportunidades, mais vendidos por categoria e cupões da Amazon para Portugal.
        </p>
      </div>
      <div className="card space-y-4 p-6 text-[#333333] leading-relaxed">
        <h2 className="text-xl font-bold text-[#0f1111]">A Nossa Missão</h2>
        <p>
          Acreditamos que poupar não deve ser complicado. Organizamos as ofertas mais clicadas e com maiores descontos para que encontres rapidamente o melhor preço.
        </p>
        <h2 className="pt-2 text-xl font-bold text-[#0f1111]">Porquê Nós?</h2>
        <p>
          Enquanto associados da Amazon, podemos receber comissões por compras qualificadas através dos nossos links, sem qualquer custo adicional para ti.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, t: 'Curadoria prática', d: 'Organizado por categoria e relevância.' },
          { icon: Tag, t: 'Cupões de membro', d: 'Códigos extra para perfis registados.' },
          { icon: Sparkles, t: 'Sem custo extra', d: 'O preço final na Amazon é sempre o mesmo.' },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="card p-5">
            <Icon className="h-6 w-6 text-[#e67a00]" />
            <h3 className="mt-3 font-bold text-[#0f1111]">{t}</h3>
            <p className="mt-1 text-sm text-[#565959]">{d}</p>
          </div>
        ))}
      </div>
      <Link to="/ofertas" className="btn btn-primary">Explorar ofertas</Link>
    </div>
  );
}

export function Privacy() {
  return (
    <article className="prose-legal mx-auto max-w-3xl card p-6 sm:p-8">
      <h1 className="text-3xl font-extrabold text-[#0f1111]">Política de Privacidade</h1>
      <h2>1. Dados recolhidos</h2>
      <p>
        Em modo local educativo, todos os dados (preferências, favoritos, mensagens e perfis de demonstração) ficam guardados exclusivamente no <code>localStorage</code> do teu navegador.
      </p>
      <h2>2. Parceiros e afiliação</h2>
      <p>
        Alguns links são de afiliado. Se realizares uma compra através desses links, podemos receber uma comissão sem qualquer custo adicional para ti.
      </p>
      <h2>3. Cookies</h2>
      <p>
        Podes consultar os detalhes na <Link to="/cookies" className="text-[#007185] underline">Política de Cookies</Link>.
      </p>
    </article>
  );
}

export function Cookies() {
  return (
    <article className="prose-legal mx-auto max-w-3xl card p-6 sm:p-8">
      <h1 className="text-3xl font-extrabold text-[#0f1111]">Política de Cookies</h1>
      <h2>1. O que são cookies?</h2>
      <p>Pequenos ficheiros guardados no navegador para recordar preferências e validar ações em parceiros.</p>
      <h2>2. Como gerir</h2>
      <p>Podes aceitar ou recusar cookies no banner ou gerir diretamente nas definições do navegador.</p>
    </article>
  );
}
