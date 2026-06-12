// Otimiza as fotos para web: reduz dimensão (máx. 1280px de largura) e recomprime,
// gerando JPEG otimizado (fallback / impressão) + WebP (site). Usa o Chrome do sistema.
// Uso:  node scripts/optimize-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const IMG = path.resolve('assets/img');
const MAXW = 1280;          // largura máxima (cobre mobile@2x e impressão A4 do tamanho físico usado)
const Q_JPG = 0.82;
const Q_WEBP = 0.78;
const photos = ['oktoberfest', 'weihnachten', 'karneval', 'ostern', 'einheit'];

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu'],
});
const page = await browser.newPage();

let beforeTotal = 0, afterTotal = 0;
for (const name of photos) {
  const src = path.join(IMG, name + '.jpg');
  const before = fs.statSync(src).size;
  beforeTotal += before;

  // data URL evita "tainted canvas" (file:// gera origem opaca e quebra toDataURL)
  const dataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(src).toString('base64');

  const out = await page.evaluate(async (dataUrl, MAXW, Q_JPG, Q_WEBP) => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });
    const scale = Math.min(1, MAXW / img.naturalWidth);
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return {
      w, h,
      jpg: c.toDataURL('image/jpeg', Q_JPG).split(',')[1],
      webp: c.toDataURL('image/webp', Q_WEBP).split(',')[1],
    };
  }, dataUrl, MAXW, Q_JPG, Q_WEBP);

  fs.writeFileSync(src, Buffer.from(out.jpg, 'base64'));
  fs.writeFileSync(path.join(IMG, name + '.webp'), Buffer.from(out.webp, 'base64'));

  const aJpg = fs.statSync(src).size;
  const aWebp = fs.statSync(path.join(IMG, name + '.webp')).size;
  afterTotal += aWebp; // o site serve WebP
  const kb = (n) => (n / 1024).toFixed(0) + 'KB';
  console.log(`${name.padEnd(12)} ${out.w}x${out.h}  jpg ${kb(before)}→${kb(aJpg)}  webp ${kb(aWebp)}`);
}
await browser.close();
console.log(`\nTotal fotos: ${(beforeTotal / 1024).toFixed(0)}KB (jpg orig) → ${(afterTotal / 1024).toFixed(0)}KB (webp servido no site)`);
