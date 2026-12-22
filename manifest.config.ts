import { defineManifest } from '@crxjs/vite-plugin';
import packageJson from './package.json';

export default defineManifest({
  manifest_version: 3,
  name: 'Simple VaultPDF',
  short_name: 'VaultPDF',
  version: packageJson.version,
  description: 'Secure, local-first PDF editor. Edit, merge, split, OCR text extraction, and manage PDFs offline. No cloud, no subscriptions.',
  author: 'Simple VaultPDF Team',
  homepage_url: 'https://github.com/opzozi/simple-vaultpdf',
  // Note: support_url is not a valid manifest key - set it in Chrome Web Store Developer Dashboard instead
  permissions: ['storage', 'unlimitedStorage'],
  action: {
    default_popup: 'src/popup/index.html',
    default_icon: {
      16: 'public/icon-16.png',
      48: 'public/icon-48.png',
      128: 'public/icon-128.png',
    },
  },
  content_security_policy: {
    // Note: blob: is NOT allowed in worker-src for Manifest V3 CSP
    // Tesseract.js is configured with workerBlobURL: false, so blob URLs are not needed
    extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'; worker-src 'self' 'wasm-unsafe-eval';",
  },
  icons: {
    16: 'public/icon-16.png',
    48: 'public/icon-48.png',
    128: 'public/icon-128.png',
  },
});

