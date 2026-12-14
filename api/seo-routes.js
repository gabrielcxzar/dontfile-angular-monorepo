const INSTITUTIONAL_ROUTES = Object.freeze([
  '/',
  '/sobre',
  '/privacidade',
  '/guias',
  '/guias/transferir-arquivos-sem-cadastro',
  '/guias/transferir-arquivos-pc-para-celular',
  '/guias/enviar-pdf-por-link',
  '/guias/alternativa-ao-wetransfer'
]);

const INSTITUTIONAL_ROUTE_SET = new Set(INSTITUTIONAL_ROUTES);

const RESERVED_PREFIXES = Object.freeze(['api', 'sobre', 'privacidade', 'guias']);

const INTERNAL_SHELL_PATHS = new Set(['/room-shell.html', '/index.csr.html', '/404.html']);

const MISSING_ASSET_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.map',
  '.ico',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.svg',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
  '.xml',
  '.txt',
  '.webmanifest',
  '.json',
  '.php',
  '.env',
  '.asp',
  '.aspx',
  '.jsp'
]);

function buildDefaultRobotsTxt(canonicalDomain) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: https://${canonicalDomain}/sitemap.xml`,
    ''
  ].join('\n');
}

function buildDefaultSitemapXml(canonicalDomain) {
  const urls = INSTITUTIONAL_ROUTES.map((route) => {
    const loc = route === '/' ? `https://${canonicalDomain}/` : `https://${canonicalDomain}${route}`;
    const priority = route === '/' ? '1.0' : route === '/guias' ? '0.8' : '0.7';
    const changefreq = route === '/' ? 'weekly' : 'monthly';
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      '  </url>'
    ].join('\n');
  }).join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    ''
  ].join('\n');
}

function isReservedSubpathNotFound(pathname) {
  const lower = pathname.toLowerCase();
  if (INSTITUTIONAL_ROUTE_SET.has(lower)) {
    return false;
  }
  return (
    lower.startsWith('/sobre/') ||
    lower.startsWith('/privacidade/') ||
    lower.startsWith('/guias/') ||
    lower.startsWith('/.well-known/')
  );
}

function hasMissingStaticExtension(pathname) {
  const lastSegment = pathname.split('/').pop() || '';
  const dotIndex = lastSegment.lastIndexOf('.');
  if (dotIndex <= 0) {
    return false;
  }
  const ext = lastSegment.slice(dotIndex).toLowerCase();
  return MISSING_ASSET_EXTENSIONS.has(ext);
}

module.exports = {
  INSTITUTIONAL_ROUTES,
  INSTITUTIONAL_ROUTE_SET,
  RESERVED_PREFIXES,
  INTERNAL_SHELL_PATHS,
  MISSING_ASSET_EXTENSIONS,
  buildDefaultRobotsTxt,
  buildDefaultSitemapXml,
  isReservedSubpathNotFound,
  hasMissingStaticExtension
};
