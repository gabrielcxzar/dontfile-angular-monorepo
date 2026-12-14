# Plano de Implementação — SEO, SSG e Descoberta Orgânica (`002-seo-ssg-discovery`)

## 1. Arquitetura Alvo

```mermaid
flowchart TD
    Req[HTTP Request] --> Canon[Canonical 301 Middleware: host + https + trailing slash + institutional lowercase]
    Canon --> ApiCheck{/api/* ?}
    ApiCheck -->|Yes| ApiHeaders[Set X-Robots-Tag: noindex, nofollow, noarchive, nosnippet]
    ApiHeaders --> ApiRoutes[REST API + Multer + Downloads + 404 JSON]

    ApiCheck -->|No| MetaFiles{/robots.txt or /sitemap.xml ?}
    MetaFiles -->|Yes| ServeMeta[Serve static file with explicit Content-Type]

    MetaFiles -->|No| InstRoute{Exact institutional route?}
    InstRoute -->|Yes| Prerendered[Serve prerendered HTML: index.html or route/index.html]

    InstRoute -->|No| StaticAsset[express.static index:false redirect:false + Cache-Control]
    StaticAsset -->|Found| AssetOut[200 Static Asset]
    StaticAsset -->|Not Found| InvalidCheck{Reserved prefix subpath or missing asset ext?}
    InvalidCheck -->|Yes| NotFound404[404 + X-Robots-Tag: noindex, noarchive + 404 HTML]
    InvalidCheck -->|No| RoomShell[200 + X-Robots-Tag: noindex, noarchive + Cache-Control: no-store + room-shell.html]
```

## 2. Estratégia Angular 19 SSG + CSR

- Instalar `@angular/platform-server@^19.2.0` e `@angular/ssr@^19.2.19` em `web/`.
- Configurar `angular.json` (`@angular-devkit/build-angular:application`):
  - `"server": "src/main.server.ts"`
  - `"ssr": false` (sem servidor SSR em runtime; build puramente estático)
  - `"prerender": { "routesFile": "prerender-routes.txt", "discoverRoutes": false }`
- `web/prerender-routes.txt` contém exatamente as 8 rotas institucionais:
  ```
  /
  /sobre
  /privacidade
  /guias
  /guias/transferir-arquivos-sem-cadastro
  /guias/transferir-arquivos-pc-para-celular
  /guias/enviar-pdf-por-link
  /guias/alternativa-ao-wetransfer
  ```
- Configurar `provideClientHydration()` em `app.config.ts` e `provideServerRendering()` em `app.config.server.ts`.
- Garantir segurança de plataforma (`isPlatformBrowser` / `DOCUMENT`) em todos os componentes e serviços (sem acesso direto a `window`, `document`, `localStorage`, `sessionStorage` ou `navigator` durante prerender).
- No script `web/scripts/prepare-deploy.mjs` (chamado por `npm run build:deploy`):
  1. Limpa `../api/public`.
  2. Copia `dist/dontfile-web/browser/*` para `../api/public/`.
  3. Gera `../api/public/room-shell.html` a partir de `index.csr.html`, definindo `<title>Sala de Arquivos – DontFile</title>`, `<meta name="robots" content="noindex, noarchive">` e metadados Open Graph genéricos seguros (sem nome de sala, sem canonical, sem JSON-LD).
  4. Gera `../api/public/404.html` a partir de `index.csr.html` com `<title>Página não encontrada – DontFile</title>` e `<meta name="robots" content="noindex, noarchive">`.
  5. Gera `../api/public/sitemap.xml` e `../api/public/robots.txt` a partir da lista centralizada de rotas institucionais, garantindo sincronia 100% entre prerender, sitemap e Express.
  6. Remove `index.csr.html` redundante de `../api/public/` (mantendo apenas `index.html`, pastas pré-renderizadas, `room-shell.html`, `404.html`, `robots.txt`, `sitemap.xml` e assets).

## 3. Ativos Visuais e Desempenho

- Criar gerador determinístico `web/scripts/generate-assets.mjs` (sem dependências pagas) para gerar PNGs/ICO nítidos a partir da identidade visual do DontFile (`#121212`, `#2C3E50`, `#00C8FF`):
  - `web/public/favicon-48.png` (48×48)
  - `web/public/favicon-96.png` (96×96)
  - `web/public/apple-touch-icon.png` (180×180)
  - `web/public/logo-512.png` (512×512)
  - `web/public/favicon.ico` (16/32/48)
  - `web/public/og-image.png` (1200×630)
  - `web/public/site.webmanifest`
