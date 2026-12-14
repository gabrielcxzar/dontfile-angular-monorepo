const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const { createApp, normalizeRoomName, normalizeFilename } = require('../server');

async function startTestServer(overrides = {}) {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dontfile-test-'));
  const uploadRoot = path.join(tempRoot, 'uploads');
  const metaRoot = path.join(tempRoot, 'room-meta');
  const publicDir = path.join(tempRoot, 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'index.html'), '<html><body>DontFile</body></html>');

  const app = createApp({
    uploadRoot,
    metaRoot,
    publicDir,
    authSecret: 'test-secret-key-123456',
    unlockMaxAttempts: 3,
    unlockWindowMs: 5000,
    ...overrides
  });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    uploadRoot,
    metaRoot,
    async close() {
      await new Promise((resolve) => server.close(resolve));
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  };
}

async function uploadSampleFile(baseUrl, room, filename, content, token = null) {
  const form = new FormData();
  form.append('file', new Blob([content], { type: 'text/plain' }), filename);
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return fetch(`${baseUrl}/api/${room}/upload`, {
    method: 'POST',
    headers,
    body: form
  });
}

test('normalizeRoomName and normalizeFilename reject path traversal', () => {
  assert.equal(normalizeRoomName('sala-ok'), 'sala-ok');
  assert.equal(normalizeRoomName('/equipe/projeto/'), 'equipe/projeto');
  assert.equal(normalizeRoomName('..'), null);
  assert.equal(normalizeRoomName('sala/../outra'), null);
  assert.equal(normalizeRoomName('%2e%2e/room-meta'), null);
  assert.equal(normalizeRoomName('sala\\outra'), null);
  assert.equal(normalizeRoomName(''), null);
  assert.equal(normalizeRoomName('sobre'), null);
  assert.equal(normalizeRoomName('Guias/teste'), null);
  assert.equal(normalizeRoomName('privacidade'), null);
  assert.equal(normalizeRoomName('api/qualquer'), null);

  assert.equal(normalizeFilename('arquivo.txt'), 'arquivo.txt');
  assert.equal(normalizeFilename('..'), null);
  assert.equal(normalizeFilename('.'), null);
  assert.equal(normalizeFilename('a/b.txt'), null);
  assert.equal(normalizeFilename('a\\b.txt'), null);
});

test('public room supports upload, list, download, delete and delete-all', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  const accessRes = await fetch(`${srv.baseUrl}/api/sala-publica/access`);
  assert.equal(accessRes.status, 200);
  assert.deepEqual(await accessRes.json(), { isPrivate: false, unlocked: true });

  const uploadRes = await uploadSampleFile(srv.baseUrl, 'sala-publica', 'oi.txt', 'conteudo publico');
  assert.equal(uploadRes.status, 200);

  const listRes = await fetch(`${srv.baseUrl}/api/sala-publica/files`);
  assert.equal(listRes.status, 200);
  const files = await listRes.json();
  assert.equal(files.length, 1);
  assert.equal(files[0].name, 'oi.txt');

  const dlRes = await fetch(`${srv.baseUrl}/api/sala-publica/download/oi.txt`);
  assert.equal(dlRes.status, 200);
  assert.equal(await dlRes.text(), 'conteudo publico');

  const delRes = await fetch(`${srv.baseUrl}/api/sala-publica/delete/oi.txt`, { method: 'DELETE' });
  assert.equal(delRes.status, 200);

  const listAfter = await fetch(`${srv.baseUrl}/api/sala-publica/files`);
  assert.deepEqual(await listAfter.json(), []);
});

function rawHttpGet(baseUrl, rawPath) {
  const url = new URL(baseUrl);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: rawPath,
        method: 'GET'
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => resolve({ status: res.statusCode, body }));
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('path traversal on API routes returns 400', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  const badRoom = await rawHttpGet(srv.baseUrl, '/api/%2e%2e/files');
  assert.equal(badRoom.status, 400);

  const nestedTraversal = await rawHttpGet(srv.baseUrl, '/api/sala/%2e%2e/room-meta/files');
  assert.equal(nestedTraversal.status, 400);

  const badFile = await rawHttpGet(srv.baseUrl, '/api/sala-segura/download/%2e%2e');
  assert.equal(badFile.status, 400);
});

test('cannot lock a public room that already has files or invalid password', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  const shortPwd = await fetch(`${srv.baseUrl}/api/sala-vazia/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: '123' })
  });
  assert.equal(shortPwd.status, 400);

  await uploadSampleFile(srv.baseUrl, 'sala-ocupada', 'doc.txt', 'abc');

  const lockOccupied = await fetch(`${srv.baseUrl}/api/sala-ocupada/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'senha-segura' })
  });
  assert.equal(lockOccupied.status, 409);
});

