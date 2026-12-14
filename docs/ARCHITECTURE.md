# Arquitetura do Sistema (ARCHITECTURE.md)

Este documento detalha a arquitetura técnica, modelo de implantação, diagrama de componentes e fluxos de dados do **DontFile**.

---

## 1. Visão Geral da Arquitetura

O DontFile adota uma arquitetura Monorepo baseada em duas aplicações desacopladas no desenvolvimento, mas integradas na implantação:

- **Backend (`/api`):** API RESTful desenvolvida em Node.js com Express e Multer para recepção e gerenciamento de uploads de arquivos no sistema de arquivos local.
- **Frontend (`/web`):** Single Page Application (SPA) desenvolvida em Angular 19 com Standalone Components para interação responsiva do usuário.

```mermaid
graph TD
    User([Usuário / Navegador]) -->|HTTPS| Proxy[Render Edge / Express Server]
    
    subgraph Express Backend - api/server.js
        Proxy -->|/api/*| REST[Rotas REST da API]
        Proxy -->|/ ou /:room| Static[Servidor de Estáticos - public/]
        
        REST -->|POST /upload| Multer[Multer Middleware]
        REST -->|GET /files| FS_List[Node fs.readdir & fs.statSync]
        REST -->|GET /download| FS_Read[Node res.download]
        REST -->|DELETE /delete| FS_Unlink[Node fs.unlink / fs.rm]
        
        Multer -->|Salva Arquivo| Disk[(uploads/roomName/)]
        FS_List -->|Lê Metadados| Disk
        FS_Read -->|Lê Arquivo| Disk
        FS_Unlink -->|Remove Arquivo| Disk
    end

    subgraph Angular Frontend - web/src
        Static -->|Serve SPA Compilada| AngularApp[Angular 19 SPA]
        AngularApp -->|HttpClient| REST
    end
```

---

## 2. Estrutura de Monorepo e Deploy Integrado

### Ambiente de Desenvolvimento Local

No desenvolvimento local, a aplicação roda em dois processos independentes:

1. **Backend:** Executado via `node server.js` em `http://localhost:3000`.
2. **Frontend:** Executado via `ng serve` em `http://localhost:4200`. As requisições HTTP enviadas para `/api/*` são retransmitidas para a porta `3000` via [web/proxy.conf.json](../web/proxy.conf.json).

### Ambiente de Produção (Render)

Em produção, conforme instruído no arquivo [render.yaml](../render.yaml):

```yaml
buildCommand: cd web && npm ci && npm run build:deploy && cd ../api && npm ci
startCommand: cd api && npm start
```

1. O Angular é compilado com pré-renderização estática (SSG) das rotas institucionais (`web/prerender-routes.txt`) gerando `web/dist/dontfile-web/browser`.
2. O script `build:deploy` executa `ng build && node scripts/prepare-deploy.mjs`, copiando os estáticos para `api/public` e gerando `room-shell.html`, `404.html` estático, `robots.txt` e `sitemap.xml`.
3. O servidor Express é iniciado em `api/server.js`, aplicando compressão HTTP (`compression`, fora de `/api/*`), redirecionamento canônico `301` em salto único, cabeçalhos de segurança e `X-Robots-Tag`.

---

## 3. Estrutura de Diretórios e Módulos

```
dontfile-angular-monorepo/
├── render.yaml               # Infraestrutura como Código do Render
├── README.md                 # Apresentação principal do repositório
├── BOOTSTRAP_PROJECT.md     # Guia de Onboarding (Raiz)
├── AGENTS.md                # Diretrizes para IAs (Raiz)
├── CHANGELOG_AI.md          # Registro de auditoria de IAs (Raiz)
├── docs/                     # Documentação técnica centralizada
│   ├── AUDIT.md              # Relatório de auditoria técnica
│   ├── ARCHITECTURE.md       # Documentação de arquitetura (este arquivo)
│   ├── SPEC.md               # Especificação técnica e contratos de API
│   ├── CONTEXT.md            # Contexto funcional
│   ├── MEMORY.md             # Memória permanente
│   ├── GOVERNANCE.md         # Governança do projeto
│   ├── ROADMAP.md            # Débitos técnicos e roadmap
│   ├── PATTERNS.md           # Padrões de código
│   ├── EXAMPLES.md           # Exemplos e snippets
│   └── DECISIONS.md          # Registro de ADRs
├── api/                      # Aplicação Backend (Node.js/Express)
│   ├── server.js             # Ponto de entrada da API e servidor HTTP
│   ├── package.json          # Dependências do backend
│   ├── uploads/              # Diretório efêmero de armazenamento
│   ├── room-meta/            # Metadados efêmeros de salas privadas (hash scrypt)
│   └── public/               # Build compilado do frontend Angular
└── web/                      # Aplicação Frontend (Angular 19)
    ├── angular.json          # Configuração do Angular CLI
    ├── proxy.conf.json       # Proxy de desenvolvimento local
    ├── package.json          # Dependências do frontend
    └── src/
        ├── index.html        # Shell HTML principal
        ├── styles.css        # Estilos globais
        └── app/
            ├── app.routes.ts # Definição de rotas da SPA
            ├── services/     # Serviços compartilhados (ex: RoomAuthService)
            ├── home/         # Componente da Landing Page
            └── room/         # Componente da Sala de Transferência
```

---

## 4. Estratégia de Roteamento

### Backend (Express)
- Normalização canônica `301` em salto único (host legado Render, `www`, HTTP atrás de proxy, `/index.html`, lowercase e remoção de trailing slash em rotas institucionais).
- Rotas `/api/:room(*)/...` enviam `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` e fornecem respostas JSON ou streams de download.
- `/robots.txt` e `/sitemap.xml` são servidos explicitamente com `Content-Type` válido.
- Rotas institucionais (`/`, `/sobre`, `/privacidade`, `/guias`, `/guias/:slug`) servem os arquivos pré-renderizados em `public/` (com `express.static(..., { index: false, redirect: false })`).
- Subpaths inválidos dos prefixos reservados, shells internos e extensões estáticas ausentes retornam `404` com `404.html` estático e `X-Robots-Tag: noindex, noarchive`.
- A rota coringa `app.get('/:room(*)', ...)` aplica `X-Robots-Tag: noindex, noarchive` e `Cache-Control: no-store`, servindo `public/room-shell.html` (CSR dedicado para salas).

### Frontend (Angular Router)
- `''` -> `HomeComponent` (página inicial pré-renderizada com criador de salas e conteúdo institucional).
- `'sobre'`, `'privacidade'`, `'guias'`, `'guias/:slug'` -> páginas institucionais e guias lazy-loaded e pré-renderizados (com subpaths inválidos direcionados para `NotFoundComponent`).
- `'**'` -> `RoomComponent` (lazy-loaded; limpa canonical/JSON-LD, aplica `noindex` e lê `router.url` para operar a sala).

---

## Documentos Relacionados

- [SPEC.md](SPEC.md)
- [CONTEXT.md](CONTEXT.md)
- [MEMORY.md](MEMORY.md)
- [DECISIONS.md](DECISIONS.md)
- [README.md](../README.md)

---

## Confidence

### Alta
- Estrutura de código, fluxo de build e roteamento confirmados em [api/server.js](../api/server.js), [render.yaml](../render.yaml) e [web/src/app/app.routes.ts](../web/src/app/app.routes.ts).

### Média
- Nenhuma.

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Nenhuma.
