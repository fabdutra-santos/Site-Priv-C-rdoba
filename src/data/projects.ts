export type EnvironmentCategory =
  | 'all'
  | 'area-comum'
  | 'apartamento-modelo'
  | 'localizacao';

export interface EnvironmentItem {
  id: number;
  title: string;
  subtitle: string;
  category: Exclude<EnvironmentCategory, 'all'>;
  categoryLabel: string;
  src: string;
}

export const HERO_MEDIA = {
  video: '/assets/aistudio/Head_-_Comp_1e5aa97f.mp4',
  poster: '/assets/aistudio/01._Entrada_9b786ed5.jpg',
  film: '/assets/aistudio/P3_12_web.mp4',
};

export const BRAND_ASSETS = {
  rivasMonteiroLogo: '/assets/aistudio/Logo-Rivas_Monteiro_06d9d277.jpg',
  anasRivasMark: '/assets/aistudio/logo_anas_rivas_mark.png',
  paraleloLogo: '/assets/aistudio/Logo-Paralelo_BR_7b2bdea5.jpg',
};

export const CONTACT_INFO = {
  email: 'contato@construtoraexemplo.com.br',
  whatsappDisplay: '(81) 90000-0000',
  whatsappNumber: '5581900000000',
  whatsappHref:
    'https://wa.me/5581900000000?text=Ol%C3%A1!%20Gostaria%20de%20receber%20informa%C3%A7%C3%B5es%20e%20valores%20do%20lan%C3%A7amento%20Priv%C3%AA%20C%C3%B3rdoba%20em%20Pau%20Amarelo.',
  address: 'Rua Estados Unidos, nº 11 · Pau Amarelo · Paulista-PE',
};

export const PROJECT_ENVIRONMENTS: EnvironmentItem[] = [
  {
    id: 1,
    title: 'Entrada Principal',
    subtitle: 'Portaria planejada Privê Córdoba Nº 11 com acesso seguro e paisagismo',
    category: 'area-comum',
    categoryLabel: 'Área Comum',
    src: '/assets/aistudio/01._Entrada_9b786ed5.jpg',
  },
  {
    id: 2,
    title: 'Fachada Principal',
    subtitle: 'Arquitetura contemporânea em pedra natural, varandas em vidro e jardim frontal',
    category: 'area-comum',
    categoryLabel: 'Área Comum',
    src: '/assets/aistudio/02._Fachada_550c0b48.jpg',
  },
  {
    id: 3,
    title: 'Fachada e Jardim de Lazer',
    subtitle: 'Espaço gramado ao ar livre integrado ao revestimento em pedra da fachada',
    category: 'area-comum',
    categoryLabel: 'Área Comum',
    src: '/assets/aistudio/03._Fachada_b82a7ef4.jpg',
  },
  {
    id: 4,
    title: 'Lazer e Espaço Gourmet',
    subtitle: 'Área de convivência coberta com pergolado em madeira e mesas de apoio',
    category: 'area-comum',
    categoryLabel: 'Área Comum',
    src: '/assets/aistudio/04._Lazer_651f6cc9.jpg',
  },
  {
    id: 5,
    title: 'Lazer · Churrasqueira',
    subtitle: 'Bancada gourmet em granito, churrasqueira inox e painel de cobogó',
    category: 'area-comum',
    categoryLabel: 'Área Comum',
    src: '/assets/aistudio/05._Lazer_d6073e97.jpg',
  },
  {
    id: 6,
    title: 'Terraço Gourmet',
    subtitle: 'Varanda acolhedora com churrasqueira integrada e espaço para convivência',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/06._Terra_o_af9e8852.jpg',
  },
  {
    id: 7,
    title: 'Sala de Estar e Jantar',
    subtitle: 'Ambientes integrados com mesa em mármore, estar confortável e luz natural',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/07._Sala_bfa1c9b3.jpg',
  },
  {
    id: 8,
    title: 'Sala · Painel Ripado',
    subtitle: 'Detalhe do painel amadeirado ripado com iluminação indireta em LED',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/08._Sala_dd3fe0a9.jpg',
  },
  {
    id: 9,
    title: 'Quarto de Casal',
    subtitle: 'Cabeceira estofada, painel ripado, ar-condicionado e iluminação acolhedora',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/09._Casal_ba12067f.jpg',
  },
  {
    id: 10,
    title: 'Quarto de Solteiro',
    subtitle: 'Ambiente versátil com bancada de estudos e revestimento amadeirado',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/10._Solteiro_b49cdaee.jpg',
  },
  {
    id: 11,
    title: 'Quarto de Solteiro · Detalhe',
    subtitle: 'Conforto e luz indireta pensados para descanso e rotina em família',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/11._Solteiro_f6127788.jpg',
  },
  {
    id: 12,
    title: 'Banheiro Social',
    subtitle: 'Porcelanato marmorizado, espelho orgânico com LED e bancada em granito',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/12._Banheiro_0f44f966.jpg',
  },
  {
    id: 13,
    title: 'Cozinha e Área de Serviço',
    subtitle: 'Layout funcional com bancada em granito e acesso direto ao quintal',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/13._Cozinha_f80f7893.jpg',
  },
  {
    id: 14,
    title: 'Quintal Privativo com Ducha',
    subtitle: 'Área externa gramada com ducha, arandelas e paisagismo exclusivo',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/14._Quintal_7236682d.jpg',
  },
  {
    id: 15,
    title: 'Quintal Privativo · Lazer',
    subtitle: 'Espaço ao ar livre perfeito para crianças, pets e momentos em família',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/15._Quintal_72b42a53.jpg',
  },
  {
    id: 16,
    title: 'Planta Baixa · Apt. 05 (52,11\u00A0m²)',
    subtitle: 'Distribuição inteligente com 2 quartos, estar/jantar, cozinha, terraço e quintal',
    category: 'apartamento-modelo',
    categoryLabel: 'Apartamento Modelo',
    src: '/assets/aistudio/16._Planta_Baixa_06437d07.jpg',
  },
  {
    id: 17,
    title: 'Localização em Pau Amarelo',
    subtitle: 'A 800 m da praia, 600 m de escola, 450 m da rodovia e próximo a reserva e serviços',
    category: 'localizacao',
    categoryLabel: 'Localização',
    src: '/assets/aistudio/17._Localiza__o_a659612c.jpg',
  },
];
