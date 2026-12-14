# Changelog do Projeto (CHANGELOG.md)

Todas as alterações notáveis, correções de bugs, refatorações e novos recursos do projeto **DontFile** serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [Unreleased]

### Adicionado
- Pré-renderização estática (SSG) em Angular 19 para 8 rotas institucionais públicas (`/`, `/sobre`, `/privacidade`, `/guias` e 4 guias práticos em `pt-BR`), preservando salas dinâmicas em CSR via `room-shell.html`.
- Camada centralizada de SEO (`SeoService` + `seo.config.ts`) com `lang="pt-BR"`, títulos/descrições únicos, canonicals absolutos, Open Graph, Twitter Cards, `hreflang` (preparado para futuro i18n) e dados estruturados JSON-LD (`WebSite`, `Organization`, `Person`, `WebApplication`, `FAQPage`, `AboutPage`, `WebPage`, `CollectionPage`, `Article`, `BreadcrumbList`).
- Ativos raster oficiais em `web/public/` (`og-image.png` 1200×630, `logo-512.png`, `apple-touch-icon.png`, `favicon-96.png`, `favicon-48.png`, `favicon.ico`, `pix-qr.svg` e `site.webmanifest`).
- Endpoints explícitos `/robots.txt` (`text/plain`) e `/sitemap.xml` (`application/xml`), cabeçalhos `X-Robots-Tag: noindex` em salas, API e downloads, página `404.html` estática para subcaminhos reservados inválidos e redirecionamento `301` em salto único.
- Compressão HTTP (`compression`) fora de `/api/*`, cabeçalhos de segurança HTTP e cache imutável para bundles com hash.
- Documentação completa em [docs/SEO.md](docs/SEO.md) e relatório de auditoria em [.meta/SEO_AUDIT_REPORT.md](.meta/SEO_AUDIT_REPORT.md).

### Alterado
- Home reestruturada mantendo a criação de sala em primeiro plano e adicionando seções compactas (como funciona, benefícios, casos de uso, guias, FAQ, sobre, privacidade e suporte).
- Remoção do FontAwesome CDN (substituído por SVGs inline) e do script descontinuado `cdn.rawgit.com` (substituído por `/pix-qr.svg`).
- Padronização do e-mail de suporte para `contato.dontfile@gmail.com` e correção do teste legado em `app.component.spec.ts`.

---

## [1.0.0] - 2026-07-21

### Adicionado
- Estruturação corporativa completa de documentação assistida por Inteligência Artificial em `.ai/`, `docs/` e `.meta/`.
- Suporte a onboarding instantâneo via [BOOTSTRAP_PROJECT.md](.ai/BOOTSTRAP_PROJECT.md) e [AGENTS.md](.ai/AGENTS.md).
- Especificação formal dos endpoints de API RESTful em [SPEC.md](docs/SPEC.md).

### Alterado
- Reorganização da arquitetura de documentação do monorepo.
- Atualização do [README.md](README.md) principal com índice navegável corporativo.

---

## Confidence

### Alta
- Registro de versão inicial do projeto.

### Média
- Nenhuma.

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Nenhuma.
