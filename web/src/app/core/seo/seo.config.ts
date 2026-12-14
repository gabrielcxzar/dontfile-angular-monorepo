export interface SeoAlternateLink {
  hreflang: string;
  href: string;
}

export interface SeoPageConfig {
  path: string;
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  locale?: string;
  alternates?: SeoAlternateLink[];
  jsonLd?: Record<string, unknown>[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SITE_CONFIG = {
  brandName: 'DontFile',
  canonicalOrigin: 'https://dontfile.com.br',
  defaultLocale: 'pt-BR',
  ogLocale: 'pt_BR',
  supportedLocales: ['pt-BR'] as const,
  supportEmail: 'contato.dontfile@gmail.com',
  authorName: 'Gabriel Cézar',
  authorGithubUrl: 'https://github.com/gabrielcxzar',
  repositoryUrl: 'https://github.com/gabrielcxzar/dontfile-angular-monorepo',
  ogImageUrl: 'https://dontfile.com.br/og-image.png',
  ogImageWidth: '1200',
  ogImageHeight: '630',
  ogImageAlt: 'DontFile – Transferir arquivos online grátis e sem cadastro em dontfile.com.br',
  logoUrl: 'https://dontfile.com.br/logo-512.png',
  maxFileSizeMb: 100,
  reservedRoomSlugs: ['api', 'sobre', 'privacidade', 'guias'] as const
} as const;

export const HOME_FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'Preciso criar conta ou informar e-mail para usar o DontFile?',
    answer:
      'Não. O DontFile funciona diretamente pelo navegador sem cadastro, sem login, sem informar e-mail e sem instalar aplicativos. Basta escolher o nome da sala, enviar os arquivos e compartilhar o link.'
  },
  {
    question: 'Qual é o tamanho máximo por arquivo no DontFile?',
    answer:
      'O limite atual é de até 100 MB por arquivo enviado. Você pode enviar vários arquivos na mesma sala, desde que cada arquivo individual respeite o limite de 100 MB.'
  },
  {
    question: 'Por quanto tempo os arquivos ficam salvos na sala?',
    answer:
      'O armazenamento do DontFile é temporário e efêmero. Os arquivos não possuem garantia de guarda permanente e são removidos automaticamente quando o servidor reinicia (por inatividade após cerca de 15 minutos ou em atualizações) ou quando alguém com acesso à sala os exclui.'
  },
  {
    question: 'Posso proteger uma sala com senha?',
    answer:
      'Sim. Ao abrir uma sala vazia, você pode clicar em "Tornar privada" para definir uma senha única. Enquanto estiver protegida, somente quem informar a senha poderá listar, enviar, baixar ou apagar os arquivos daquela sala.'
  },
  {
    question: 'O DontFile funciona no celular e no computador?',
    answer:
      'Sim. Como o serviço roda 100% no navegador, você pode abrir a mesma sala no computador (Windows, Mac ou Linux) e no celular (Android ou iPhone) para transferir arquivos sem cabos e sem instalar aplicativos.'
  },
  {
    question: 'O DontFile é indicado para documentos sigilosos ou backup?',
    answer:
      'Não. Embora existam salas com proteção por senha, o serviço foi criado para transferências rápidas e temporárias sem garantia de retenção permanente e sem criptografia ponta a ponta. Evite enviar dados pessoais sensíveis e mantenha sempre seu próprio backup.'
  }
];

export function toAbsoluteUrl(routePath: string): string {
  if (!routePath || routePath === '/') {
    return `${SITE_CONFIG.canonicalOrigin}/`;
  }
  const clean = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${SITE_CONFIG.canonicalOrigin}${clean}`;
}

export function buildDefaultAlternates(routePath: string): SeoAlternateLink[] {
  const url = toAbsoluteUrl(routePath);
  return [
    { hreflang: SITE_CONFIG.defaultLocale, href: url },
    { hreflang: 'x-default', href: url }
  ];
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${SITE_CONFIG.canonicalOrigin}/#organization`,
    name: SITE_CONFIG.brandName,
    url: `${SITE_CONFIG.canonicalOrigin}/`,
    logo: {
      '@type': 'ImageObject',
      url: SITE_CONFIG.logoUrl,
      width: 512,
      height: 512
    },
    email: SITE_CONFIG.supportEmail,
    founder: { '@id': `${SITE_CONFIG.canonicalOrigin}/#creator` },
    sameAs: [SITE_CONFIG.repositoryUrl]
  };
}