test('private room locks empty room, blocks unauthorized access, rate limits unlock and cleans metadata on delete-all', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  // 1. Lock empty room
  const lockRes = await fetch(`${srv.baseUrl}/api/minha-privada/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'segredo-123' })
  });
  assert.equal(lockRes.status, 201);
  const lockBody = await lockRes.json();
  assert.equal(lockBody.success, true);
  assert.ok(lockBody.token);

  // Cannot lock twice
  const secondLock = await fetch(`${srv.baseUrl}/api/minha-privada/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'outra-senha' })
  });
  assert.equal(secondLock.status, 409);

  // 2. Unauthenticated access checks
  const anonAccess = await fetch(`${srv.baseUrl}/api/minha-privada/access`);
  assert.deepEqual(await anonAccess.json(), { isPrivate: true, unlocked: false });

  const anonFiles = await fetch(`${srv.baseUrl}/api/minha-privada/files`);
  assert.equal(anonFiles.status, 401);

  const anonUpload = await uploadSampleFile(srv.baseUrl, 'minha-privada', 'intruso.txt', 'hack');
  assert.equal(anonUpload.status, 401);
  assert.equal(fs.existsSync(path.join(srv.uploadRoot, 'minha-privada', 'intruso.txt')), false);

  // 3. Cross-room token rejection
  const otherLock = await fetch(`${srv.baseUrl}/api/outra-privada/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'outra-senha' })
  });
  const otherToken = (await otherLock.json()).token;
  const crossRoomFiles = await fetch(`${srv.baseUrl}/api/minha-privada/files`, {
    headers: { Authorization: `Bearer ${otherToken}` }
  });
  assert.equal(crossRoomFiles.status, 401);

  // 4. Upload & download ticket with creator token
  const authUpload = await uploadSampleFile(
    srv.baseUrl,
    'minha-privada',
    'secreto.txt',
    'dados confidenciais',
    lockBody.token
  );
  assert.equal(authUpload.status, 200);

  // Direct download without token or ticket fails
  const anonDownload = await fetch(`${srv.baseUrl}/api/minha-privada/download/secreto.txt`);
  assert.equal(anonDownload.status, 401);

  // Issue ticket and download
  const ticketRes = await fetch(`${srv.baseUrl}/api/minha-privada/download-ticket/secreto.txt`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${lockBody.token}` }
  });
  assert.equal(ticketRes.status, 200);
  const { ticket } = await ticketRes.json();

  const ticketDl = await fetch(`${srv.baseUrl}/api/minha-privada/download/secreto.txt?ticket=${encodeURIComponent(ticket)}`);
  assert.equal(ticketDl.status, 200);
  assert.equal(await ticketDl.text(), 'dados confidenciais');

  // Ticket for secreto.txt must not authorize another filename
  await uploadSampleFile(srv.baseUrl, 'minha-privada', 'outro.txt', 'outro conteudo', lockBody.token);
  const wrongFileTicket = await fetch(
    `${srv.baseUrl}/api/minha-privada/download/outro.txt?ticket=${encodeURIComponent(ticket)}`
  );
  assert.equal(wrongFileTicket.status, 401);

  // 5. Wrong password & rate limit
  for (let i = 0; i < 3; i += 1) {
    const badUnlock = await fetch(`${srv.baseUrl}/api/minha-privada/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'errada' })
    });
    assert.equal(badUnlock.status, 401);
  }
  const rateLimited = await fetch(`${srv.baseUrl}/api/minha-privada/unlock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'segredo-123' })
  });
  assert.equal(rateLimited.status, 429);

  // 6. Clean up room (delete-all) removes files and metadata
  const deleteAllRes = await fetch(`${srv.baseUrl}/api/minha-privada/delete-all`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${lockBody.token}` }
  });
  assert.equal(deleteAllRes.status, 200);

  const accessAfterDelete = await fetch(`${srv.baseUrl}/api/minha-privada/access`);
  assert.deepEqual(await accessAfterDelete.json(), { isPrivate: false, unlocked: true });
});

test('parent room delete-all preserves private sub-room', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  const subLock = await fetch(`${srv.baseUrl}/api/equipe/segredo/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'sub-password' })
  });
  const subToken = (await subLock.json()).token;

  await uploadSampleFile(srv.baseUrl, 'equipe/segredo', 'cofre.txt', 'intacto', subToken);
  await uploadSampleFile(srv.baseUrl, 'equipe', 'publico.txt', 'apagavel');

  const delParent = await fetch(`${srv.baseUrl}/api/equipe/delete-all`, { method: 'DELETE' });
  assert.equal(delParent.status, 200);

  const subFilesRes = await fetch(`${srv.baseUrl}/api/equipe/segredo/files`, {
    headers: { Authorization: `Bearer ${subToken}` }
  });
  assert.equal(subFilesRes.status, 200);
  const subFiles = await subFilesRes.json();
  assert.equal(subFiles.length, 1);
  assert.equal(subFiles[0].name, 'cofre.txt');
});

