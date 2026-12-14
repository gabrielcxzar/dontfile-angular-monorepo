# Arquitetura, Estratégia e Operação de SEO (SEO.md)

Este documento descreve a arquitetura de SEO técnico, privacidade de indexação, pré-renderização (SSG), manutenção de rotas e procedimentos pós-deploy do **DontFile** (`https://dontfile.com.br/`).

---

## 1. Princípios e Restrições de Produto

- **Ferramenta em primeiro plano:** A criação e o acesso a salas permanecem imediatamente acessíveis na dobra inicial da página inicial (`/`), preservando a identidade visual escura (`#121212`) com destaque ciano (`#00C8FF`).
- **Sem atrito:** Não há cadastro, login, coleta de e-mail, anúncios ou instalação de aplicativos.
- **Privacidade acima de tudo:** Somente as 8 páginas públicas institucionais são elegíveis para indexação. Salas dinâmicas (`/:room(*)`), endpoints `/api/*` e downloads nunca entram no `sitemap.xml`, nos dados estruturados nem em analytics, e recebem diretivas explícitas de `noindex`.
- **Transparência honesta:** Todo conteúdo comunica com clareza os limites reais do serviço (até 100 MB por arquivo, armazenamento temporário efêmero sem garantia de retenção permanente, sem alegação de anonimato absoluto ou criptografia ponta a ponta).

---

## 2. Arquitetura Técnica (Angular 19 SSG + CSR + Express)

### 2.1. Pré-renderização Estática (SSG) das Páginas Institucionais
- Configurada em [web/angular.json](../web/angular.json) usando `@angular-devkit/build-angular:application` com `"server": "src/main.server.ts"`, `"ssr": false` e `"prerender": { "routesFile": "prerender-routes.txt", "discoverRoutes": false }`.
- Durante `npm run build:deploy`, o Angular gera HTML estático completo (com conteúdo textual, headings, metadados, canonical, Open Graph, Twitter Cards e JSON-LD) para as 8 rotas listadas em [web/prerender-routes.txt](../web/prerender-routes.txt):
  1. `/`
  2. `/sobre`
  3. `/privacidade`
  4. `/guias`
  5. `/guias/transferir-arquivos-sem-cadastro`
  6. `/guias/transferir-arquivos-pc-para-celular`
  7. `/guias/enviar-pdf-por-link`
  8. `/guias/alternativa-ao-wetransfer`
- Nenhuma sala de usuário é pré-renderizada e nenhum arquivo real do disco é consultado durante o build.

### 2.2. Shell Dedicado CSR para Salas (`room-shell.html`)
- O script [web/scripts/prepare-deploy.mjs](../web/scripts/prepare-deploy.mjs) copia o build para `api/public/` e transforma o `index.csr.html` (gerado sem conteúdo da home) em:
  - `api/public/room-shell.html`: shell leve para `/:room(*)` com `<meta name="robots" content="noindex, noarchive">`, título genérico (`Sala de Arquivos – DontFile`), Open Graph genérico seguro (sem nome de sala ou arquivo), sem `<link rel="canonical">` e sem JSON-LD.
  - `api/public/404.html`: shell para erros `404` em subcaminhos inválidos dos prefixos reservados.
- Ao navegar client-side para uma sala, `RoomComponent` invoca `SeoService.applyNoIndex(...)`, removendo qualquer `<link rel="canonical">`, `hreflang` ou JSON-LD da página anterior.

