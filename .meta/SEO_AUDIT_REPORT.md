# Relatório de Auditoria e Reestruturação de SEO — DontFile (`SEO_AUDIT_REPORT.md`)

**Data:** 2026-12-04  
**Domínio Oficial:** `https://dontfile.com.br/`  
**Repositório:** `gabrielcxzar/dontfile-angular-monorepo`  
**Especificação SDD:** [../specs/002-seo-ssg-discovery/spec.md](../specs/002-seo-ssg-discovery/spec.md)

---

## 1. Diagnóstico Anterior (Evidências Reais Coletadas Antes das Alterações)

### 1.1. Indexação e Visibilidade de Marca
- Consulta `site:dontfile.com.br` na busca web não retornou páginas públicas relevantes indexadas para o domínio oficial.
- Consultas pela marca `"DontFile"` retornam predominantemente um projeto homônimo de terceiros (`dontfile/dontfile`, em Ruby on Rails/Crystal) e resultados genéricos, sem associação consolidada a `dontfile.com.br`.
- Inspeção da API pública do GitHub confirmou ausência de sinais de marca nos repositórios oficiais:
  - `gabrielcxzar/DontFile` (legado, última atualização `2025-11-14`): `description: "VibeCoding"`, `homepage: null`, `topics: []`, `archived: false`.
  - `gabrielcxzar/dontfile-angular-monorepo` (atual): `description: null`, `homepage: null`, `topics: []`.

### 1.2. Auditoria HTTP ao Vivo em `https://dontfile.com.br/` (Antes)
Probe HTTP real executado antes de qualquer modificação:

| URL Testada | Status | TTFB | Content-Type | X-Robots-Tag | Observação |
|---|---|---|---|---|---|
| `https://dontfile.com.br/` (1ª req) | 200 | 1105 ms | `text/html; charset=UTF-8` | Ausente | Shell CSR vazio (`<app-root></app-root>`), `lang="en"`, `<title>DontFile</title>` |
| `https://dontfile.com.br/` (2ª req) | 200 | 240 ms | `text/html; charset=UTF-8` | Ausente | `Cache-Control: public, max-age=0`, `content-encoding: br` (Render edge) |
| `http://dontfile.com.br/` | 301 | 285 ms | `text/html` | Ausente | Redireciona para `https://dontfile.com.br/` (Render edge) |
| `https://www.dontfile.com.br/` | 301 | 393 ms | `text/html` | Ausente | Redireciona para `https://dontfile.com.br/` (Render edge) |
| `https://dontfile.onrender.com/` | 301 | 686 ms | `text/plain` | Ausente | Redireciona para `https://dontfile.com.br/` (Express) |
| `https://dontfile.com.br/robots.txt` | **200** | 237 ms | **`text/html`** | Ausente | **ERRO CRÍTICO:** retornava HTML da SPA (16 erros no Lighthouse) |
| `https://dontfile.com.br/sitemap.xml` | **200** | 488 ms | **`text/html`** | Ausente | **ERRO CRÍTICO:** retornava HTML da SPA em vez de XML |
| `https://dontfile.com.br/sala-auditoria-seo-inexistente` | 200 | 230 ms | `text/html` | **Ausente** | **RISCO DE PRIVACIDADE:** salas indexáveis sem `noindex` |
| `https://dontfile.com.br/api/.../access` | 200 | 232 ms | `application/json` | **Ausente** | API e downloads sem `X-Robots-Tag: noindex` |

### 1.3. Problemas Técnicos e de Desempenho no Código Original
- `web/src/index.html`: `<html lang="en">`, `<title>DontFile</title>`, ausência de `meta description`, `canonical`, Open Graph, Twitter Cards e JSON-LD.
- Favicon declarado com MIME incorreto (`type="image/x-icon"` apontando para `favicon.svg`), sem PNGs/ICO compatíveis com Google Search e sem imagem social (`og-image.png`).
- Dependências externas prejudiciais:
  - FontAwesome 6.5.1 via `cdnjs.cloudflare.com` (stylesheet render-blocking).
  - `https://cdn.rawgit.com/davidshimjs/qrcodejs/gh-pages/qrcode.min.js` (serviço descontinuado, usado nos modais PIX da Home e da Sala).
