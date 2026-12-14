# Registro de Alterações por Inteligência Artificial (CHANGELOG_AI.md)

Este documento registra de forma auditável e cronológica todas as alterações, refatorações e atualizações estruturais realizadas por agentes de Inteligência Artificial no repositório **DontFile**.

---

## [2026-07-21] — Leitura, Auditoria e Geração do AUDIT.md

- **Agente:** Antigravity (Google DeepMind)
- **Modelo:** Gemini 3.5 Flash (High)
- **Objetivo:** Realizar a auditoria completa do repositório para mapear a arquitetura, módulos, dependências, padrões, documentos existentes/ausentes, duplicações e inconsistências.
- **Arquivos Modificados:**
  - `AUDIT.md` (Criado na raiz)
- **Resumo Técnico:** Inspeção de 100% dos arquivos do projeto (`/api`, `/web`, configurações e scripts) e geração do relatório de auditoria detalhando 9 tópicos essenciais.
- **Motivação:** Cumprimento da solicitação do usuário (Prompt 1) para gerar a base de conhecimento inicial antes de qualquer alteração no código.
- **Impacto:** Fornecer um panorama preciso dos débitos técnicos e arquiteturais do software.
- **Riscos:** Nenhum (arquivo de documentação isolado).
- **Necessita Validação Humana?:** Não.

---

## [2026-07-21] — Construção da Rede de Documentação Padrão

- **Agente:** Antigravity (Google DeepMind)
- **Modelo:** Gemini 3.5 Flash (High)
- **Objetivo:** Estabelecer uma rede de documentação completa, consistente e agnóstica de ferramentas na raiz do repositório.
- **Arquivos Modificados:**
  - `README.md` (Atualizado)
  - `BOOTSTRAP_PROJECT.md` (Criado)
  - `GOVERNANCE.md` (Criado)
  - `AGENTS.md` (Criado)
  - `CONTEXT.md` (Criado)
  - `MEMORY.md` (Criado)
  - `ARCHITECTURE.md` (Criado)
  - `SPEC.md` (Criado)
  - `ROADMAP.md` (Criado)
  - `PATTERNS.md` (Criado)
  - `EXAMPLES.md` (Criado)
  - `DECISIONS.md` (Criado)
- **Resumo Técnico:** Elaboração dos 12 documentos padronizados com seções de `Confidence` e `Validação Humana Necessária`, conectados por links navegáveis.
- **Motivação:** Atendimento ao Prompt 2 para estruturar a base de conhecimento permanente do projeto.
- **Impacto:** Facilitar o onboarding de novos desenvolvedores e agentes de IA, evitando perda de contexto.
- **Riscos:** Nenhum.
- **Necessita Validação Humana?:** Não.

---

## [2026-07-21] — Reorganização Estrutural da Documentação (`/docs`) e Criação do CHANGELOG_AI.md

- **Agente:** Antigravity (Google DeepMind)
- **Modelo:** Gemini 3.5 Flash (High)
- **Objetivo:** Reorganizar a arquitetura de arquivos de documentação para eliminar a poluição visual no diretório raiz, centralizando especificações na pasta `docs/`.
- **Arquivos Modificados:**
  - `README.md`, `BOOTSTRAP_PROJECT.md`, `AGENTS.md`, `CHANGELOG_AI.md`.
  - Migração para `docs/`: `AUDIT.md`, `GOVERNANCE.md`, `CONTEXT.md`, `MEMORY.md`, `ARCHITECTURE.md`, `SPEC.md`, `ROADMAP.md`, `PATTERNS.md`, `EXAMPLES.md`, `DECISIONS.md`.
- **Resumo Técnico:** Limpeza do diretório raiz e atualização de todos os links relativos do repositório.
- **Motivação:** Atendimento ao Prompt 3 para maximizar a organização e a manutenibilidade.
- **Impacto:** Diretório raiz limpo e organizado.
- **Riscos:** Nenhum.
- **Necessita Validação Humana?:** Não.

---

## [2026-07-21] — Implantação da Estrutura Documental Corporativa (`.ai/`, `docs/`, `.meta/`)

