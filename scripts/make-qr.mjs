// Gera o QR code (SVG + PNG) apontando para a URL do GitHub Pages.
// Uso:  node scripts/make-qr.mjs [url]
// Ex.:  node scripts/make-qr.mjs https://ucazin.github.io/celebracoes-alema/
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const url = process.argv[2] || 'https://ucazin.github.io/celebracoes-alema/';
const OUT = path.resolve('assets/img');
fs.mkdirSync(OUT, { recursive: true });

const opts = {
  errorCorrectionLevel: 'M',
  margin: 1,
  color: { dark: '#111111', light: '#FFFFFF' },
};

const svg = await QRCode.toString(url, { ...opts, type: 'svg', width: 600 });
fs.writeFileSync(path.join(OUT, 'qr.svg'), svg);
await QRCode.toFile(path.join(OUT, 'qr.png'), url, { ...opts, width: 1200 });

fs.writeFileSync(path.join(OUT, 'qr-url.txt'), url + '\n');
console.log('QR gerado para:', url);
console.log(' -> assets/img/qr.svg');
console.log(' -> assets/img/qr.png');
