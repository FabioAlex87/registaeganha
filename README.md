# Descontos Prime PT

[![Deploy to GitHub Pages](https://github.com/FabioAlex87/registaeganha/actions/workflows/pages.yml/badge.svg?branch=v2-react-firebase)](https://github.com/FabioAlex87/registaeganha/actions/workflows/pages.yml)

> **Aviso importante:** este projeto serve **exclusivamente para testes e aprendizagem**. Não utiliza backend real, base de dados externa, autenticação real nem chaves de API — todos os dados são guardados localmente no navegador (`localStorage`).

🔗 **Demo online (GitHub Pages):** https://fabioalex87.github.io/registaeganha/

---

## Sobre o projeto

**Descontos Prime PT** é uma aplicação web moderna (SPA) inspirada no visual claro de loja da Amazon, construída para explorar boas práticas de frontend com React, TypeScript, Tailwind CSS e Vite.

Evoluiu a partir de um site estático antigo (preservado em [`legacy/`](legacy/)) para uma arquitetura componentizada com:
- Catálogo dinâmico de ofertas e categorias;
- Ranking automático de **mais vendidos por categoria**;
- Simulação de perfis de utilizador (Membro e Administrador);
- Gestor de links de afiliado e importador rápido por URL/ASIN;
- Publicação automática no **GitHub Pages** via GitHub Actions.

---

## Funcionalidades

- **Página inicial (`/`):**
  - Banner principal com estatísticas em tempo real do catálogo;
  - Faixa de navegação rápida por categorias;
  - Secção **Top Mais Vendidos** com badges de posição (`#1`, `#2`, `#3`…);
  - Secção **Maiores descontos**;
  - Secções automáticas de **Mais vendidos por categoria**.
- **Todas as ofertas (`/ofertas`):**
  - Pesquisa sem sensibilidade a acentos;
  - Filtros por categoria e ordenação sincronizados no URL (`?cat=`, `?q=`, `?sort=`).
- **Detalhe da oferta (`/oferta/:id`):**
  - Preço atual, preço anterior, percentagem de desconto;
  - Cupão exclusivo visível apenas para utilizadores com sessão demo iniciada;
  - Botão de guardar nos favoritos e ofertas relacionadas.
- **Parceiros (`/parceiros`):**
  - Diretório filtrável por categoria com botão de copiar link.
- **Favoritos (`/favoritos`):**
  - Lista de ofertas guardadas por perfil de utilizador.
- **Conta (`/conta`):**
  - Escolha de categorias de interesse;
  - Botão para **Repor dados de demonstração** (restaura o `localStorage` para o estado inicial).
- **Contacto (`/contacto`):**
  - Formulário que grava mensagens localmente na caixa de entrada do painel de administração.
- **Painel de Administração (`/admin`):**
  - **Afiliados & Auto-Top:** configuração da Associate Tag da Amazon (pré-preenchida com `registaeganha-21`) e domínio (`amazon.es`), botão para aplicar a tag a todos os links `amazon.*`, **importador rápido por URL ou ASIN** (gera automaticamente `https://www.amazon.es/dp/ASIN?tag=TAG`) e vista geral do ranking por categoria;
  - **Ofertas:** criar, editar, ocultar/ativar e eliminar ofertas e cupões;
  - **Parceiros:** gestão dos cartões de parceiros;
  - **Utilizadores:** criar utilizadores de demonstração, promover/remover administrador e suspender/reativar contas;
  - **Mensagens:** ler e eliminar mensagens enviadas pelo formulário de contacto.

### Como funciona o ranking automático

Cada oferta recebe uma pontuação dinâmica calculada em [`src/lib/affiliate.ts`](src/lib/affiliate.ts):

```text
pontuação = (cliques × 5) + (% desconto × 1,5) + destaque (+20) + exclusivo (+10)
```

Os produtos ativos são agrupados por categoria e ordenados por pontuação decrescente.

---

## Contas de demonstração (modo local)

Ao clicar em **Entrar (Demo)** no topo da página, podes alternar sem password entre dois perfis simulados:

| Perfil | Email fictício | Permissões |
| --- | --- | --- |
| **Admin Demo** | `admin@local.demo` | Acesso total ao catálogo, favoritos, cupões e painel `/admin` |
| **Visitante Demo** | `utilizador@local.demo` | Favoritos, cupões, preferências e formulário de contacto |

> Podes também criar utilizadores adicionais de teste no separador **Utilizadores** do painel `/admin`.

---

## Tecnologias utilizadas

- **React 19** + **TypeScript 5.9**
- **Vite 7** (build rápido e suporte a subpath do GitHub Pages)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router 7**
- **Lucide React** (ícones)
- **Express 5** (apenas para servir o build localmente em `server.js`)
- **GitHub Actions** (CI/CD para GitHub Pages)

---

## Estrutura do projeto

```text
.
├── .github/workflows/pages.yml  # Build e deploy automático para GitHub Pages
├── data/
│   ├── products.json            # Dados iniciais de ofertas (seed)
│   └── partners.json            # Dados iniciais de parceiros (seed)
├── legacy/                      # Versão estática original (arquivo histórico)
├── public/                      # Logos, favicon e imagens estáticas
├── src/
│   ├── components/
│   │   ├── CookieBanner.tsx     # Banner de consentimento de cookies
│   │   ├── Layout.tsx           # Cabeçalho estilo Amazon, navegação e rodapé
│   │   ├── ProductCard.tsx      # Cartão de produto com badge de ranking e cupão
│   │   └── ProductGrid.tsx      # Grelha responsiva, skeleton e estado vazio
│   ├── context/
│   │   ├── AuthContext.tsx      # Autenticação simulada em localStorage
│   │   └── ToastContext.tsx     # Notificações toast
│   ├── hooks/
│   │   └── useData.ts           # Hooks reativos ligados ao localStore
│   ├── lib/
│   │   ├── affiliate.ts         # Extração de ASIN, tag de afiliado e ranking
│   │   ├── categories.ts        # Lista de categorias Amazon e parceiros
│   │   ├── format.ts            # Formatação de preços (€), datas e pesquisa
│   │   ├── localStore.ts        # Base de dados reativa em localStorage
│   │   └── types.ts             # Tipos TypeScript partilhados
│   ├── pages/
│   │   ├── Account.tsx          # Perfil e preferências do utilizador
│   │   ├── Admin.tsx            # Painel de administração completo
│   │   ├── Contact.tsx          # Formulário de contacto local
│   │   ├── Deals.tsx            # Listagem com pesquisa, filtros e ordenação
│   │   ├── Favorites.tsx        # Ofertas guardadas
│   │   ├── Home.tsx             # Página inicial e rankings por categoria
│   │   ├── Partners.tsx         # Diretório de parceiros
│   │   ├── ProductDetail.tsx    # Página de detalhe da oferta
│   │   └── StaticPages.tsx      # Sobre Nós, Privacidade e Cookies
│   ├── App.tsx                  # Definição de rotas (BrowserRouter + BASE_URL)
│   ├── index.css                # Tema claro inspirado na Amazon (Tailwind v4)
│   └── main.tsx                 # Ponto de entrada React
├── index.html
├── package.json
├── server.js                    # Servidor local Express com fallback de porta
├── tsconfig.json
└── vite.config.ts               # Base path dinâmico (GITHUB_PAGES=true)
```

---

## Como correr localmente

### Pré-requisitos
- **Node.js >= 22** e **npm**

### Passos

```bash
git clone -b v2-react-firebase https://github.com/FabioAlex87/registaeganha.git
cd registaeganha
npm install
npm run build
npm start
```

Depois abre o URL mostrado no terminal (por omissão `http://localhost:8080`). Se a porta `8080` já estiver ocupada, o servidor tenta automaticamente a porta seguinte (`8081`, `8082`, etc.).

### Modo de desenvolvimento (hot reload)

```bash
npm run dev
```

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Arranca o servidor de desenvolvimento Vite |
| `npm run build` | Valida tipos (`tsc --noEmit`) e gera o build em `dist/` |
| `npm run typecheck` | Corre apenas a verificação de tipos TypeScript |
| `npm start` | Serve a pasta `dist/` localmente via Express (`server.js`) |

---

## Deploy no GitHub Pages

O workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) corre automaticamente em cada push para `v2-react-firebase` ou `main`:

1. Instala dependências com `npm ci`;
2. Compila com `GITHUB_PAGES=true npm run build` (ativa `base: '/registaeganha/'` no Vite);
3. Copia `dist/index.html` para `dist/404.html` para suportar refreshes diretos em rotas como `/ofertas` ou `/admin`;
4. Publica o diretório `dist/` no GitHub Pages.

---

## Privacidade e limitações

- **Sem servidor nem API keys:** não existem credenciais, tokens ou serviços cloud ligados a este repositório.
- **Dados efémeros por navegador:** qualquer alteração feita no `/admin`, favoritos ou mensagens só existe no `localStorage` de quem está a usar o site.
- **Preços e links:** os produtos iniciais em `data/products.json` são exemplos estáticos — não há recolha automática em tempo real da Amazon.
- **Nota de afiliação:** os links de exemplo podem incluir uma tag de afiliado da Amazon.

---

## Licença

Projeto pessoal de estudo e demonstração, disponibilizado apenas para fins educativos.