### 2.3. Ordem de Roteamento e Cabeçalhos no Express ([api/server.js](../api/server.js))
1. **Compressão HTTP:** middleware `compression` (gzip/deflate) para HTML, JS, CSS, SVG, XML e JSON, ignorando streams binários de download em `/api/:room(*)/download/:filename`.
2. **Cabeçalhos de segurança:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
3. **Normalização canônica em salto único (`301`):** consolida host legado (`dontfile.onrender.com`), `www.dontfile.com.br`, protocolo `http -> https` (via `trust proxy` / `X-Forwarded-Proto`), lowercase e remoção de barra final nas rotas institucionais em um único redirecionamento `301`.
4. **Proteção de API (`/api/*`):** aplica `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` em todas as rotas da API, downloads e respostas 404 da API.
5. **Bloqueio de shells internos:** requisições diretas para `/room-shell.html`, `/index.csr.html` ou `/404.html` retornam `404` com `X-Robots-Tag: noindex, noarchive`.
6. **Metadados técnicos:** `/robots.txt` (`text/plain; charset=utf-8`) e `/sitemap.xml` (`application/xml; charset=utf-8`) servidos explicitamente com fallback seguro em [api/seo-routes.js](../api/seo-routes.js).
7. **Estáticos (`express.static`):** configurado com `{ index: false, redirect: false }` para evitar loop `301` com pastas SSG; assets com hash recebem `Cache-Control: public, max-age=31536000, immutable`.
8. **Rotas institucionais:** servem explicitamente seus respectivos arquivos pré-renderizados (`index.html` ou `<rota>/index.html`) com `Cache-Control: public, max-age=300, stale-while-revalidate=86400`.
9. **Guarda contra Soft-404 e salas (`/:room(*)`):**
   - Subcaminhos inválidos em `/sobre/*`, `/privacidade/*`, `/guias/*`, `/.well-known/*` e extensões estáticas ausentes (`.js`, `.css`, `.png`, `.php`, `.env`, etc.) retornam `404` com `X-Robots-Tag: noindex, noarchive`.
   - Qualquer outra rota (incluindo salas aninhadas e nomes com ponto válido como `/projeto.final`) recebe `X-Robots-Tag: noindex, noarchive`, `Cache-Control: no-store` e o arquivo `room-shell.html`.

---

## 3. Política de Privacidade de Indexação (`robots.txt` vs `noindex`)

- `robots.txt` contém:
  ```text
  User-agent: *
  Allow: /
  Disallow: /api/

  Sitemap: https://dontfile.com.br/sitemap.xml
  ```
- **Por que salas NÃO são bloqueadas em `robots.txt`:** se uma sala fosse bloqueada via `Disallow`, o Googlebot não conseguiria ler o cabeçalho `X-Robots-Tag: noindex, noarchive` nem a meta tag de `room-shell.html`, podendo indexar a URL nua caso alguém a compartilhasse em um fórum ou rede social. Permitindo o rastreamento da casca vazia com `noindex`, o Google descarta a URL com segurança.
- **Endpoints `/api/`:** bloqueados no `robots.txt` (economia de crawl budget e proteção da VM) **e** protegidos com `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` em defesa em profundidade.

---

## 4. Metadados Centralizados, Dados Estruturados e Preparação para i18n

- Toda a configuração de marca, títulos, descrições, canonicals, Open Graph, Twitter Cards e schemas JSON-LD vive em:
  - [web/src/app/core/seo/seo.config.ts](../web/src/app/core/seo/seo.config.ts)
  - [web/src/app/core/seo/seo.service.ts](../web/src/app/core/seo/seo.service.ts)
  - [web/src/app/pages/guides/guides.data.ts](../web/src/app/pages/guides/guides.data.ts)
- **Schemas JSON-LD aplicados (conforme Google Search Central):**
  - `/`: `WebSite`, `Organization`, `Person` (criador), `WebApplication` (oferta gratuita BRL `0`, sem `aggregateRating`/`review` inventados) e `FAQPage` (espelhando 100% o FAQ visível).
  - `/sobre`: `Organization`, `Person`, `AboutPage`, `BreadcrumbList`.
  - `/privacidade`: `Organization`, `WebPage`, `BreadcrumbList`.
  - `/guias`: `Organization`, `CollectionPage` + `ItemList`, `BreadcrumbList`.
  - `/guias/:slug`: `Organization`, `Person`, `Article` (com `og-image.png` 1200×630), `BreadcrumbList`.
  - Salas `/:room(*)`: nenhum JSON-LD.