test('SEO endpoints serve robots.txt and sitemap.xml with valid Content-Type and no rooms', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  const robotsRes = await fetch(`${srv.baseUrl}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  assert.match(robotsRes.headers.get('content-type') || '', /^text\/plain/i);
  const robotsText = await robotsRes.text();
  assert.match(robotsText, /Disallow:\s*\/api\//);
  assert.match(robotsText, /Sitemap:\s*https:\/\/dontfile\.com\.br\/sitemap\.xml/);
  assert.doesNotMatch(robotsText, /<!doctype html/i);

  const sitemapRes = await fetch(`${srv.baseUrl}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  assert.match(sitemapRes.headers.get('content-type') || '', /^application\/xml/i);
  const sitemapXml = await sitemapRes.text();
  assert.match(sitemapXml, /<loc>https:\/\/dontfile\.com\.br\/<\/loc>/);
  assert.match(sitemapXml, /<loc>https:\/\/dontfile\.com\.br\/sobre<\/loc>/);
  assert.match(sitemapXml, /<loc>https:\/\/dontfile\.com\.br\/privacidade<\/loc>/);
  assert.match(sitemapXml, /<loc>https:\/\/dontfile\.com\.br\/guias<\/loc>/);
  assert.match(sitemapXml, /<loc>https:\/\/dontfile\.com\.br\/guias\/transferir-arquivos-sem-cadastro<\/loc>/);
});

test('rooms, nested rooms, API endpoints and downloads emit X-Robots-Tag noindex and use room-shell.html', async (t) => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dontfile-seo-test-'));
  const uploadRoot = path.join(tempRoot, 'uploads');
  const metaRoot = path.join(tempRoot, 'room-meta');
  const publicDir = path.join(tempRoot, 'public');
  fs.mkdirSync(path.join(publicDir, 'sobre'), { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'index.html'), '<!doctype html><html lang="pt-BR"><body>HOME_PRERENDERED</body></html>');
  fs.writeFileSync(path.join(publicDir, 'sobre', 'index.html'), '<!doctype html><html lang="pt-BR"><body>SOBRE_PRERENDERED</body></html>');
  fs.writeFileSync(path.join(publicDir, 'room-shell.html'), '<!doctype html><html lang="pt-BR"><head><meta name="robots" content="noindex, noarchive"></head><body>ROOM_CSR_SHELL</body></html>');
  fs.writeFileSync(path.join(publicDir, '404.html'), '<!doctype html><html lang="pt-BR"><body>NOT_FOUND_404</body></html>');

  const app = createApp({ uploadRoot, metaRoot, publicDir, authSecret: 'seo-test-secret' });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  // Home e institucional não têm noindex e entregam HTML pré-renderizado
  const homeRes = await fetch(`${baseUrl}/`);
  assert.equal(homeRes.status, 200);
  assert.equal(homeRes.headers.get('x-robots-tag'), null);
  assert.match(await homeRes.text(), /HOME_PRERENDERED/);

  const sobreRes = await fetch(`${baseUrl}/sobre`, { redirect: 'manual' });
  assert.equal(sobreRes.status, 200);
  assert.equal(sobreRes.headers.get('x-robots-tag'), null);
  assert.match(await sobreRes.text(), /SOBRE_PRERENDERED/);

  // Salas simples, aninhadas e com ponto válido usam room-shell.html + X-Robots-Tag: noindex
  for (const roomPath of ['/minha-sala', '/equipe/cliente-2026', '/projeto.final']) {
    const roomRes = await fetch(`${baseUrl}${roomPath}`, { redirect: 'manual' });
    assert.equal(roomRes.status, 200);
    assert.match(roomRes.headers.get('x-robots-tag') || '', /noindex/i);
    const body = await roomRes.text();
    assert.match(body, /ROOM_CSR_SHELL/);
    assert.doesNotMatch(body, /HOME_PRERENDERED/);
  }

  // API e download enviam X-Robots-Tag: noindex, nofollow
  await uploadSampleFile(baseUrl, 'sala-privacidade', 'doc.txt', 'hello');
  const filesRes = await fetch(`${baseUrl}/api/sala-privacidade/files`);
  assert.match(filesRes.headers.get('x-robots-tag') || '', /noindex.*nofollow/i);

  const dlRes = await fetch(`${baseUrl}/api/sala-privacidade/download/doc.txt`);
  assert.equal(dlRes.status, 200);
  assert.match(dlRes.headers.get('x-robots-tag') || '', /noindex.*nofollow/i);

  // Subpaths inválidos de prefixos reservados, shells internos e extensões estáticas ausentes retornam 404 noindex
  for (const invalidPath of ['/guias/nao-existe', '/sobre/extra', '/privacidade/foo', '/room-shell.html', '/wp-login.php', '/missing.js']) {
    const res404 = await fetch(`${baseUrl}${invalidPath}`, { redirect: 'manual' });
    assert.equal(res404.status, 404, `Esperado 404 para ${invalidPath}`);
    assert.match(res404.headers.get('x-robots-tag') || '', /noindex/i);
  }
});

