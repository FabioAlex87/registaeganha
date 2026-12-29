import { Link } from 'react-router';
import { ShieldCheck, Sparkles, Tag } from 'lucide-react';

export function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Sobre Nós</h1>
        <p className="mt-2 text-slate-400">
          No <strong className="text-white">Regista &amp; Ganha</strong>, dedicamo-nos a encontrar as melhores oportunidades, cupões e descontos exclusivos na Amazon para o mercado português.
        </p>
      </div>
      <div className="card space-y-4 p-6 text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-white">A Nossa Missão</h2>
        <p>
          Acreditamos que poupar não deve ser complicado. A nossa equipa verifica manualmente cada oferta para garantir que obténs o melhor preço possível nos teus produtos favoritos, desde eletrónica de ponta a essenciais para a casa.
        </p>
        <h2 className="pt-2 text-xl font-bold text-white">Porquê Nós?</h2>
        <p>
          Somos afiliados da Amazon e monitorizamos descidas de preço todos os dias. Quando compras através dos nossos links, ajudas a manter o projeto gratuito sem qualquer custo adicional para ti.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, t: 'Curadoria real', d: 'Cada oferta passa por revisão manual.' },
          { icon: Tag, t: 'Cupões de membro', d: 'Códigos extra para utilizadores registados.' },
          { icon: Sparkles, t: 'Sem custo extra', d: 'O preço final na Amazon é sempre o mesmo.' },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="card p-5">
            <Icon className="h-6 w-6 text-brand-400" />
            <h3 className="mt-3 font-semibold text-white">{t}</h3>
            <p className="mt-1 text-sm text-slate-400">{d}</p>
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
      <h1 className="text-3xl font-extrabold text-white">Política de Privacidade</h1>
      <h2>1. Dados recolhidos</h2>
      <p>
        Se criares conta através do Google, guardamos apenas o teu nome, endereço de email, fotografia de perfil, categorias de interesse e ofertas favoritas. Se enviares uma mensagem de contacto, guardamos o respetivo conteúdo para poder responder.
      </p>
      <h2>2. Parceiros e afiliação</h2>
      <p>
        Alguns links são de afiliado. Se realizares uma ação (ex.: registo ou compra) através desses links, podemos receber uma comissão sem qualquer custo adicional para ti. Os parceiros podem registar essa ação recorrendo a cookies ou identificadores equivalentes.
      </p>
      <h2>3. Cookies e tecnologia semelhante</h2>
      <p>
        Utilizamos cookies essenciais para o funcionamento do site e cookies de afiliação para medir conversões. Detalhes completos estão na <Link to="/cookies" className="text-brand-300 underline">Política de Cookies</Link>.
      </p>
      <h2>4. Conservação</h2>
      <ul>
        <li>Preferências de cookies: guardadas no teu dispositivo até serem limpas.</li>
        <li>Dados de conta e favoritos: mantidos enquanto a conta estiver ativa.</li>
      </ul>
      <h2>5. Direitos</h2>
      <p>Podes pedir a eliminação dos teus dados ou esclarecer qualquer questão de privacidade contactando-nos.</p>
      <h2>6. Contacto</h2>
      <p>Email dedicado: <a href="mailto:registaeganha@proton.me" className="text-brand-300 underline">registaeganha@proton.me</a></p>
    </article>
  );
}

export function Cookies() {
  return (
    <article className="prose-legal mx-auto max-w-3xl card p-6 sm:p-8">
      <h1 className="text-3xl font-extrabold text-white">Política de Cookies</h1>
      <h2>1. O que são cookies?</h2>
      <p>
        Cookies são pequenos ficheiros de texto armazenados no teu dispositivo para recordar preferências e validar ações feitas a partir do site.
      </p>
      <h2>2. Tipos de cookies utilizados</h2>
      <ul>
        <li><strong>Essenciais</strong> – necessários para o funcionamento básico do site, sessão e segurança.</li>
        <li><strong>Afiliação/Performance</strong> – ajudam a validar registos ou compras feitos através dos nossos links.</li>
        <li><strong>Analíticos anónimos</strong> – ajudam a perceber quais as ofertas mais úteis.</li>
      </ul>
      <h2>3. Duração típica</h2>
      <ul>
        <li>Preferências de consentimento: até serem limpas no navegador.</li>
        <li>Cookies de afiliação: definidos pelos parceiros (ex.: Amazon); normalmente entre 24 horas e 30 dias.</li>
      </ul>
      <h2>4. Como gerir</h2>
      <p>Podes aceitar ou recusar cookies não essenciais no banner ou gerir cookies diretamente nas definições do navegador.</p>
      <h2>5. Consentimento e revogação</h2>
      <p>Prosseguir sem aceitar ativa apenas os cookies essenciais. Podes revogar a escolha a qualquer momento.</p>
    </article>
  );
}
