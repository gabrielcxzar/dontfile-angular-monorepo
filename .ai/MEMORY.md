# Memória Permanente do Projeto (MEMORY.md)

Este documento registra o conhecimento técnico permanente, decisões consolidadas, limitações de infraestrutura e fatos técnicos que devem persistir entre diferentes sessões de desenvolvimento.

---

## 1. Infraestrutura e Hospedagem (Render PaaS)

- **Plano Gratuito Render:** A API Node.js e a aplicação frontend estão hospedadas no plano gratuito do Render sob a definição em [../render.yaml](../render.yaml).
- **Efemeridade do Sistema de Arquivos:** O disco da VM no Render é totalmente efêmero. O reinício da instância (ocorrido a cada novo deploy ou após 15 minutos de inatividade sem requisições) deleta permanentemente todo o conteúdo da pasta [../api/uploads](../api/uploads).
- **Domínio Canônico e Redirecionamento:** O servidor redireciona em salto único `301` requisições do subdomínio legado `dontfile.onrender.com`, de `www.dontfile.com.br`, de HTTP atrás de proxy e de variações `/index.html`/trailing slash em rotas institucionais para o domínio oficial `https://dontfile.com.br` (configurado em [../api/server.js](../api/server.js)).

---

## 2. Estrutura de Armazenamento, SSG e Build

- **Pasta de Uploads e Metadados Privados:** O backend salva arquivos em [../api/uploads](../api/uploads) e metadados de salas privadas (hash `scrypt`) em `api/room-meta/`. Ambos são efêmeros e ignorados no `.gitignore`.
- **Servimento Estático SSG + CSR de Produção:** No deploy, o Angular compila com pré-renderização estática (`ssr: false`, `web/prerender-routes.txt`) para `web/dist/dontfile-web/browser`, e `web/scripts/prepare-deploy.mjs` prepara `api/public` com as 8 rotas institucionais pré-renderizadas, `room-shell.html` (CSR dedicado com `noindex` para `/:room(*)`), `404.html` estático, `robots.txt` e `sitemap.xml`.
- **Prefixos Reservados e Isolamento de Indexação:** Os segmentos raiz `api`, `sobre`, `privacidade` e `guias` são reservados (ver [../api/seo-routes.js](../api/seo-routes.js)). Todas as salas `/:room(*)` e `/api/*` emitem cabeçalhos HTTP `X-Robots-Tag: noindex`.
- **Compressão HTTP:** `api/server.js` utiliza o middleware `compression` apenas fora de `/api/*` para otimizar HTML/JS/CSS/SVG/XML sem comprimir streams binários de download nem respostas `no-store`.
- **Proxy de Desenvolvimento:** Durante o desenvolvimento local com `ng serve`, as chamadas iniciadas em `http://localhost:4200/api` são redirecionadas para `http://localhost:3000` através do arquivo [../web/proxy.conf.json](../web/proxy.conf.json).

---

## 3. Limitações de Design e Tecnologias

- **Tamanho Máximo de Upload:** O limite por arquivo é fixado em 100 Megabytes (100 * 1024 * 1024 bytes) tanto na validação do frontend ([../web/src/app/room/room.component.ts](../web/src/app/room/room.component.ts)) quanto no Multer do backend ([../api/server.js](../api/server.js)).
- **Sem Banco de Dados:** Não há banco de dados relacional ou NoSQL no projeto. As informações de arquivos (nome, tamanho, data de modificação) são extraídas diretamente do sistema de arquivos via `fs.statSync`.

---

## Documentos Relacionados

- [../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md)
- [../docs/DECISIONS.md](../docs/DECISIONS.md)
- [../.meta/AUDIT.md](../.meta/AUDIT.md)
- [../README.md](../README.md)

---

## Confidence

### Alta
- Fatos confirmados pelas configurações de infraestrutura em [../render.yaml](../render.yaml), [../api/server.js](../api/server.js) e [../web/package.json](../web/package.json).

### Média
- Nenhuma.

### Baixa
- Nenhuma.

---

## Validação Humana Necessária

- Nenhuma.
