// Gera os PDFs A4 do infográfico (vertical + horizontal) usando o Chrome do sistema.
// Pré-requisito: o servidor local em http://localhost:8123 (npm run serve) precisa estar no ar.
// Uso: node scripts/make-pdf.mjs
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH ||
  'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = process.env.BASE_URL || 'http://localhost:8123';
const OUT = path.resolve('pdf');
fs.mkdirSync(OUT, { recursive: true });

const jobs = [
  { url: BASE + '/infografico/vertical.html', file: 'infografico-vertical-A4.pdf', landscape: false },
  { url: BASE + '/infografico/horizontal.html', file: 'infografico-horizontal-A4.pdf', landscape: true },
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
});

for (const j of jobs) {
  const page = await browser.newPage();
  await page.goto(j.url, { waitUntil: 'networkidle0', timeout: 60000 });
  // garante que as webfonts carregaram
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await new Promise((r) => setTimeout(r, 400));
  await page.pdf({
    path: path.join(OUT, j.file),
    format: 'A4',
    landscape: j.landscape,
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
    preferCSSPageSize: true,
  });
  console.log('PDF:', j.file);
  await page.close();
}

await browser.close();
console.log('Concluído em ./pdf');