- **Agente:** Antigravity (Google DeepMind)
- **Modelo:** Gemini 3.5 Flash (High)
- **Objetivo:** Padronizar o repositório no modelo corporativo de desenvolvimento assistido por Inteligência Artificial.
- **Arquivos Modificados:**
  - `README.md` (Atualizado com seções corporativas `# Organização do Projeto` e `# Documentação`).
  - `CHANGELOG.md` (Criado na raiz).
  - `CHANGELOG_AI.md` (Atualizado com log completo).
  - `.ai/BOOTSTRAP_PROJECT.md` (Migrado e atualizado).
  - `.ai/AGENTS.md` (Migrado e atualizado com seção `## Agent Compatibility`).
  - `.ai/AI_CONVENTIONS.md` (Criado como manual operacional de IAs).
  - `.ai/GOVERNANCE.md` (Migrado e atualizado com políticas permanentes).
  - `.ai/CONTEXT.md` (Migrado e atualizado com detalhamento de todos os diretórios).
  - `.ai/MEMORY.md` (Migrado e atualizado com limitações de infraestrutura).
  - `docs/ARCHITECTURE.md`, `docs/SPEC.md`, `docs/ROADMAP.md`, `docs/DECISIONS.md`, `docs/PATTERNS.md`, `docs/EXAMPLES.md` (Links e estrutura mantidos em `docs/`).
  - `.meta/AUDIT.md` (Migrado de `docs/` para `.meta/`).
  - `.meta/INVENTORY.md` (Criado para inventário de ativos/componentes).
  - `.meta/FILE_INDEX.md` (Criado para índice completo de caminhos).
  - `.meta/DEPENDENCY_GRAPH.md` (Criado para diagrama Mermaid de dependências).
  - `.meta/METRICS.md` (Criado para estatísticas de linhas e arquivos).
  - `.meta/WORKSPACE_ANALYSIS.md` (Criado para análise de acoplamento).
- **Resumo Técnico:** Divisão estrita da documentação em três áreas corporativas: `.ai/` (System Prompt Layer e Governança), `docs/` (Arquitetura e Contratos Técnicos) e `.meta/` (Artefatos Analíticos de Auditoria). Atualização e validação de 100% dos links navegáveis.
- **Motivação:** Atendimento integral às especificações do Prompt 4 para transformar o repositório em um ambiente corporativo padronizado para IA.
- **Impacto:** Repositório padronizado, de facilidade crítica de leitura por qualquer IA ou humano, sem redundâncias ou links quebrados.
- **Riscos:** Nenhum (arquivos de documentação perfeitamente isolados das regras de negócio em `/api` e `/web`).
- **Necessita Validação Humana?:** Não.

---

## [2026-11-13] — Implementação de Salas Privadas Protegidas por Senha