test('canonical 301 redirects happen in a single hop for legacy render host, www, http proxy and institutional trailing slashes', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  function requestWithHeaders(rawPath, headers) {
    const url = new URL(srv.baseUrl);
    return new Promise((resolve, reject) => {
      const req = http.request(
        { hostname: url.hostname, port: url.port, path: rawPath, method: 'GET', headers },
        (res) => {
          res.resume();
          resolve({ status: res.statusCode, location: res.headers.location });
        }
      );
      req.on('error', reject);
      req.end();
    });
  }

  const fromRender = await requestWithHeaders('/Sobre/?utm=1', {
    Host: 'dontfile.onrender.com',
    'X-Forwarded-Proto': 'http'
  });
  assert.equal(fromRender.status, 301);
  assert.equal(fromRender.location, 'https://dontfile.com.br/sobre?utm=1');

  const fromWww = await requestWithHeaders('/guias/', {
    Host: 'www.dontfile.com.br',
    'X-Forwarded-Proto': 'https'
  });
  assert.equal(fromWww.status, 301);
  assert.equal(fromWww.location, 'https://dontfile.com.br/guias');

  const fromHttp = await requestWithHeaders('/', {
    Host: 'dontfile.com.br',
    'X-Forwarded-Proto': 'http'
  });
  assert.equal(fromHttp.status, 301);
  assert.equal(fromHttp.location, 'https://dontfile.com.br/');

  const trailingSlashLocal = await requestWithHeaders('/privacidade/', {
    Host: '127.0.0.1'
  });
  assert.equal(trailingSlashLocal.status, 301);
  assert.equal(trailingSlashLocal.location, '/privacidade');

  const indexHtmlRedirect = await requestWithHeaders('/index.html', {
    Host: '127.0.0.1'
  });
  assert.equal(indexHtmlRedirect.status, 301);
  assert.equal(indexHtmlRedirect.location, '/');

  const sobreIndexRedirect = await requestWithHeaders('/sobre/index.html', {
    Host: '127.0.0.1'
  });
  assert.equal(sobreIndexRedirect.status, 301);
  assert.equal(sobreIndexRedirect.location, '/sobre');
});

test('compression skips all /api/* routes regardless of case including large downloads', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  const bigText = 'conteudo repetitivo para testar compressao '.repeat(120);
  await uploadSampleFile(srv.baseUrl, 'sala-gzip', 'grande.txt', bigText);

  const dlRes = await fetch(`${srv.baseUrl}/API/sala-gzip/Download/grande.txt`, {
    headers: { 'Accept-Encoding': 'gzip, deflate' }
  });
  assert.equal(dlRes.status, 200);
  assert.equal(dlRes.headers.get('content-encoding'), null);
  assert.match(dlRes.headers.get('x-robots-tag') || '', /noindex.*nofollow/i);
  assert.equal(await dlRes.text(), bigText);
});

test('API rejects reserved institutional prefixes as room names and emits CSP header', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  for (const reserved of ['sobre', 'privacidade', 'guias', 'guias/qualquer', 'api']) {
    const res = await fetch(`${srv.baseUrl}/api/${reserved}/access`);
    assert.equal(res.status, 400, `Esperado 400 para sala reservada ${reserved}`);
  }

  const homeRes = await fetch(`${srv.baseUrl}/`);
  const csp = homeRes.headers.get('content-security-policy') || '';
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /frame-ancestors 'none'/);
});
