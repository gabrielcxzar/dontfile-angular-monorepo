import {
  buildBreadcrumbSchema,
  buildCreatorSchema,
  buildOrganizationSchema,
  SeoPageConfig,
  SITE_CONFIG,
  toAbsoluteUrl
} from '../../core/seo/seo.config';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  steps?: string[];
}

export interface GuideComparisonRow {
  criterion: string;
  dontfile: string;
  traditional: string;
}

export interface GuideArticle {
  slug: string;
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  summary: string;
  readingTime: string;
  publishedAt: string;
  updatedAt: string;
  ctaHeading: string;
  ctaPlaceholder: string;
  sections: GuideSection[];
  comparisonRows?: GuideComparisonRow[];
  relatedSlugs: string[];
}

export const GUIDE_ARTICLES: readonly GuideArticle[] = [
  {
    slug: 'transferir-arquivos-sem-cadastro',
    path: '/guias/transferir-arquivos-sem-cadastro',
    title: 'Como transferir arquivos online sem cadastro e sem e-mail',
    seoTitle: 'Como Enviar Arquivos Sem Cadastro e Sem Login – DontFile',
    description:
      'Veja como compartilhar arquivos de até 100 MB por link sem criar conta, sem informar e-mail e sem instalar aplicativos, com opção de senha.',
    summary:
      'Passo a passo para enviar e receber arquivos por link em segundos, sem criar conta, sem confirmar e-mail e com proteção opcional por senha.',
    readingTime: '3 min de leitura',
    publishedAt: '2026-12-04T10:00:00-03:00',
    updatedAt: '2026-12-04T10:00:00-03:00',
    ctaHeading: 'Teste agora: crie sua sala sem cadastro',
    ctaPlaceholder: 'ex-entrega-trabalho',
    sections: [
      {
        heading: 'Por que evitar cadastro em transferências rápidas',
        paragraphs: [
          'Em muitas situações do dia a dia — como imprimir um documento em uma copiadora, enviar um trabalho de faculdade ou trocar arquivos em um computador compartilhado — abrir sua conta pessoal do Google Drive, OneDrive ou e-mail gera atrito e expõe sua sessão em máquinas de terceiros.',
          'Ferramentas baseadas em salas por endereço na web, como o DontFile, eliminam todas essas etapas: você escolhe um nome de sala diretamente na URL, envia os arquivos pelo navegador e compartilha o link com quem precisa baixar.'
        ]
      },
      {
        heading: 'Passo a passo para enviar arquivos sem login',
        paragraphs: [
          'Todo o fluxo acontece no próprio navegador, tanto no computador quanto no celular:'
        ],
        steps: [
          'Acesse dontfile.com.br e digite um nome único para a sala (por exemplo, equipe-design/entrega-final).',
          'Se quiser restringir quem pode ver ou baixar os arquivos, clique em "Tornar privada" enquanto a sala ainda estiver vazia e defina uma senha única.',
          'Arraste os arquivos para a área de upload ou clique para selecioná-los (limite de até 100 MB por arquivo).',
          'Copie o link da sala e envie para o destinatário pelo WhatsApp, chat ou mensagem.',
          'Assim que o destinatário concluir o download, você pode apagar arquivos individualmente ou clicar em "Limpar Sala".'
        ]
      },
      {
        heading: 'Boas práticas e limites reais do serviço',
        paragraphs: [
          'Ser transparente sobre como a ferramenta funciona evita surpresas durante a transferência:'
        ],
        bullets: [
          'Limite técnico: cada arquivo pode ter até 100 MB.',
          'Armazenamento temporário: os arquivos não têm guarda permanente e são apagados automaticamente quando o servidor reinicia (por inatividade ou atualização) ou por ação de quem tem acesso à sala.',
          'Nomes de salas difíceis de adivinhar: em salas públicas, prefira nomes compostos ou subpastas (ex: /projeto-alfa/revisao-04) e use a opção de senha única quando quiser controlar o acesso.',
          'Backup local: nunca use transferências efêmeras como única cópia de arquivos importantes e evite enviar documentos pessoais sensíveis.'
        ]
      }
    ],
    relatedSlugs: [
      'transferir-arquivos-pc-para-celular',
      'enviar-pdf-por-link',
      'alternativa-ao-wetransfer'
    ]
  },
  {
    slug: 'transferir-arquivos-pc-para-celular',
    path: '/guias/transferir-arquivos-pc-para-celular',
    title: 'Como transferir arquivos do PC para o celular sem cabo e sem aplicativo',
    seoTitle: 'Transferir Arquivos do PC para o Celular Sem Cabo ou App – DontFile',
    description:
      'Passe fotos, PDFs e documentos entre computador e celular (Android ou iPhone) pelo navegador usando uma sala temporária por link, sem login.',
    summary:
      'Envie fotos, apresentações e documentos entre Windows, Mac, Linux, Android e iPhone usando apenas o navegador e um endereço curto.',
    readingTime: '3 min de leitura',
    publishedAt: '2026-12-04T10:00:00-03:00',
    updatedAt: '2026-12-04T10:00:00-03:00',
    ctaHeading: 'Abra a mesma sala no PC e no celular',
    ctaPlaceholder: 'meu-celular-hoje',
    sections: [
      {
        heading: 'Quando passar arquivos pelo navegador é mais rápido',
        paragraphs: [
          'Nem sempre você está com o cabo USB à mão, nem quer fazer login no WhatsApp Web em um computador de laboratório, escritório ou faculdade apenas para transferir um PDF ou uma imagem para o celular.',
          'Com o DontFile, basta abrir a mesma URL nos dois dispositivos. Como tudo roda no navegador, funciona igualmente entre Windows, macOS, Linux, Android e iOS, sem precisar estar na mesma rede Wi-Fi e sem instalar nenhum aplicativo.'
        ]
      },
      {
        heading: 'Como enviar do computador para o celular em 4 passos',
        paragraphs: [
          'O caminho também funciona no sentido inverso (do celular para o PC):'
        ],
        steps: [
          'No computador, acesse dontfile.com.br e crie uma sala com um nome fácil de digitar no celular (ex: dontfile.com.br/slide-joao-94).',
          'Se desejar proteger o acesso, defina uma senha antes do primeiro envio usando o botão "Tornar privada".',
          'Arraste os arquivos do computador para a sala (até 100 MB por arquivo).',
          'Abra o navegador do celular, digite o mesmo endereço e toque em "Baixar". Ao terminar, clique em "Limpar Sala" para remover os arquivos imediatamente.'
        ]
      },
      {
        heading: 'Dicas para manter a transferência rápida e organizada',
        paragraphs: [
          'Alguns cuidados tornam o processo ainda mais prático no celular:'
        ],
        bullets: [
          'Use nomes curtos com letras e números para evitar erros de digitação no teclado móvel, mas evite palavras genéricas como "teste" ou "arquivos".',
          'A lista da sala atualiza automaticamente a cada poucos segundos, então você pode enviar novos itens de um aparelho e vê-los aparecer no outro.',
          'Lembre-se de que o servidor é efêmero: faça o download logo após o envio e não deixe arquivos esperando por horas.'
        ]
      }
    ],
    relatedSlugs: [
      'transferir-arquivos-sem-cadastro',
      'enviar-pdf-por-link',
      'alternativa-ao-wetransfer'
    ]
  },
  {
    slug: 'enviar-pdf-por-link',
    path: '/guias/enviar-pdf-por-link',
    title: 'Como enviar PDF por link grátis e sem fazer login',
    seoTitle: 'Como Enviar PDF por Link Grátis (Sem Cadastro) – DontFile',
    description:
      'Aprenda a gerar um link rápido para compartilhar arquivos PDF de até 100 MB sem precisar de Google Drive, login ou anexo de e-mail.',
    summary:
      'Gere um endereço direto para compartilhar apostilas, apresentações, currículos ou relatórios em PDF de até 100 MB sem burocracia.',
    readingTime: '3 min de leitura',
    publishedAt: '2026-12-04T10:00:00-03:00',
    updatedAt: '2026-12-04T10:00:00-03:00',
    ctaHeading: 'Crie uma sala e compartilhe seu PDF por link',
    ctaPlaceholder: 'pdf-relatorio-mensal',
    sections: [
      {
        heading: 'Quando o PDF ultrapassa o limite de anexo do e-mail',
        paragraphs: [
          'Muitos provedores de e-mail bloqueiam anexos acima de 20 MB ou 25 MB. Portfólios, apostilas digitalizadas, plantas e apresentações exportadas em alta resolução facilmente passam desse limite.',
          'Em vez de compactar o PDF perdendo qualidade visual ou configurar permissões de pasta em nuvens que exigem conta, você pode subir o arquivo em uma sala do DontFile (até 100 MB por PDF) e enviar apenas o link.'
        ]
      },
      {
        heading: 'Como gerar um link para o seu PDF',
        paragraphs: [
          'Você pode compartilhar um único PDF ou vários documentos relacionados na mesma sala:'
        ],
        steps: [
          'Crie uma sala em dontfile.com.br com um nome descritivo (por exemplo, /curso/apostila-modulo-2).',
          'Se o material for restrito a um grupo, clique em "Tornar privada" antes de enviar o arquivo e escolha uma senha única.',
          'Envie o arquivo PDF (até 100 MB) clicando na área de upload ou arrastando o documento.',
          'Use o ícone de copiar link no topo da sala e envie para quem precisa baixar o PDF.'
        ]
      },
      {
        heading: 'Atenção à privacidade e ao prazo dos arquivos',
        paragraphs: [
          'Antes de compartilhar qualquer documento em PDF, avalie o tipo de conteúdo:'
        ],
        bullets: [
          'Ideal para entregas rápidas: apostilas, slides, catálogos, rascunhos e arquivos de trabalho temporários.',
          'Não use como hospedagem permanente de PDF: como o armazenamento é temporário e efêmero, o link deixará de ter o arquivo quando a instância reiniciar ou a sala for limpa.',
          'Para documentos com dados pessoais sensíveis (como RG, CPF, contratos sigilosos ou dados bancários), prefira canais privados com armazenamento e criptografia dedicados.'
        ]
      }
    ],
    relatedSlugs: [
      'transferir-arquivos-sem-cadastro',
      'transferir-arquivos-pc-para-celular',
      'alternativa-ao-wetransfer'
    ]
  },
  {
    slug: 'alternativa-ao-wetransfer',
    path: '/guias/alternativa-ao-wetransfer',
    title: 'Alternativa simples ao WeTransfer e "DontPad de arquivos": quando usar o DontFile',
    seoTitle: 'Alternativa ao WeTransfer Grátis e Sem E-mail – DontFile',
    description:
      'Procurando alternativa ao WeTransfer sem e-mail ou um "DontPad de arquivos"? Entenda de forma honesta quando o DontFile é ideal e quando usar outro serviço.',
    summary:
      'Comparação transparente entre o modelo de salas instantâneas do DontFile (inspirado no DontPad) e serviços tradicionais de transferência por link.',
    readingTime: '4 min de leitura',
    publishedAt: '2026-12-04T10:00:00-03:00',
    updatedAt: '2026-12-04T10:00:00-03:00',
    ctaHeading: 'Experimente o fluxo de sala instantânea',
    ctaPlaceholder: 'troca-rapida-equipe',
    sections: [
      {
        heading: 'O conceito de "DontPad de arquivos"',
        paragraphs: [
          'Quem já usou o DontPad conhece a praticidade de digitar um endereço direto no navegador e começar a usar imediatamente, sem tela de cadastro e sem pop-ups. O DontFile aplica exatamente essa ideia à transferência temporária de arquivos.',
          'Enquanto serviços tradicionais de envio costumam pedir e-mail de confirmação, exibir anúncios em tela cheia ou gerar links aleatórios apenas para envio unidirecional, o DontFile oferece uma sala compartilhada em que qualquer participante autorizado pode enviar e baixar arquivos no mesmo endereço.'
        ]
      },
      {
        heading: 'Comparação honesta: quando escolher cada opção',
        paragraphs: [
          'Nenhuma ferramenta é a melhor para todos os casos. Veja onde o DontFile se destaca e onde ferramentas voltadas a arquivos muito pesados ou retenção longa continuam sendo a melhor escolha:'
        ]
      },
      {
        heading: 'Quando o DontFile faz mais sentido',
        paragraphs: [
          'O DontFile foi projetado para velocidade e zero burocracia no dia a dia:'
        ],
        bullets: [
          'Transferências imediatas de até 100 MB por arquivo sem cadastro, sem e-mail e sem anúncios.',
          'Troca bidirecional: várias pessoas (ou seus próprios dispositivos) sobem e baixam arquivos na mesma sala.',
          'URLs fáceis de lembrar e organizar em subpastas (ex: dontfile.com.br/aula/grupo-3).',
          'Opção gratuita de proteger uma sala vazia com senha única.'
        ]
      },
      {
        heading: 'Quando preferir outra ferramenta',
        paragraphs: [
          'Por honestidade técnica, o DontFile NÃO é a ferramenta recomendada se você precisa de:'
        ],
        bullets: [
          'Arquivos maiores que 100 MB (como vídeos longos em 4K ou backups compactados de vários gigabytes).',
          'Retenção garantida por dias ou semanas — no DontFile o armazenamento é efêmero e se perde em reinicializações do servidor.',
          'Criptografia ponta a ponta, auditoria corporativa ou guarda de dados sensíveis.'
        ]
      }
    ],
    comparisonRows: [
      {
        criterion: 'Cadastro ou e-mail',
        dontfile: 'Não exige cadastro, login nem e-mail',
        traditional: 'Frequentemente exige e-mail de verificação ou conta'
      },
      {
        criterion: 'URL da transferência',
        dontfile: 'Personalizada por sala (ex: /equipe/projeto)',
        traditional: 'Link aleatório gerado após o upload'
      },
      {
        criterion: 'Direção da troca',
        dontfile: 'Bidirecional na mesma sala (enviar e baixar)',
        traditional: 'Geralmente apenas envio unidirecional'
      },
      {
        criterion: 'Limite por arquivo',
        dontfile: 'Até 100 MB por arquivo',
        traditional: 'Costuma aceitar gigabytes (ex: 2 GB a 50 GB)'
      },
      {
        criterion: 'Tempo de retenção',
        dontfile: 'Temporário/efêmero (sem garantia de permanência)',
        traditional: 'Retenção fixa (geralmente de 3 a 30 dias)'
      },
      {
        criterion: 'Proteção por senha',
        dontfile: 'Gratuita em salas vazias ("Tornar privada")',
        traditional: 'Varia conforme o serviço (às vezes paga)'
      }
    ],
    relatedSlugs: [
      'transferir-arquivos-sem-cadastro',
      'transferir-arquivos-pc-para-celular',
      'enviar-pdf-por-link'
    ]
  }
];