- **Agente:** Antigravity (Google DeepMind)
- **Modelo:** Gemini 4 Hydrogen
- **Objetivo:** Permitir salas privadas protegidas por senha única definida dentro de salas vazias, além de corrigir sanitização contra Path Traversal na API.
- **Arquivos Modificados / Criados:**
  - `specs/001-private-rooms/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/private-rooms-api.md`, `quickstart.md`, `tasks.md`)
  - `api/server.js`, `api/package.json`, `api/.gitignore`, `api/test/server.test.js`
  - `web/src/styles.css`, `web/src/app/services/room-auth.service.ts`, `web/src/app/services/room-auth.service.spec.ts`
  - `web/src/app/room/room.component.ts`, `web/src/app/room/room.component.html`, `web/src/app/room/room.component.css`, `web/src/app/room/room.component.spec.ts`
  - `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `render.yaml`, `CHANGELOG_AI.md`
- **Resumo Técnico:** Armazenamento isolado de hashes `scrypt` em `api/room-meta/`, tokens HMAC-SHA256 stateless por sala, download via ticket temporário assinado, rate limit no `/unlock`, sanitização de caminhos contra Path Traversal, e interface Angular na sala para definir senha (apenas quando vazia) e desbloquear salas privadas.
- **Motivação:** Atendimento à solicitação de criação de salas privadas seguindo o fluxo SDD definido em `AGENTS.md`.
- **Impacto:** Salas públicas permanecem inalteradas; salas privadas passam a exigir senha e token válido em todas as rotas de API.
- **Riscos:** Como o armazenamento no Render Free Tier é efêmero, os arquivos e os metadados de bloqueio em `api/room-meta/` expiram juntos quando a instância reinicia.
- **Necessita Validação Humana?:** Não.

---

## [2026-12-04] — Reestruturação Completa de SEO, Angular 19 SSG, Privacidade de Indexação e Descoberta Orgânica

- **Agente:** Antigravity (Google DeepMind)
- **Modelo:** Gemini 4 Neon (High)
- **Objetivo:** Preparar tecnicamente o DontFile (`https://dontfile.com.br/`) para indexação limpa, desambiguação de marca e descoberta orgânica no Brasil, mantendo a simplicidade da ferramenta e a privacidade integral das salas e arquivos dos usuários.
- **Arquivos Modificados / Criados:**
  - `specs/002-seo-ssg-discovery/` (`spec.md`, `plan.md`, `tasks.md`)
  - `api/seo-routes.js`, `api/server.js`, `api/package.json`, `api/package-lock.json`, `api/test/server.test.js`
  - `web/angular.json`, `web/package.json`, `web/package-lock.json`, `web/tsconfig.app.json`, `web/prerender-routes.txt`
  - `web/scripts/generate-assets.mjs`, `web/scripts/prepare-deploy.mjs`
  - `web/public/` (`og-image.png`, `logo-512.png`, `apple-touch-icon.png`, `favicon-96.png`, `favicon-48.png`, `favicon.ico`, `pix-qr.svg`, `site.webmanifest`)
  - `web/src/index.html`, `web/src/styles.css`, `web/src/main.server.ts`, `web/src/app/app.config.ts`, `web/src/app/app.config.server.ts`, `web/src/app/app.routes.ts`, `web/src/app/app.component.spec.ts`
  - `web/src/app/core/seo/` (`seo.config.ts`, `seo.service.ts`, `seo.service.spec.ts`)
  - `web/src/app/shared/` (`site-header/`, `site-footer/`, `pix-modal/`, `room-creator/` + spec)
  - `web/src/app/pages/` (`about/`, `privacy/`, `guides/`, `guide-detail/`, `not-found/`)
  - `web/src/app/home/*`, `web/src/app/room/*`
  - `api/public/` (rebuild completo de produção via `npm run build:deploy`)
  - `docs/SEO.md`, `.meta/SEO_AUDIT_REPORT.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `.ai/CONTEXT.md`, `.ai/MEMORY.md`, `CHANGELOG.md`, `CHANGELOG_AI.md`
- **Resumo Técnico:** Auditoria inicial ao vivo + baseline Lighthouse; implementação de pré-renderização estática (SSG) Angular 19 para 8 rotas institucionais e shell CSR dedicado (`room-shell.html` + `404.html` estático); cabeçalhos `X-Robots-Tag: noindex` em salas, API e downloads; `/robots.txt` e `/sitemap.xml` válidos; redirecionamento canônico `301` em salto único; compressão HTTP via `compression` fora de `/api/*`; remoção de FontAwesome CDN e `cdn.rawgit.com`; criação da camada centralizada de SEO/JSON-LD e de 4 guias práticos em `pt-BR`; revisão de segurança e qualidade com correções de ciclo de vida (`takeUntilDestroyed`, `trackBy`), escape JSON-LD, 404 estático, bloqueio de prefixos reservados na API, `Content-Security-Policy` e atualização do Express 4.x (`npm audit` limpo na API).
- **Motivação:** Atendimento integral à missão de SEO, indexação, posicionamento e descoberta orgânica seguindo SDD (`AGENTS.md`) e governança corporativa (`.ai/`).
- **Impacto:** Lighthouse SEO elevado de 83 para 100, Accessibility de 96 para 100 e Performance Mobile de 67 para 87 (Desktop 100/100/100/100); HTML completo pré-renderizado nas 8 rotas institucionais e proteção explícita contra indexação de salas e arquivos.
- **Riscos:** Reserva dos 3 segmentos raiz `/sobre`, `/privacidade` e `/guias`; cold start do Render Free Tier permanece dependente de eventual ativação de Cloudflare Free ou upgrade de plano; deploy em produção reinicia a VM efêmera.
- **Necessita Validação Humana?:** Sim (confirmar reserva de rotas institucionais, revisar copy/diff, autorizar commit/push/deploy e executar etapas manuais no Google Search Console, Bing Webmaster Tools e GitHub).