- **Ativos raster oficiais em `web/public/`:** `favicon.ico`, `favicon.svg`, `favicon-48.png`, `favicon-96.png`, `apple-touch-icon.png`, `logo-512.png`, `og-image.png` (1200×630), `pix-qr.svg` e `site.webmanifest`. Regeneráveis localmente com `npm run generate:assets` em `web/`.
- **Preparação para internacionalização (i18n):** `SITE_CONFIG` e `SeoService` já gerenciam `defaultLocale` (`pt-BR`), `supportedLocales` e links `<link rel="alternate" hreflang="...">` (`pt-BR` + `x-default`). Para adicionar `/en/...` ou `/es/...` no futuro, basta estender `supportedLocales`, os mapas de `alternates` e as rotas pré-renderizadas sem reescrever a arquitetura.

---

## 5. Manutenção: Como Adicionar uma Nova Página ou Guia

Para manter SSG, Express, Angular Router e `sitemap.xml` sincronizados:

1. Adicionar o artigo em [web/src/app/pages/guides/guides.data.ts](../web/src/app/pages/guides/guides.data.ts) (ou novo componente de página em `web/src/app/pages/`).
2. Se for nova rota de topo, registrar em [web/src/app/app.routes.ts](../web/src/app/app.routes.ts) e em `SITE_CONFIG.reservedRoomSlugs` em [web/src/app/core/seo/seo.config.ts](../web/src/app/core/seo/seo.config.ts).
3. Adicionar a rota exata em [web/prerender-routes.txt](../web/prerender-routes.txt) e em `INSTITUTIONAL_ROUTES` de [api/seo-routes.js](../api/seo-routes.js).
4. Executar `cd web && npm run build:deploy` e rodar as suítes de testes (`cd api && npm test` e `cd web && npx ng test --watch=false --browsers=ChromeHeadless`).

---

## 6. Infraestrutura, Cold Start do Render e Opções de CDN

No plano gratuito do Render (`render.yaml`), a instância hiberna após ~15 minutos sem tráfego, podendo elevar o TTFB inicial (cold start) para 15–50 segundos — o que impacta visitantes e robôs de busca.

### Alternativas Gratuitas (sem custo adicional)
1. **Cloudflare Free (DNS + Proxy + Cache Rule seletiva):** manter o domínio `dontfile.com.br` atrás do proxy gratuito da Cloudflare com Cache Rule **exclusivamente** para as 8 rotas institucionais (`/`, `/sobre`, `/privacidade`, `/guias`, `/guias/*`), `/robots.txt`, `/sitemap.xml` e assets estáticos (`/og-image.png`, `*.js`, `*.css`, `*.svg`, `*.png`), mantendo `/api/*` e `/:room(*)` em `Bypass Cache`. Resultado: TTFB de borda < 100 ms para Googlebot e visitantes na Home/Guias mesmo com a VM do Render dormindo!
2. **Hospedagem estática separada para páginas institucionais (Cloudflare Pages / Netlify Free):** viável como evolução futura caso o tráfego orgânico cresça, exigindo roteamento por Workers/proxy para enviar `/api/*` e `/:room(*)` ao backend Render. A opção (1) entrega benefício equivalente sem dividir o monorepo nem introduzir infraestrutura dupla.

### Alternativas Pagas (apenas se houver autorização futura)
1. **Render Starter (US$ 7/mês):** elimina o cold start (instância sempre ativa) mantendo o mesmo `render.yaml`.
2. **Disco persistente / Object Storage (R2/S3):** apenas se o produto evoluir para retenção controlada (ex: 24h) — fora do escopo atual.

---

## 7. Procedimentos Pós-Deploy (Search Console, Bing e Monitoramento)

> **Atenção:** Os passos abaixo exigem acesso manual às contas de DNS e Webmaster do proprietário do domínio e **não** foram executados automaticamente.

