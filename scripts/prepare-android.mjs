import fs from 'fs';
import path from 'path';

const indexPath = path.resolve('www/index.html');
if (!fs.existsSync(indexPath)) {
  console.error('[ERROR] Missing www/index.html.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf-8');
if (html.includes('Replace this placeholder file at <code>www/index.html</code>')) {
  console.error('[WAIT] www/index.html is still the placeholder!');
  process.exit(1);
}

if (!html.includes('pesopulse-mobile-injected')) {
  const mobileHeadSnippet = `<!-- pesopulse-mobile-injected -->
<meta name="theme-color" content="#090909" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<link rel="manifest" href="./manifest.json" />`;
  html = html.replace('</head>', `${mobileHeadSnippet}\n</head>`);
  fs.writeFileSync(indexPath, html, 'utf-8');
}

console.log('[OK] www/index.html validated and ready for Budd Android build.');