- Hierarquia semântica: `<h1>DontFile</h1>` no logo do header e `<h2>` na headline principal da Home; rota curinga `**` duplicada em `web/src/app/app.routes.ts`.
- Divergência de e-mail de suporte: `contato.dontfile@gmail.com` na Home vs `dontfile@gmail.com` no erro `ENOSPC` em `api/server.js`.
- Teste unitário legado falhando no baseline: `AppComponent should render title` (`1 FAILED, 10 SUCCESS` em `web/`).

### 1.4. Concorrência e Intenção de Busca no Brasil
Concorrentes identificados para intenções em `pt-BR` (*transferir arquivos sem cadastro*, *enviar arquivos sem e-mail*, *alternativa ao WeTransfer*, *DontPad de arquivos*): **WeTransfer**, **SwissTransfer** (50 GB), **TransferNow** (5 GB), **Smash**, **SendBig**, **Filemail** e serviços P2P WebRTC.  
**Diferencial legítimo do DontFile:** zero cadastro, zero e-mail, sem anúncios, sala bidirecional por URL personalizada (estilo DontPad) e proteção opcional por senha única gratuita — sendo honesto quanto ao limite de 100 MB e ao armazenamento temporário efêmero.

---

## 2. Melhorias Implementadas

1. **SEO Técnico Centralizado (`web/src/app/core/seo/`):**
   - `lang="pt-BR"`, títulos e meta descriptions únicos por rota, canonicals absolutos, Open Graph, Twitter Cards, `hreflang` (`pt-BR` + `x-default`, pronto para futuro i18n) e JSON-LD (`WebSite`, `Organization`, `Person`, `WebApplication`, `FAQPage`, `AboutPage`, `WebPage`, `CollectionPage`/`ItemList`, `Article`, `BreadcrumbList`).
   - Geração de ativos raster oficiais em `web/public/`: `og-image.png` (1200×630), `logo-512.png`, `apple-touch-icon.png`, `favicon-96.png`, `favicon-48.png`, `favicon.ico`, `pix-qr.svg` e `site.webmanifest`.
2. **Angular 19 SSG/Prerender + CSR Dedicado para Salas:**
   - Pré-renderização em build time (`ssr: false`, `prerender.routesFile`) das 8 rotas institucionais com HTML textual completo antes da execução de JavaScript.
   - `prepare-deploy.mjs` gera `api/public/room-shell.html` (a partir de `index.csr.html`, com `noindex, noarchive` e sem conteúdo/canonical/JSON-LD da Home), `404.html`, `robots.txt` e `sitemap.xml`.
   - Componentes 100% compatíveis com SSR (`isPlatformBrowser` e `DOCUMENT`).
