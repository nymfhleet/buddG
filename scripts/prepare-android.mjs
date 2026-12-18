import fs from 'fs';
import path from 'path';

const indexPath = path.resolve('www/index.html');
if (!fs.existsSync(indexPath)) {
  console.error('[ERROR] Missing www/index.html. Copy your exported pesopulse.html to www/index.html first.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf-8');
if (html.includes('Replace this placeholder file at <code>www/index.html</code>')) {
  console.error('[WAIT] www/index.html is still the placeholder! Replace it with your exported pesopulse.html.');
  process.exit(1);
}

// Ensure mobile-native full-bleed viewport + manifest + Android back-button polish
const mobileHeadSnippet = `<!-- pesopulse-mobile-injected -->
<meta name="theme-color" content="#090909" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<link rel="manifest" href="./manifest.json" />
<style>
  html, body { overscroll-behavior-y: none; -webkit-tap-highlight-color: transparent; }
  @media (max-width: 520px) {
    body { padding: 0 !important; background: var(--bg-primary, #090909) !important; }
    .phone-frame, .app-shell, #app { max-width: 100% !important; width: 100% !important; border-radius: 0 !important; border: none !important; min-height: 100dvh !important; }
  }
</style>`;

if (!html.includes('pesopulse-mobile-injected')) {
  html = html.replace('</head>', `${mobileHeadSnippet}\n</head>`);
}

const mobileScriptSnippet = `<!-- pesopulse-mobile-runtime -->
<script>
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  // Handle Android hardware back button gracefully (close open modals before exiting)
  document.addEventListener('DOMContentLoaded', () => {
    const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (capApp && capApp.addListener) {
      capApp.addListener('backButton', ({ canGoBack }) => {
        const openModal = document.querySelector('.modal-overlay.open, .sheet-overlay.open, .modal.show, [data-modal-open="true"]');
        if (openModal) {
          const closeBtn = openModal.querySelector('[data-close], .close-btn, .sheet-close');
          if (closeBtn) { closeBtn.click(); return; }
          openModal.click();
          return;
        }
        if (canGoBack) window.history.back();
        else capApp.exitApp();
      });
    }
  });
</script>`;

if (!html.includes('pesopulse-mobile-runtime')) {
  html = html.replace('</body>', `${mobileScriptSnippet}\n</body>`);
}

fs.writeFileSync(indexPath, html, 'utf-8');
console.log('[OK] www/index.html validated and prepared for Android.');
