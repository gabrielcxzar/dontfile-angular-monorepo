import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');
const browserDistDir = path.join(webRoot, 'dist', 'dontfile-web', 'browser');
const apiPublicDir = path.resolve(webRoot, '..', 'api', 'public');

const require = createRequire(import.meta.url);
const {
  buildDefaultRobotsTxt,
  buildDefaultSitemapXml
} = require(path.resolve(webRoot, '..', 'api', 'seo-routes.js'));

const CANONICAL_DOMAIN = (process.env.CANONICAL_DOMAIN || 'dontfile.com.br').toLowerCase();

if (!fs.existsSync(browserDistDir)) {
  throw new Error(`Diretório de build não encontrado: ${browserDistDir}`);
}

fs.rmSync(apiPublicDir, { recursive: true, force: true });
fs.mkdirSync(apiPublicDir, { recursive: true });
fs.cpSync(browserDistDir, apiPublicDir, { recursive: true });

const csrShellPath = path.join(apiPublicDir, 'index.csr.html');
if (!fs.existsSync(csrShellPath)) {
  throw new Error(
    `index.csr.html não foi gerado pelo Angular SSG em ${apiPublicDir}. Abortando para evitar vazamento da Home para room-shell.html.`
  );
}

const rawShellHtml = fs.readFileSync(csrShellPath, 'utf8');

function buildShellHtml(baseHtml, title, extraMetaTags) {
  let html = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  html = html.replace(/<meta\s+name="robots"[^>]*>/gi, '');
  html = html.replace(/<link\s+rel="canonical"[^>]*>/gi, '');
  html = html.replace(/<script[^>]+application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace('</head>', `  ${extraMetaTags.join('\n  ')}\n</head>`);
  return html;
}

const roomShellHtml = buildShellHtml(rawShellHtml, 'Sala de Arquivos – DontFile', [
  '<meta name="robots" content="noindex, noarchive">',
  '<meta name="description" content="Sala temporária de transferência de arquivos no DontFile. Envie e baixe arquivos de até 100 MB pelo navegador, sem cadastro.">',
  '<meta property="og:type" content="website">',
  '<meta property="og:locale" content="pt_BR">',
  '<meta property="og:site_name" content="DontFile">',
  '<meta property="og:title" content="Sala no DontFile – Transferência Temporária de Arquivos">',
  '<meta property="og:description" content="Acesse esta sala no DontFile para enviar ou baixar arquivos temporários de até 100 MB sem cadastro.">',
  `<meta property="og:image" content="https://${CANONICAL_DOMAIN}/og-image.png">`,
  '<meta name="twitter:card" content="summary_large_image">'
]);

// Página 404 estática (sem bootstrap SPA) para garantir que respostas HTTP 404 nunca virem sala no navegador
const staticNotFoundHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Página não encontrada – DontFile</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, noarchive">
  <meta name="description" content="A página institucional solicitada não foi encontrada no DontFile.">
  <meta name="theme-color" content="#00C8FF">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #121212; color: #E0E0E0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
    main { max-width: 520px; width: 100%; background: #1A1A1A; border: 1px solid #2E2E2E; border-radius: 12px; padding: 32px; text-align: center; }
    .brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #fff; font-weight: 700; font-size: 1.25rem; margin-bottom: 20px; }
    h1 { font-size: 1.8rem; color: #fff; margin-bottom: 10px; }
    p { color: #C2C2C2; line-height: 1.55; margin-bottom: 24px; }
    .actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }
    a.btn { display: inline-block; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: 700; background: #00C8FF; color: #121212; }
    a.btn.secondary { background: #2E2E2E; color: #fff; font-weight: 500; }
  </style>
</head>
<body>
  <main>
    <a class="brand" href="/">
      <img src="/favicon.svg" width="32" height="32" alt="Logo do DontFile">
      <span>DontFile</span>
    </a>
    <h1>Página não encontrada (404)</h1>
    <p>O endereço solicitado não corresponde a uma página válida do DontFile.</p>
    <div class="actions">
      <a class="btn" href="/">Ir para o DontFile</a>
      <a class="btn secondary" href="/guias">Ver guias</a>
    </div>
  </main>
</body>
</html>
`;

fs.writeFileSync(path.join(apiPublicDir, 'room-shell.html'), roomShellHtml, 'utf8');
fs.writeFileSync(path.join(apiPublicDir, '404.html'), staticNotFoundHtml, 'utf8');
fs.rmSync(csrShellPath, { force: true });

fs.writeFileSync(
  path.join(apiPublicDir, 'robots.txt'),
  buildDefaultRobotsTxt(CANONICAL_DOMAIN),
  'utf8'
);
fs.writeFileSync(
  path.join(apiPublicDir, 'sitemap.xml'),
  buildDefaultSitemapXml(CANONICAL_DOMAIN),
  'utf8'
);

console.log('Deploy estático preparado com sucesso em api/public (SSG + room-shell + 404 estático + robots.txt + sitemap.xml).');