3. **Privacidade e Roteamento Seguro no Express (`api/server.js`, `api/seo-routes.js`):**
   - `X-Robots-Tag: noindex, noarchive` e `Cache-Control: no-store` em todas as salas `/:room(*)`.
   - `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` em todos os endpoints `/api/*` e downloads.
   - Redirecionamento `301` em salto único para `dontfile.onrender.com`, `www.dontfile.com.br`, `http -> https` (via `trust proxy`) e normalização de caixa/barra final em rotas institucionais.
   - `express.static(..., { index: false, redirect: false })` eliminando loop `301` em pastas SSG + cache imutável (`max-age=31536000, immutable`) para bundles com hash.
   - Retorno `404` com `noindex` para subcaminhos inválidos dos prefixos reservados (`/sobre/*`, `/privacidade/*`, `/guias/*`), shells internos e extensões estáticas ausentes.
   - Compressão HTTP com `compression` (ignorando downloads binários) e cabeçalhos de segurança (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`).
   - E-mail de suporte padronizado para `contato.dontfile@gmail.com`.
4. **Posicionamento da Home e Conteúdo Orgânico Original:**
   - Home preservando o criador de salas imediatamente acima da dobra + seções compactas (Como funciona, Benefícios, Casos de uso, Guias, FAQ, Sobre, Privacidade/Armazenamento Temporário e Suporte).
   - Criação de 7 páginas institucionais/guias lazy-loaded: `/sobre`, `/privacidade`, `/guias` e 4 guias práticos sem canibalização (`/guias/transferir-arquivos-sem-cadastro`, `/guias/transferir-arquivos-pc-para-celular`, `/guias/enviar-pdf-por-link`, `/guias/alternativa-ao-wetransfer`).
5. **Desempenho e Eliminação de Dependências Frágeis:**
   - Remoção completa do FontAwesome CDN (substituído por SVGs inline acessíveis).
   - Remoção do script morto `cdn.rawgit.com` (substituído por `/pix-qr.svg` vetorial de 4 KB com carregamento lazy).
   - Carregamento não-bloqueante da fonte Poppins com `preconnect` e `display=swap`.
   - Lazy loading de `RoomComponent` e de todas as páginas institucionais/guias.

---

## 3. Arquivos Criados e Modificados

### Criados
- `specs/002-seo-ssg-discovery/` (`spec.md`, `plan.md`, `tasks.md`)
- `api/seo-routes.js`
- `web/prerender-routes.txt`
- `web/src/main.server.ts`, `web/src/app/app.config.server.ts`
- `web/scripts/generate-assets.mjs`, `web/scripts/prepare-deploy.mjs`
- `web/public/` (`favicon.ico`, `favicon-48.png`, `favicon-96.png`, `apple-touch-icon.png`, `logo-512.png`, `og-image.png`, `pix-qr.svg`, `site.webmanifest`)
- `web/src/app/core/seo/` (`seo.config.ts`, `seo.service.ts`, `seo.service.spec.ts`)
- `web/src/app/shared/` (`site-header/`, `site-footer/`, `pix-modal/`, `room-creator/` + spec)
- `web/src/app/pages/` (`about/`, `privacy/`, `guides/`, `guide-detail/`, `not-found/`)
- `docs/SEO.md`, `.meta/SEO_AUDIT_REPORT.md`

### Modificados
- `api/server.js`, `api/package.json`, `api/package-lock.json`, `api/test/server.test.js`
- `web/angular.json`, `web/package.json`, `web/package-lock.json`, `web/tsconfig.app.json`
- `web/src/index.html`, `web/src/styles.css`, `web/src/app/app.config.ts`, `web/src/app/app.routes.ts`, `web/src/app/app.component.spec.ts`
- `web/src/app/home/` (`home.component.ts`, `home.component.html`, `home.component.css`, `home.component.spec.ts`)
- `web/src/app/room/` (`room.component.ts`, `room.component.html`, `room.component.css`)
- `api/public/` (rebuild completo de produção via `npm run build:deploy`)
- `README.md`, `docs/ARCHITECTURE.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `.ai/CONTEXT.md`, `.ai/MEMORY.md`, `CHANGELOG.md`, `CHANGELOG_AI.md`

---

## 4. Decisões Arquiteturais

Registradas formalmente em [../docs/DECISIONS.md](../docs/DECISIONS.md) (ADR-005 e ADR-006):
- **ADR-005:** Adoção de SSG/prerender Angular 19 (`ssr: false`) apenas para páginas institucionais + `room-shell.html` dedicado para salas CSR, mantendo o servimento integrado no Express e compatibilidade integral com `render.yaml`.
- **ADR-006:** Reserva mínima de 3 novos segmentos raiz (`/sobre`, `/privacidade`, `/guias`) além de `/api`, com aviso amigável no criador de salas caso o usuário digite um slug reservado, e política `X-Robots-Tag` em salas/API sem bloquear salas no `robots.txt`.

---

## 5. Evidências de Testes Executados

1. **Build de produção SSG (`cd web && npm run build:deploy`):**
   - `Prerendered 8 static routes` — concluído em 17,3 s com **0 erros e 0 warnings**.
   - Bundle inicial transferido estimado: **104,05 kB** (`RoomComponent` lazy: 6,68 kB; guias lazy: 1,37–2,61 kB).
2. **Testes Backend (`cd api && npm test`):**
   - **11/11 testes aprovados (0 falhas):** path traversal, upload/list/download/delete/delete-all, salas privadas (lock/unlock/rate-limit/ticket/delete-all), preservação de sub-salas privadas, `robots.txt`, `sitemap.xml`, `X-Robots-Tag` em salas/API/downloads, isolamento de `room-shell.html`, `404` estático em subpaths reservados, redirecionamentos `301` em salto único (incluindo `/index.html` e `/sobre/index.html`), bypass de compressão em `/api/*` (case-insensitive), bloqueio de prefixos reservados na API e emissão de `Content-Security-Policy`.
3. **Testes Frontend (`cd web && npx ng test --watch=false --browsers=ChromeHeadless`):**
   - **16/16 testes aprovados (0 falhas):** `AppComponent`, `HomeComponent` (H1 único, canonical, JSON-LD, links), `RoomComponent` (salas públicas e privadas), `RoomAuthService`, `SeoService` e `RoomCreatorComponent` (sanitização de salas aninhadas e bloqueio amigável de slugs reservados).
4. **Verificação automatizada do artefato final (`verify-ssg-seo.js` sobre `api/public/` via Express real):**
   - Todas as 8 rotas institucionais retornam `200`, `lang="pt-BR"`, `<h1>` único, título/description exclusivos, canonical absoluto, `og:image`, Twitter Card, JSON-LD válido e ausência de popup de privacidade pré-renderizado.
   - Salas simples, aninhadas e com ponto válido (`/minha-sala-secreta`, `/projeto/cliente-x`, `/relatorio.v2`) retornam `room-shell.html` com `X-Robots-Tag: noindex, noarchive`, `Cache-Control: no-store`, sem vazamento do HTML/canonical/JSON-LD da Home e sem ecoar o nome da sala.
   - Subpaths inválidos e probes (`/guias/nao-existe`, `/sobre/teste`, `/privacidade/foo`, `/room-shell.html`, `/wp-login.php`, `/inexistente.png`) retornam `404` com `X-Robots-Tag: noindex, noarchive`.

---

## 6. Métricas Antes e Depois (Lighthouse Local Reproduzível — Chrome Headless)

Medido contra o servidor Express real servindo `api/public/` antes e depois das alterações:

| Cenário / Página | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Home `/` — Mobile (ANTES)** | 67 | 96 | 100 | 83 | 3,6 s | 4,3 s | 410 ms | 0,046 |
| **Home `/` — Mobile (DEPOIS)** | **87** (+20) | **100** (+4) | **100** | **100** (+17) | **2,1 s** | **2,4 s** | **360 ms** | **0** |
| **Home `/` — Desktop (DEPOIS)** | **100** | **100** | **100** | **100** | **0,5 s** | **0,5 s** | **30 ms** | 0,046 |
| **Guia `/guias/transferir-arquivos-sem-cadastro` — Mobile (DEPOIS)** | **91** | **100** | **100** | **100** | **2,0 s** | **2,0 s** | **270 ms** | 0,062 |

- Auditorias SEO no Lighthouse: `document-title`, `meta-description`, `http-status-code`, `is-crawlable`, `robots-txt`, `canonical`, `html-has-lang` — **100% aprovadas (pontuação 100)**.
- `render-blocking-resources`: passou de **0 (falha)** para **1 (aprovado)**.
- *Nota:* Pontuação 100 no Lighthouse valida excelência técnica, mas **não garante** posições específicas no Google, que dependem de autoridade do domínio, concorrência e sinais externos.

---

## 7. Riscos e Limitações

- **Cold Start no Render Free Tier:** após ~15 min sem requisições, a instância hiberna e o primeiro acesso pode levar 15–50 s. A mitigação gratuita recomendada é ativar Cache Rule seletiva na Cloudflare Free para as 8 rotas SSG (documentada em [../docs/SEO.md](../docs/SEO.md)).
- **Deploy destrutivo para arquivos em trânsito:** publicar nova versão no Render reinicia a VM efêmera e remove arquivos temporários ativos em `api/uploads/` e bloqueios em `api/room-meta/`.
- **Colisão teórica de namespace:** os 3 slugs `/sobre`, `/privacidade` e `/guias` deixam de funcionar como nomes de salas.
- **Sinais externos de marca:** a desambiguação completa frente ao projeto homônimo `dontfile/dontfile` exige ações fora do código (Search Console, GitHub metadata, citações legítimas).

---

## 8. Pendências Manuais

- [ ] Revisar o diff e aprovar `git commit`, `git push` e deploy em produção no Render.
- [ ] Verificar o domínio `dontfile.com.br` no **Google Search Console** via DNS TXT e enviar `https://dontfile.com.br/sitemap.xml`.
- [ ] Solicitar indexação das 8 rotas institucionais e inspecionar uma URL de sala para confirmar leitura do `X-Robots-Tag: noindex`.
- [ ] Verificar e enviar o sitemap no **Bing Webmaster Tools**.
- [ ] Atualizar descrição, *Website* (`https://dontfile.com.br/`) e *Topics* em `gabrielcxzar/dontfile-angular-monorepo`.
- [ ] Atualizar o `README.md` e o campo *Website* do repositório legado `gabrielcxzar/DontFile` apontando para `https://dontfile.com.br/` e para o monorepo atual (e considerar arquivá-lo).
- [ ] Opcional gratuito: configurar Cloudflare Free com Cache Rule apenas para as 8 rotas SSG e assets estáticos (mantendo `/api/*` e `/:room(*)` sem cache).

---

## 9. Roteiro de Publicação

1. Escolher janela de menor movimento (para minimizar impacto do reinício da VM efêmera sobre transferências em andamento).
2. Revisar `git status` e `git diff`.
3. Realizar `commit` e `push` na branch `main` (somente após autorização).
4. Acompanhar o build no Render (`cd web && npm ci && npm run build:deploy && cd ../api && npm ci`).
5. Validar em produção após o deploy:
   - `curl -I https://dontfile.com.br/robots.txt` (`200`, `text/plain`)
   - `curl -I https://dontfile.com.br/sitemap.xml` (`200`, `application/xml`)
   - `curl -I https://dontfile.com.br/sala-teste-pos-deploy` (`200`, `X-Robots-Tag: noindex, noarchive`)
   - `curl -I https://dontfile.com.br/guias/slug-inexistente` (`404`, `X-Robots-Tag: noindex, noarchive`)
   - `curl -s https://dontfile.com.br/ | grep -i "<h1"` (HTML institucional presente sem JS)
   - Testar upload, download, exclusão e sala privada manualmente em uma sala de teste sintética e limpá-la ao final.

---

## 10. Plano de Rollback

- **Via Git:** `git revert <hash-do-commit>` seguido de push na `main` (o Render recompilará automaticamente a versão anterior).
- **Via Painel do Render:** selecionar o deploy anterior estável na aba *Events/Deploys* e acionar *Rollback to this deploy* (restauração em poucos minutos, sem alterações irreversíveis de banco ou DNS).

---

## 11. Estratégia de Acompanhamento Orgânico (30, 60 e 90 Dias)

- **30 dias (Indexação e Entidade de Marca):**
  - Confirmar 8/8 rotas institucionais indexadas e 0 salas/API indexadas no GSC.
  - Concluir padronização no GitHub (`dontfile-angular-monorepo` e legado `DontFile`), perfil do criador e página `/sobre`.
  - Validar Core Web Vitals no PageSpeed Insights; se o cold start do Render prejudicar o TTFB, ativar Cloudflare Free para as rotas SSG.
- **60 dias (Descoberta Orgânica e Citações Legítimas):**
  - Publicar relato técnico genuíno sobre a arquitetura do projeto em comunidades brasileiras (ex: TabNews, Dev.to pt-BR) sem spam.
  - Cadastrar o DontFile em diretórios legítimos (ex: AlternativeTo, SaaSHub) com descrição fiel (gratuito, brasileiro, sem cadastro, limite 100 MB, temporário).
  - Monitorar consultas com marca (`dontfile`, `dontfile.com.br`) e crescimento de impressões nos 4 guias.
- **90 dias (Otimização Orientada por Dados):**
  - Analisar relatórios do GSC para identificar termos pt-BR com altas impressões e baixo CTR; refinar `<title>`, `<meta description>` e subtítulos sem criar páginas repetitivas.
  - Avaliar demanda real por 1–2 novos guias específicos apenas se suportada por dados de busca (ex: enviar arquivos em computadores públicos / faculdade) e verificar necessidade de internacionalização futura (`en` / `es`).

---

## Confidence

### Alta
- Todos os achados do diagnóstico anterior, evidências de testes (9/9 API, 16/16 Web, 8/8 SSG) e comparações de Lighthouse foram obtidos diretamente em execuções reais neste workspace.

### Média
- Estimativa de TTFB em produção com Cloudflare Free (dependente de configuração externa pós-deploy).

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Aprovação do escopo, dos textos institucionais/guias, da reserva dos prefixos `/sobre`, `/privacidade` e `/guias`, e autorização explícita para commit, push e deploy.