export function buildCreatorSchema(): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': `${SITE_CONFIG.canonicalOrigin}/#creator`,
    name: SITE_CONFIG.authorName,
    url: `${SITE_CONFIG.canonicalOrigin}/sobre`,
    sameAs: [SITE_CONFIG.authorGithubUrl]
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; path: string }[]
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path)
    }))
  };
}

export function buildHomeSchemas(): Record<string, unknown>[] {
  return [
    {
      '@type': 'WebSite',
      '@id': `${SITE_CONFIG.canonicalOrigin}/#website`,
      name: SITE_CONFIG.brandName,
      alternateName: ['dontfile.com.br'],
      url: `${SITE_CONFIG.canonicalOrigin}/`,
      inLanguage: SITE_CONFIG.defaultLocale,
      description:
        'Ferramenta brasileira gratuita para transferir e compartilhar arquivos temporários online por link, sem cadastro e sem e-mail.',
      publisher: { '@id': `${SITE_CONFIG.canonicalOrigin}/#organization` }
    },
    buildOrganizationSchema(),
    buildCreatorSchema(),
    {
      '@type': 'WebApplication',
      '@id': `${SITE_CONFIG.canonicalOrigin}/#webapp`,
      name: SITE_CONFIG.brandName,
      url: `${SITE_CONFIG.canonicalOrigin}/`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      browserRequirements: 'Navegador moderno com JavaScript habilitado',
      inLanguage: SITE_CONFIG.defaultLocale,
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'BRL'
      },
      featureList: [
        'Transferência de arquivos online sem cadastro e sem login',
        'Compartilhamento por link personalizado de sala',
        'Envio de arquivos de até 100 MB por arquivo',
        'Salas temporárias com proteção opcional por senha única',
        'Compatível com computador e celular direto no navegador'
      ],
      creator: { '@id': `${SITE_CONFIG.canonicalOrigin}/#creator` },
      publisher: { '@id': `${SITE_CONFIG.canonicalOrigin}/#organization` }
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_CONFIG.canonicalOrigin}/#faq`,
      mainEntity: HOME_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer
        }
      }))
    }
  ];
}

export const SEO_PAGES: Record<'home' | 'about' | 'privacy', SeoPageConfig> = {
  home: {
    path: '/',
    title: 'DontFile – Transferir Arquivos Grátis e Sem Cadastro',
    description:
      'Envie e compartilhe arquivos online por link, sem criar conta, sem e-mail e sem instalar aplicativos. Crie uma sala, envie seus arquivos e compartilhe.',
    ogType: 'website',
    jsonLd: buildHomeSchemas()
  },
  about: {
    path: '/sobre',
    title: 'Sobre o DontFile – Transferência de Arquivos Simples no Brasil',
    description:
      'Conheça o DontFile (dontfile.com.br): ferramenta gratuita e sem anúncios criada por Gabriel Cézar para enviar arquivos temporários por link sem cadastro.',
    ogType: 'website',
    jsonLd: [
      buildOrganizationSchema(),
      buildCreatorSchema(),
      {
        '@type': 'AboutPage',
        '@id': `${SITE_CONFIG.canonicalOrigin}/sobre#webpage`,
        url: toAbsoluteUrl('/sobre'),
        name: 'Sobre o DontFile',
        inLanguage: SITE_CONFIG.defaultLocale,
        isPartOf: { '@id': `${SITE_CONFIG.canonicalOrigin}/#website` },
        mainEntity: { '@id': `${SITE_CONFIG.canonicalOrigin}/#organization` }
      },
      buildBreadcrumbSchema([
        { name: 'Início', path: '/' },
        { name: 'Sobre', path: '/sobre' }
      ])
    ]
  },
  privacy: {
    path: '/privacidade',
    title: 'Privacidade e Condições de Uso – DontFile',
    description:
      'Entenda como funciona o armazenamento temporário do DontFile, salas públicas ou protegidas por senha, limites e responsabilidades ao enviar arquivos.',
    ogType: 'website',
    jsonLd: [
      buildOrganizationSchema(),
      {
        '@type': 'WebPage',
        '@id': `${SITE_CONFIG.canonicalOrigin}/privacidade#webpage`,
        url: toAbsoluteUrl('/privacidade'),
        name: 'Privacidade e Condições de Uso – DontFile',
        inLanguage: SITE_CONFIG.defaultLocale,
        isPartOf: { '@id': `${SITE_CONFIG.canonicalOrigin}/#website` }
      },
      buildBreadcrumbSchema([
        { name: 'Início', path: '/' },
        { name: 'Privacidade', path: '/privacidade' }
      ])
    ]
  }
};
