# Lista de Tarefas — `002-seo-ssg-discovery`

- [x] **T1 — Auditoria inicial completa** (live HTTP, headers, redirecionamentos, indexação, GitHub legado, bundle atual, testes baseline e Lighthouse baseline).
- [x] **T2 — Especificação SDD e plano técnico** (`specs/002-seo-ssg-discovery/spec.md`, `plan.md`, `tasks.md`).
- [x] **T3 — Geração de ativos raster e manifest** (`og-image.png`, `logo-512.png`, `apple-touch-icon.png`, `favicon-96.png`, `favicon-48.png`, `favicon.ico`, `pix-qr.svg`, `site.webmanifest`).
- [x] **T4 — Backend Express SEO, privacidade e roteamento** (`api/seo-routes.js`, `api/server.js`, redirecionamento canônico `301`, `X-Robots-Tag`, `robots.txt`, `sitemap.xml`, 404 estático em subpaths reservados, `room-shell.html`, `compression` fora de `/api/*`, cache headers e e-mail padronizado).
- [x] **T5 — Testes automatizados de backend** (`api/test/server.test.js` — 10/10 aprovados).
- [x] **T6 — Angular 19 SSG/prerender e infraestrutura SEO** (`@angular/platform-server`, `@angular/ssr`, `angular.json`, `main.server.ts`, `app.config.server.ts`, `prerender-routes.txt`, `prepare-deploy.mjs`, `SeoService`, `seo.config.ts`).
- [x] **T7 — Componentes compartilhados, SVGs inline e remoção de CDN bloqueante/RawGit** (`site-header`, `site-footer`, `pix-modal` com `/pix-qr.svg`, `room-creator`, `index.html` limpo em `pt-BR`).
- [x] **T8 — Reestruturação da Home e criação das páginas institucionais e guias** (`/`, `/sobre`, `/privacidade`, `/guias`, 4 `/guias/:slug`, `NotFoundComponent`, `RoomComponent` SSR-safe + limpeza SEO + `takeUntilDestroyed` + `trackBy`).
- [x] **T9 — Testes unitários Angular e correção de `app.component.spec.ts`** (`ng test --watch=false --browsers=ChromeHeadless` — 16/16 aprovados).
- [x] **T10 — Build de produção (`build:deploy`), validação de HTML pré-renderizado, testes funcionais isolados e Lighthouse comparativo**.
- [x] **T11 — Documentação completa e governança** (`docs/SEO.md`, `.meta/SEO_AUDIT_REPORT.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `.ai/CONTEXT.md`, `.ai/MEMORY.md`, `CHANGELOG.md`, `CHANGELOG_AI.md`).
- [x] **T12 — Revisão final de código/segurança e verificação do diff**.

---

## Confidence

### Alta
- Todas as tarefas executadas e verificadas por testes automatizados, inspeção de build e revisões especializadas.

### Média
- Nenhuma.

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Autorização explícita antes de qualquer commit, push ou deploy em produção.
