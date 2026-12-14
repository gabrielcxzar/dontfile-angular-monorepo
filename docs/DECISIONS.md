# Registro de Decisões Arquiteturais (DECISIONS.md)

Este documento registra o histórico imutável de Decisões Arquiteturais (ADRs — Architecture Decision Records) tomadas no desenvolvimento do **DontFile**.

---

## ADR-001: Adição da Estrutura Monorepo (Node.js + Angular)

- **Data:** 2026-01-10 (**Inferência** baseada no histórico de criação do projeto)
- **Contexto:** Necessidade de construir um frontend rico e reativo junto a um backend simples para gestão de upload de arquivos.
- **Decisão:** Organizar o projeto como um monorepo contendo `/api` (Express.js) e `/web` (Angular 19 SPA).
- **Motivação:** Manter o backend e o frontend no mesmo repositório facilita o controle de versão e simplifica o pipeline de deploy em plataformas como o Render.
- **Alternativas Consideradas:**
  - Aplicação tradicional unificada com server-side rendering (EJS/Pug).
  - Repositórios Git separados para backend e frontend.
- **Impacto:** Simplificação no deploy; necessidade de scripts de cópia (`build:deploy`) para servimento integrado em produção.

---

## ADR-002: Servimento Estático Integrado via Express em Produção

- **Data:** 2026-01-12 (**Inferência**)
- **Contexto:** O plano gratuito do Render limita a quantidade de serviços web ativos simultaneamente.
- **Decisão:** Compilar a aplicação Angular e copiar os estáticos (`dist/dontfile-web/browser`) para `api/public`, permitindo que o servidor Express sirva tanto a API quanto a SPA estática.
- **Motivação:** Reduzir os custos de hospedagem rodando toda a aplicação sob uma única instância (Web Service) no Render.
- **Alternativas Consideradas:**
  - Deploy separado do frontend na Vercel/Netlify e backend no Render.
- **Impacto:** Dependência entre o build do Angular e a inicialização da API Node.js; roteamento coringa no Express (`app.get('/:room(*)', ...)`) para dar suporte à SPA.

---

## ADR-003: Armazenamento Efêmero sem Banco de Dados

- **Data:** 2026-01-15 (**Inferência**)
- **Contexto:** O projeto visa ser um serviço temporário, anônimo e sem atrito para compartilhamento rápido de arquivos.
- **Decisão:** Armazenar os arquivos diretamente no sistema de arquivos local (`api/uploads/<roomName>`) utilizando `fs` e `multer`, sem utilizar banco de dados relacional ou NoSQL.
- **Motivação:** Eliminar custos de banco de dados e manter a arquitetura extremamente simples e de baixo consumo de recursos.
- **Alternativas Consideradas:**
  - Armazenamento em nuvem (Amazon S3 / Supabase) com banco de dados PostgreSQL.
- **Impacto:** Todos os arquivos são efêmeros e apagados quando o servidor Render reinicia (após 15 minutos de inatividade ou em deploys). A aplicação precisa avisar explicitamente os usuários sobre o risco de perda de dados.

---

## ADR-004: Adoção de Standalone Components no Angular 19

- **Data:** 2026-02-01 (**Inferência**)
- **Contexto:** Modernização do frontend utilizando a versão mais recente do Angular.
- **Decisão:** Desenvolver todos os componentes do frontend (`AppComponent`, `HomeComponent`, `RoomComponent`) como Standalone Components.
- **Motivação:** Simplificar a estrutura de módulos do Angular, reduzindo boilerplate e facilitando a reutilização de código.
- **Alternativas Consideradas:**
  - Estrutura legada com `AppModule` e `SharedModule`.
- **Impacto:** Código mais limpo e modular; melhor integração com as APIs reativas modernas do Angular.

---

## ADR-005: Pré-renderização Estática (SSG) para Rotas Institucionais + CSR Dedicado para Salas

- **Data:** 2026-12-04
- **Contexto:** O HTML entregue inicialmente pela SPA Angular pura era vazio (`<app-root></app-root>`), sem metadados específicos por rota e com `robots.txt`/`sitemap.xml` caindo no fallback da SPA, impedindo indexação saudável e prejudicando LCP/FCP.
- **Decisão:** Habilitar pré-renderização estática em build time (`ssr: false`, `prerender.routesFile`) via `@angular-devkit/build-angular:application` exclusivamente para as 8 rotas públicas institucionais, enquanto `web/scripts/prepare-deploy.mjs` gera `api/public/room-shell.html` (a partir de `index.csr.html`, com `noindex, noarchive` e sem conteúdo/canonical/JSON-LD da Home) e um `404.html` estático para erros HTTP 404.
- **Motivação:** Entregar HTML completo, acessível e rastreável antes do JavaScript nas páginas institucionais sem precisar manter um servidor SSR em runtime, preservando 100% da arquitetura integrada em `render.yaml` e `api/server.js`.
- **Alternativas Consideradas:**
  - SSR completo em runtime no Node.js (adicionaria custo de CPU/memória na VM gratuita do Render e risco de renderizar salas no servidor).
  - Separar frontend institucional em hospedagem distinta imediatamente (aumentaria complexidade de roteamento antes da necessidade comprovada).
- **Impacto:** Compatibilidade integral com `build:deploy`; `express.static` passa a operar com `{ index: false, redirect: false }` para evitar loops `301` com pastas SSG; salas permanecem 100% CSR e isoladas da indexação.

---

## ADR-006: Reserva Mínima de Namespace Institucional e Política Explícita de `X-Robots-Tag`

- **Data:** 2026-12-04
- **Contexto:** Como qualquer rota raiz `/:room(*)` cria uma sala dinâmica, era necessário publicar páginas institucionais e guias em português sem quebrar links de salas existentes nem expor salas de usuários aos buscadores.
- **Decisão:** Reservar apenas 3 novos segmentos raiz (`/sobre`, `/privacidade`, `/guias`) além de `/api`, documentados em [api/seo-routes.js](../api/seo-routes.js) e [web/src/app/core/seo/seo.config.ts](../web/src/app/core/seo/seo.config.ts). Aplicar `X-Robots-Tag: noindex, noarchive` em `/:room(*)` e `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` em `/api/*`, mantendo `robots.txt` com `Disallow: /api/` (sem bloquear salas no `robots.txt` para permitir leitura da diretiva `noindex`).
- **Motivação:** Proteger rigorosamente a privacidade das salas e arquivos enquanto minimiza o risco de colisão com nomes comuns de salas.
- **Alternativas Consideradas:**
  - Bloquear salas em `robots.txt` (impediria o Googlebot de ler `noindex` em URLs compartilhadas externamente).
  - Multiplicar dezenas de rotas de topo por palavra-chave (aumentaria colisões e geraria conteúdo artificial).
- **Impacto:** Salas de usuários e downloads permanecem protegidos contra indexação; subcaminhos inválidos de `/sobre/*`, `/privacidade/*` e `/guias/*` retornam `404` estático `noindex`.

---

## Documentos Relacionados

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [SPEC.md](SPEC.md)
- [SEO.md](SEO.md)
- [MEMORY.md](MEMORY.md)
- [README.md](../README.md)

---

## Confidence

### Alta
- Contexto, decisões e impactos confirmados diretamente pela estrutura do código e manifestos de implantação ([render.yaml](../render.yaml), [api/server.js](../api/server.js)).

### Média
- **Inferência:** Datas exatas de tomada de decisão estimados com base no histórico do projeto.

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Confirmação das datas estimadas nas ADRs.
