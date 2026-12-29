export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export const CATEGORIES: Category[] = [
  { id: 'amazon-renewed', name: 'Amazon Renewed', emoji: '♻️' },
  { id: 'aparelhos-acessorios', name: 'Aparelhos Amazon', emoji: '📦' },
  { id: 'aplicacoes-jogos', name: 'Aplicações e Jogos', emoji: '📱' },
  { id: 'automovel', name: 'Automóvel', emoji: '🚗' },
  { id: 'bagagem', name: 'Bagagem', emoji: '🧳' },
  { id: 'beleza', name: 'Beleza', emoji: '💄' },
  { id: 'bricolage-ferramentas', name: 'Bricolage', emoji: '🛠️' },
  { id: 'brinquedos-jogos', name: 'Brinquedos', emoji: '🧸' },
  { id: 'cartoes-oferta', name: 'Cartões Oferta', emoji: '🎁' },
  { id: 'casa-cozinha', name: 'Casa e Cozinha', emoji: '🍳' },
  { id: 'computadores', name: 'Computadores', emoji: '💻' },
  { id: 'eletrodomesticos', name: 'Eletrodomésticos', emoji: '🔌' },
  { id: 'eletronica', name: 'Eletrónica', emoji: '🎧' },
  { id: 'jogos-video', name: 'Videojogos', emoji: '🎮' },
  { id: 'livros', name: 'Livros', emoji: '📚' },
  { id: 'moda', name: 'Moda', emoji: '👟' },
  { id: 'saude-casa', name: 'Saúde', emoji: '🩺' },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

export function categoryName(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id.replace(/-/g, ' ');
}

export const PARTNER_CATEGORIES = [
  { id: 'financas', name: 'Finanças' },
  { id: 'seguranca', name: 'Segurança' },
  { id: 'cripto', name: 'Cripto' },
  { id: 'e-commerce', name: 'E-commerce' },
  { id: 'gift-cards', name: 'Gift Cards' },
];
