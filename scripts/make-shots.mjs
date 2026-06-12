// QA visual do site nos 3 viewports (mobile/tablet/desktop) usando o Chrome do sistema.
// Emula prefers-reduced-motion para revelar todo o conteúdo num screenshot estático.
// Uso: node scripts/make-shots.mjs   (servidor em http://localhost:8123 precisa estar no ar)
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = process.env.BASE_URL || 'http://localhost:8123';
const OUT = path.resolve('pdf', 'shots');
fs.mkdirSync(OUT, { recursive: true });

const views = [
  { name: 'desktop', w: 1366, h: 900 },
  { name: 'tablet', w: 820, h: 1100 },
  { name: 'mobile', w: 390, h: 844 },
];
// elementos para capturar isoladamente
const shots = [
  { sel: '#topo', tag: 'hero' },
  { sel: '#oktoberfest', tag: 'sec1' },
  { sel: '#karneval', tag: 'sec3' },
  { sel: '#creditos', tag: 'foot' },
];

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-gpu'],
});

for (const v of views) {
  const page = await browser.newPage();
  await page.setViewport({ width: v.w, height: v.h, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(BASE + '/index.html', { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await new Promise((r) => setTimeout(r, 500));
  for (const s of shots) {
    const el = await page.$(s.sel);
    if (!el) { console.log('  sem elemento', s.sel); continue; }
    await el.screenshot({ path: path.join(OUT, `${v.name}-${s.tag}.png`) });
  }
  console.log('shots:', v.name);
  await page.close();
}
await browser.close();
console.log('Screenshots em ./pdf/shots');