export function findGuideBySlug(slug: string | null): GuideArticle | undefined {
  if (!slug) {
    return undefined;
  }
  return GUIDE_ARTICLES.find((guide) => guide.slug === slug.toLowerCase());
}

export function buildGuidesIndexSeoConfig(): SeoPageConfig {
  return {
    path: '/guias',
    title: 'Guias de Transferência de Arquivos Online – DontFile',
    description:
      'Guias práticos em português para transferir arquivos sem cadastro, enviar do PC para o celular sem cabo, gerar link para PDF e escolher a ferramenta certa.',
    ogType: 'website',
    jsonLd: [
      buildOrganizationSchema(),
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_CONFIG.canonicalOrigin}/guias#webpage`,
        url: toAbsoluteUrl('/guias'),
        name: 'Guias de Transferência de Arquivos Online – DontFile',
        inLanguage: SITE_CONFIG.defaultLocale,
        isPartOf: { '@id': `${SITE_CONFIG.canonicalOrigin}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: GUIDE_ARTICLES.map((guide, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: guide.title,
            url: toAbsoluteUrl(guide.path)
          }))
        }
      },
      buildBreadcrumbSchema([
        { name: 'Início', path: '/' },
        { name: 'Guias', path: '/guias' }
      ])
    ]
  };
}

export function buildGuideSeoConfig(guide: GuideArticle): SeoPageConfig {
  return {
    path: guide.path,
    title: guide.seoTitle,
    description: guide.description,
    ogType: 'article',
    jsonLd: [
      buildOrganizationSchema(),
      buildCreatorSchema(),
      {
        '@type': 'Article',
        '@id': `${toAbsoluteUrl(guide.path)}#article`,
        headline: guide.title,
        description: guide.description,
        url: toAbsoluteUrl(guide.path),
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': toAbsoluteUrl(guide.path)
        },
        image: {
          '@type': 'ImageObject',
          url: SITE_CONFIG.ogImageUrl,
          width: 1200,
          height: 630
        },
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        inLanguage: SITE_CONFIG.defaultLocale,
        author: { '@id': `${SITE_CONFIG.canonicalOrigin}/#creator` },
        publisher: { '@id': `${SITE_CONFIG.canonicalOrigin}/#organization` }
      },
      buildBreadcrumbSchema([
        { name: 'Início', path: '/' },
        { name: 'Guias', path: '/guias' },
        { name: guide.title, path: guide.path }
      ])
    ]
  };
}
