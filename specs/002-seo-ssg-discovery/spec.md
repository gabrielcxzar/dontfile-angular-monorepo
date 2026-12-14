# Especificação Técnica — Reestruturação de SEO, Indexação e Descoberta Orgânica (`002-seo-ssg-discovery`)

## 1. Objetivo

Transformar o **DontFile** (`https://dontfile.com.br/`) em uma aplicação tecnicamente preparada para indexação limpa, desambiguação de marca e descoberta orgânica no Brasil, preservando a simplicidade do produto (transferência temporária de arquivos sem cadastro, sem login, sem e-mail e sem instalar aplicativos), a identidade visual escura com destaque ciano (`#00C8FF`) e a privacidade integral das salas e arquivos dos usuários.

---

## 2. Escopo

### Incluído
- **SEO Técnico e Metadados Centralizados:** `lang="pt-BR"`, títulos e meta descriptions únicos por página institucional, canonicals absolutos, Open Graph, Twitter Cards, favicons multi-formato (`favicon.svg`, `favicon.ico`, `favicon-48.png`, `favicon-96.png`, `apple-touch-icon.png`, `logo-512.png`, `site.webmanifest`), imagem social (`og-image.png` 1200×630) e JSON-LD (`WebSite`, `Organization`, `Person`, `WebApplication`, `FAQPage`, `AboutPage`, `WebPage`, `CollectionPage`/`ItemList`, `Article`, `BreadcrumbList`) em conformidade com o Google Search Central.
- **Pré-renderização (SSG) Angular 19 + CSR para Salas:** Build estático das rotas institucionais via `@angular/build:application` (`prerender` com `ssr: false`) mantendo as salas dinâmicas em CSR através de um shell dedicado (`room-shell.html`) sem conteúdo institucional da home e com `noindex`.
- **Privacidade e Controle de Indexação:** `X-Robots-Tag: noindex, noarchive` nas salas `/:room(*)`, `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` em `/api/*` e downloads, `robots.txt` válido (sem bloquear leitura do `noindex` em salas), `sitemap.xml` contendo apenas as 8 rotas públicas institucionais, bloqueio de soft-404 para subpaths inválidos dos prefixos reservados e limpeza de tags canônicas/JSON-LD ao navegar client-side para salas.
- **Redirecionamentos e Normalização Canônica:** Redirecionamento `301` em salto único no Express para host legado (`dontfile.onrender.com`), `www.dontfile.com.br`, protocolo `http -> https` (atrás de proxy em produção), lowercase e remoção de trailing slash em rotas institucionais.
- **Posicionamento, Conteúdo e Guias Orgânicos:** Atualização da home mantendo a criação de sala imediatamente acima da dobra + seções compactas (como funciona, benefícios, casos de uso, FAQ, sobre, privacidade e suporte) e criação de 7 páginas institucionais/guias originais em `pt-BR`, com arquitetura de metadados preparada para futura internacionalização (`locale`, `alternates`).
- **Desempenho e Confiabilidade:** Remoção do CSS bloqueante do FontAwesome CDN (substituído por SVGs inline acessíveis), substituição do script morto `cdn.rawgit.com` de QR Code PIX pelo pacote `qrcode` carregado sob demanda (`import('qrcode')`), otimização de `Cache-Control` para assets com hash e prevenção de CLS no aviso de privacidade.
- **Documentação e Governança:** `docs/SEO.md`, relatório de auditoria em `.meta/SEO_AUDIT_REPORT.md`, atualização de `README.md`, `docs/ARCHITECTURE.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `.ai/CONTEXT.md`, `.ai/MEMORY.md`, `CHANGELOG.md` e `CHANGELOG_AI.md`.

### Excluído (fora de escopo)
- Alteração das regras de negócio de upload (limite 100 MB), download, exclusão, salas aninhadas ou proteção por senha privada (`scrypt` + HMAC + ticket).
- Introdução de cadastro, login, coleta de e-mail, anúncios, banco de dados ou serviços pagos.
- Deploy em produção ou `git commit`/`push` sem autorização expressa.
- Criação de traduções para outros idiomas nesta fase (apenas preparação estrutural).
- Envio de nomes de salas, arquivos ou URLs privadas para ferramentas de analytics.

---

## 3. Análise de Conflito de Namespace (Rotas Institucionais vs. Salas)

O DontFile utiliza o padrão `/:room(*)` na raiz para criação de salas de arquivos. Para introduzir páginas institucionais rastreáveis minimizando risco de colisão:

- **Prefixos raiz reservados (apenas 3 segmentos novos além de `api`):**
  1. `/sobre`
  2. `/privacidade`
  3. `/guias` (e os 4 slugs oficiais sob `/guias/...`)
- **Rotas institucionais válidas (8 URLs no `sitemap.xml`):**
  - `/`
  - `/sobre`
  - `/privacidade`
  - `/guias`
  - `/guias/transferir-arquivos-sem-cadastro`
  - `/guias/transferir-arquivos-pc-para-celular`
  - `/guias/enviar-pdf-por-link`
  - `/guias/alternativa-ao-wetransfer`
- **Preservação de salas existentes:** Qualquer outro segmento (ex: `/projeto`, `/equipe/cliente`, `/trabalho.final`, `/notas-2026`) continua operando exatamente como sala de arquivos via `RoomComponent` e `/api/:room(*)/*`.
- **Proteção na UI da Home:** Se o usuário digitar um slug reservado (`api`, `sobre`, `privacidade`, `guias`) no criador de salas da home, a interface informa de forma clara que o endereço é reservado e sugere outro nome, evitando frustração.
- **Subcaminhos inválidos dos prefixos reservados:** `/sobre/*`, `/privacidade/*` e `/guias/<slug-inexistente>` retornam HTTP `404` com `X-Robots-Tag: noindex, noarchive` e página 404 dedicada, evitando soft-404.
- **Validação humana:** Como o disco do Render Free Tier é efêmero, não existem salas permanentes armazenadas; ainda assim, a reserva dos prefixos `sobre`, `privacidade` e `guias` fica registrada para confirmação humana antes do deploy.

---

## 4. Critérios de Aceitação

1. **HTML pré-renderizado sem JS:** `GET /`, `/sobre`, `/privacidade`, `/guias` e os 4 `/guias/:slug` retornam `200 OK` com `Content-Type: text/html`, `<html lang="pt-BR">`, `<h1>` único, conteúdo textual completo, links internos rastreáveis, `<title>`, `<meta name="description">`, `<link rel="canonical">` absoluto, Open Graph, Twitter Cards e `<script type="application/ld+json">` válido no HTML bruto antes da execução de JavaScript.
2. **Isolamento de salas e privacidade:**
   - `GET /:room(*)` (incluindo salas aninhadas) retorna `200 OK` com cabeçalho `X-Robots-Tag: noindex, noarchive`, `Cache-Control: no-store` e o shell `room-shell.html` (sem conteúdo institucional da home, sem canonical da home, sem JSON-LD e com `<meta name="robots" content="noindex, noarchive">`).
   - Todas as rotas `/api/*` (incluindo downloads e 404) retornam `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`.
   - `sitemap.xml` contém exclusivamente as 8 URLs institucionais (`application/xml; charset=utf-8`), sem nenhum nome de sala ou arquivo.
   - `robots.txt` (`text/plain; charset=utf-8`) bloqueia apenas `/api/`, permite leitura de `noindex` nas salas e declara `Sitemap: https://dontfile.com.br/sitemap.xml`.
3. **Redirecionamentos e status HTTP:**
   - `dontfile.onrender.com`, `www.dontfile.com.br`, `http` atrás de proxy e trailing slashes institucionais (`/sobre/`, `/guias/`) redirecionam em salto único `301` para a URL canônica final.
   - Sem loop de redirecionamento entre `express.static` e normalização de trailing slash.
   - Subpaths inválidos em `/sobre/*`, `/privacidade/*`, `/guias/*` e extensões estáticas ausentes retornam `404` com `X-Robots-Tag: noindex, noarchive`.
4. **Integridade funcional e testes:**
   - Upload, download, exclusão individual, limpeza de sala, salas aninhadas e salas privadas protegidas por senha permanecem 100% funcionais.
   - `npm test` em `api/` e `ng test --watch=false --browsers=ChromeHeadless` em `web/` passam com 100% de sucesso (incluindo novos testes de SEO, privacidade, rotas e correção do teste legado em `app.component.spec.ts`).
   - `npm run build:deploy` gera `api/public` com todas as páginas pré-renderizadas, `room-shell.html`, `robots.txt`, `sitemap.xml` e ativos raster (`og-image.png`, favicons).
5. **Qualidade e desempenho:**
   - Zero dependência de `cdnjs.cloudflare.com` (FontAwesome) ou `cdn.rawgit.com` (QRCode morto).
   - Comparação objetiva de Lighthouse antes e depois registrada em `.meta/SEO_AUDIT_REPORT.md`, visando SEO 100 nas páginas institucionais.

---

## 5. Impacto em `api/` e `web/`

- **`api/`**:
  - `api/server.js`: `trust proxy`, redirecionamento canônico em salto único, headers de segurança e `X-Robots-Tag`, `express.static(..., { index: false, redirect: false })` com cache imutável para assets com hash, rotas explícitas para `/robots.txt`, `/sitemap.xml` e páginas pré-renderizadas, resposta `404` para subcaminhos reservados inválidos e assets ausentes, fallback de salas via `room-shell.html`, e padronização do e-mail de suporte (`contato.dontfile@gmail.com`).
  - `api/test/server.test.js`: novos testes cobrindo redirecionamentos, `robots.txt`, `sitemap.xml`, `X-Robots-Tag` em salas/API/downloads, entrega de HTML pré-renderizado vs `room-shell.html` e 404 em subpaths reservados.
- **`web/`**:
  - Dependências: `@angular/platform-server`, `@angular/ssr` (SSG em build time, `ssr: false`) e `qrcode` + `@types/qrcode` (substituindo `cdn.rawgit.com`).
  - `web/angular.json`, `web/tsconfig.app.json`, `web/src/main.server.ts`, `web/src/app/app.config.server.ts`, `web/prerender-routes.txt`, `web/scripts/prepare-deploy.mjs`, `web/scripts/generate-assets.mjs`.
  - Novos módulos em kebab-case: `web/src/app/core/seo/` (`seo.config.ts`, `seo.service.ts`), `web/src/app/shared/` (header, footer, PIX modal, ícones SVG, layout institucional), `web/src/app/pages/` (`about/`, `privacy/`, `guides/`, `guide-detail/`, `not-found/`).
  - Atualização de `web/src/index.html`, `web/src/styles.css`, `web/src/app/app.routes.ts`, `web/src/app/home/*`, `web/src/app/room/*` (SSR-safe `isPlatformBrowser`, sem FontAwesome/RawGit, limpeza de tags SEO em salas, preservação de todo fluxo funcional).

---

## Confidence

### Alta
- Requisitos derivados diretamente do código-fonte atual, auditoria ao vivo em `https://dontfile.com.br/` e revisão técnica de SEO.

### Média
- Nenhuma.

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Confirmar a reserva dos prefixos institucionais `/sobre`, `/privacidade` e `/guias` antes do deploy em produção.
- Autorizar commit, push e deploy em produção após revisão do diff e relatório final.
