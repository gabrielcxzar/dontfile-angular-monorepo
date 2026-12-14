import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '..', 'public');

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
].filter(Boolean);

const chromeBin = chromeCandidates.find((p) => fs.existsSync(p));
if (!chromeBin) {
  throw new Error('Chrome/Chromium não encontrado. Defina CHROME_PATH para regenerar os ativos PNG/ICO.');
}

const faviconSvg = fs.readFileSync(path.join(publicDir, 'favicon.svg'), 'utf8');
const faviconDataUri = `data:image/svg+xml;base64,${Buffer.from(faviconSvg).toString('base64')}`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dontfile-assets-'));

function renderHtmlToPng(html, width, height, outputPath) {
  const htmlPath = path.join(tmpDir, `${path.basename(outputPath)}.html`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
  execFileSync(
    chromeBin,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${width},${height}`,
      `--screenshot=${outputPath}`,
      fileUrl
    ],
    { stdio: 'pipe' }
  );
}

function buildIconHtml(size) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${size}px; height: ${size}px; overflow: hidden; background: transparent; }
  img { display: block; width: ${size}px; height: ${size}px; }
</style>
</head>
<body>
  <img src="${faviconDataUri}" alt="">
</body>
</html>`;
}

function buildOgHtml() {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: radial-gradient(circle at 85% 18%, rgba(0, 200, 255, 0.22), transparent 46%),
                radial-gradient(circle at 12% 88%, rgba(0, 200, 255, 0.12), transparent 42%),
                #121212;
    color: #E0E0E0;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  }
  .frame {
    width: 1200px;
    height: 630px;
    padding: 64px 72px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .brand img {
    width: 72px;
    height: 72px;
    border-radius: 14px;
    box-shadow: 0 10px 28px rgba(0, 200, 255, 0.22);
  }
  .brand-name {
    font-size: 40px;
    font-weight: 800;
    color: #FFFFFF;
    letter-spacing: -0.5px;
  }
  .brand-url {
    font-size: 20px;
    color: #00C8FF;
    font-weight: 600;
  }
  .hero h1 {
    font-size: 56px;
    line-height: 1.15;
    font-weight: 800;
    color: #FFFFFF;
    max-width: 980px;
    margin-bottom: 22px;
  }
  .hero h1 span {
    color: #00C8FF;
  }
  .hero p {
    font-size: 26px;
    line-height: 1.45;
    color: #B8C2CC;
    max-width: 920px;
  }
  .pills {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }
  .pill {
    background: #1F1F1F;
    border: 1px solid #333333;
    border-radius: 999px;
    padding: 12px 22px;
    font-size: 20px;
    font-weight: 600;
    color: #E0E0E0;
  }
  .pill strong {
    color: #00C8FF;
  }
</style>
</head>
<body>
  <div class="frame">
    <div class="brand">
      <img src="${faviconDataUri}" alt="DontFile">
      <div>
        <div class="brand-name">DontFile</div>
        <div class="brand-url">dontfile.com.br</div>
      </div>
    </div>
    <div class="hero">
      <h1>Transferir arquivos online <span>grátis e sem cadastro</span></h1>
      <p>Crie uma sala por link, envie seus arquivos direto pelo navegador e compartilhe sem e-mail, sem login e sem instalar apps.</p>
    </div>
    <div class="pills">
      <div class="pill"><strong>Sem cadastro</strong> e sem e-mail</div>
      <div class="pill">Até <strong>100 MB</strong> por arquivo</div>
      <div class="pill">Salas com <strong>senha opcional</strong></div>
      <div class="pill">100% no <strong>navegador</strong></div>
    </div>
  </div>
</body>
</html>`;
}

function createIcoFromPngs(pngEntries) {
  const count = pngEntries.length;
  const headerSize = 6 + count * 16;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = ICO
  header.writeUInt16LE(count, 4);

  let offset = headerSize;
  const chunks = [header];

  pngEntries.forEach((entry, index) => {
    const dirOffset = 6 + index * 16;
    const dim = entry.size >= 256 ? 0 : entry.size;
    header.writeUInt8(dim, dirOffset + 0);
    header.writeUInt8(dim, dirOffset + 1);
    header.writeUInt8(0, dirOffset + 2);
    header.writeUInt8(0, dirOffset + 3);
    header.writeUInt16LE(1, dirOffset + 4);
    header.writeUInt16LE(32, dirOffset + 6);
    header.writeUInt32LE(entry.buffer.length, dirOffset + 8);
    header.writeUInt32LE(offset, dirOffset + 12);
    offset += entry.buffer.length;
    chunks.push(entry.buffer);
  });

  return Buffer.concat(chunks);
}

try {
  const sizes = [
    { size: 48, file: 'favicon-48.png' },
    { size: 96, file: 'favicon-96.png' },
    { size: 180, file: 'apple-touch-icon.png' },
    { size: 512, file: 'logo-512.png' }
  ];

  for (const { size, file } of sizes) {
    renderHtmlToPng(buildIconHtml(size), size, size, path.join(publicDir, file));
  }

  const ico16Path = path.join(tmpDir, 'ico-16.png');
  const ico32Path = path.join(tmpDir, 'ico-32.png');
  renderHtmlToPng(buildIconHtml(16), 16, 16, ico16Path);
  renderHtmlToPng(buildIconHtml(32), 32, 32, ico32Path);

  const icoBuffer = createIcoFromPngs([
    { size: 16, buffer: fs.readFileSync(ico16Path) },
    { size: 32, buffer: fs.readFileSync(ico32Path) },
    { size: 48, buffer: fs.readFileSync(path.join(publicDir, 'favicon-48.png')) }
  ]);
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);

  renderHtmlToPng(buildOgHtml(), 1200, 630, path.join(publicDir, 'og-image.png'));
  console.log('Ativos gerados com sucesso em web/public.');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