- Remover `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/...">` e substituir todos os ícones por um componente/helper leve de SVGs inline (zero requisições externas, zero FOIT/CLS de fonte de ícones).
- Substituir `cdn.rawgit.com` por `import('qrcode')` carregado sob demanda apenas ao abrir o modal PIX (chunk lazy).
- Manter Google Fonts `Poppins` com `<link rel="preconnect" href="https://fonts.googleapis.com">` + `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` e `display=swap` (com fallback limpo `'Segoe UI', system-ui, sans-serif`).
- Configurar `Cache-Control` no Express:
  - Assets com hash (`-[A-Z0-9]{8}.(js|css)`): `public, max-age=31536000, immutable`
  - Imagens/ícones/manifest: `public, max-age=604800`
  - Páginas institucionais pré-renderizadas: `public, max-age=300, stale-while-revalidate=86400`
  - Salas e API: `no-store` (salas privadas e endpoints sensíveis) / `private, no-cache, no-store` (shell da sala)

## 4. Arquitetura de Conteúdo e Dados Estruturados

- **Serviço Centralizado `SeoService` (`web/src/app/core/seo/seo.service.ts`) + Catálogo `SEO_ROUTES` (`seo.config.ts`)**:
  - Controla `Title`, `Meta` (`description`, `robots`, `og:*`, `twitter:*`), `<link rel="canonical">`, `<link rel="alternate" hreflang="pt-BR">` + `x-default` (preparado para i18n futuro), e `<script type="application/ld+json" data-seo-jsonld="true">`.
  - Método `applyRoomNoIndex()` chamado no `RoomComponent`: define título `Sala de Arquivos – DontFile`, `<meta name="robots" content="noindex, noarchive">`, remove `<link rel="canonical">` e remove qualquer `<script type="application/ld+json">` de navegação anterior.
- **Conteúdo da Home (`/`)**:
  - Header compacto com logo (`<span>` clicável) + links de navegação discretos (`Como funciona`, `Guias`, `Sobre`, `Privacidade`).
  - Hero imediatamente no topo com `<h1>Transferir Arquivos Online Grátis e Sem Cadastro</h1>`, subtítulo objetivo e o widget de criação/acesso à sala em primeiro plano (exatamente com a identidade visual atual).
  - Seções compactas abaixo da dobra:
    1. Como funciona (3 passos)
    2. Principais benefícios (sem cadastro, sem e-mail, sem app, até 100 MB, senha opcional, direto no navegador)
    3. Casos de uso reais (PC ↔ celular, faculdade/trabalho, PDFs, equipe rápida)
    4. Perguntas frequentes (FAQ com `<details>` acessível e honesto sobre armazenamento temporário efêmero)
    5. Guias em destaque (links internos rastreáveis para os 4 guias)
    6. Privacidade e condições de utilização + Sobre o DontFile + Suporte (`contato.dontfile@gmail.com`)
- **Páginas Institucionais e Guias (lazy-loaded para manter bundle inicial leve)**:
  - `/sobre` (`AboutPageComponent`)
  - `/privacidade` (`PrivacyPageComponent`)
  - `/guias` (`GuidesIndexComponent`)
  - `/guias/:slug` (`GuideDetailComponent` com conteúdo original completo em `guides.data.ts`, breadcrumbs, CTA direto para criar sala, links cruzados entre guias)
  - `NotFoundComponent` para subpaths inválidos dos prefixos reservados.

## 5. Riscos e Rollback

- **Risco 1:** Falha de prerender por uso acidental de `window`/`localStorage`/`document`. **Mitigação:** `isPlatformBrowser`, `DOCUMENT`, validação em build real (`npm run build:deploy`) e inspeção de todos os 8 HTMLs gerados.
- **Risco 2:** Regressão no envio/download/lock de salas. **Mitigação:** manter contratos de `/api/*` e `RoomComponent` intactos, validar com `npm test` (API), `ng test` (Web) e testes E2E HTTP locais.
- **Rollback:** Todas as alterações estão isoladas em commits/branch local (sem push nem deploy). Em caso de problema após futuro deploy no Render, basta reverter o commit no Git ou restaurar o deploy anterior pelo painel do Render.

---

## Confidence

### Alta
- Compatibilidade do `@angular/build:application` 19.2.19 com `prerender` + `ssr: false` confirmada diretamente no `schema.json` instalado no workspace.

### Média
- Nenhuma.

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Revisão do copy das páginas institucionais e guias antes da publicação em produção.