### 7.1. Google Search Console (GSC)
1. Acessar [search.google.com/search-console](https://search.google.com/search-console) e adicionar propriedade do tipo **Domínio** (`dontfile.com.br`).
2. Copiar o registro `TXT` fornecido pelo Google e adicioná-lo na zona DNS do domínio `dontfile.com.br`.
3. Confirmar a verificação após propagação DNS.
4. No menu **Sitemaps**, enviar `https://dontfile.com.br/sitemap.xml` e conferir status **Êxito** com **8 URLs descobertas**.
5. Em **Inspeção de URL**, testar `/` e `/guias/transferir-arquivos-sem-cadastro` (clicar em *Testar URL publicada* e *Solicitar indexação*), e testar uma URL de sala fictícia (ex: `https://dontfile.com.br/teste-verificacao-noindex`) confirmando que o Googlebot lê `X-Robots-Tag: noindex` sem bloqueio no `robots.txt`.

### 7.2. Bing Webmaster Tools
1. Acessar [bing.com/webmasters](https://www.bing.com/webmasters) e importar a propriedade verificada do Google Search Console (ou verificar via DNS `CNAME`/`TXT`).
2. Enviar `https://dontfile.com.br/sitemap.xml`.

### 7.3. PageSpeed Insights e KPIs (sem ferir privacidade)
- Validar `/` e `/guias/transferir-arquivos-sem-cadastro` em [pagespeed.web.dev](https://pagespeed.web.dev/) após o deploy.
- **Indicadores recomendados para acompanhamento mensal:**
  - Páginas institucionais indexadas (meta inicial: 8/8; 0 salas indexadas).
  - Impressões, cliques orgânicos, CTR e posição média no GSC.
  - Visibilidade de marca (`dontfile`, `dontfile.com.br`).
  - Consultas não-marca (`transferir arquivos sem cadastro`, `enviar pdf por link`, `transferir pc para celular`, `alternativa wetransfer sem email`).
  - Core Web Vitals reais (CrUX / GSC: LCP < 2,5 s, INP < 200 ms, CLS < 0,1).
- **Política de analytics:** caso venha a ser adotada telemetria privacy-first no futuro, **nunca** coletar ou enviar nomes de salas (`/:room`), nomes de arquivos, tokens ou URLs de download.

---

## 8. Identidade da Marca e Repositórios Oficiais

- **Domínio oficial único:** `https://dontfile.com.br/`
- **Nome padronizado:** `DontFile`
- **E-mail oficial de suporte:** `contato.dontfile@gmail.com`
- **Repositório oficial atual:** `https://github.com/gabrielcxzar/dontfile-angular-monorepo` (configurar no GitHub: *Website* = `https://dontfile.com.br/`, *Description* clara em pt-BR e *Topics* como `file-sharing`, `angular`, `nodejs`, `dontfile`, `transferencia-de-arquivos`).
- **Repositório legado `gabrielcxzar/DontFile`:** atualizar o `README.md` com aviso no topo redirecionando para `https://dontfile.com.br/` e `gabrielcxzar/dontfile-angular-monorepo`, configurar o campo *Website* para `https://dontfile.com.br/` e considerar arquivar o repositório antigo no GitHub.
- **Desambiguação:** não associar o DontFile brasileiro ao projeto homônimo de terceiros (`dontfile/dontfile`).

---

## Documentos Relacionados

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [SPEC.md](SPEC.md)
- [DECISIONS.md](DECISIONS.md)
- [../.meta/SEO_AUDIT_REPORT.md](../.meta/SEO_AUDIT_REPORT.md)
- [../README.md](../README.md)

---

## Confidence

### Alta
- Arquitetura SSG, cabeçalhos HTTP, rotas institucionais, metadados, testes e geração de ativos verificados diretamente no código-fonte e em execuções locais.

### Média
- Benefício de TTFB com Cloudflare Free estimado com base no comportamento padrão de cache de borda frente à hibernação do Render Free Tier (requer validação pós-configuração em produção).

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Executar manualmente a verificação no Google Search Console, Bing Webmaster Tools e atualização de metadados dos repositórios no GitHub após o deploy autorizado.
