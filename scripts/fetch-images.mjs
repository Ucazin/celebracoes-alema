// Baixa fotos reais de licença livre do Wikimedia Commons para o projeto.
// Uso: node scripts/fetch-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '..', 'assets', 'img');
const UA = 'InfograficoLeo/1.0 (contato@bmai.space) Node fetch';

fs.mkdirSync(OUT, { recursive: true });

// Para cada slug, termos de busca no Commons (na ordem de preferência).
const TARGETS = [
  { slug: 'oktoberfest', queries: ['Oktoberfest Bierzelt Maßkrug Wiesn', 'Oktoberfest beer tent interior crowd', 'Oktoberfest Maß Bier Wiesn'] },
  { slug: 'weihnachten', queries: ['Dresdner Striezelmarkt Tag', 'Weihnachtsmarkt Stände Tag Glühwein', 'Christmas market Germany daytime stalls'] },
  { slug: 'karneval', queries: ['Kölner Karneval Kostüme Straße', 'Karneval Düsseldorf Rosenmontag Kostüm', 'Fastnacht Narren Kostüm Umzug'] },
  { slug: 'ostern', queries: ['Osterbrunnen Fränkische Schweiz', 'Osterbrunnen decorated fountain Easter', 'Ostereierbaum Saalfeld'] },
  { slug: 'einheit', queries: ['Brandenburger Tor Berlin evening', 'Brandenburg Gate dusk Berlin', 'Brandenburger Tor flag Germany'] },
];

// Títulos contendo estes termos são rejeitados (obra, pinturas antigas, mapas, etc.)
const TITLE_BLOCK = /aufbau|construction|baustelle|gemälde|painting|lithograph|engraving|gravur|stich|map|karte|grundriss|logo|coat of arms|wappen|1[5-8]\d\d/i;

async function searchFiles(query) {
  const d = await api({
    action: 'query', format: 'json', generator: 'search',
    gsrsearch: query, gsrnamespace: '6', gsrlimit: '12',
    prop: 'imageinfo', iiprop: 'url|mime|extmetadata|size', iiurlwidth: '1600',
  });
  const pages = d?.query?.pages || {};
  return Object.values(pages)
    .filter((p) => p.imageinfo)
    .map((p) => {
      const ii = p.imageinfo[0];
      const meta = ii.extmetadata || {};
      return {
        title: p.title, thumburl: ii.thumburl || ii.url, mime: ii.mime,
        width: ii.width, height: ii.height,
        license: meta.LicenseShortName?.value || '?',
        artist: (meta.Artist?.value || '?').replace(/<[^>]+>/g, '').trim(),
        descurl: ii.descriptionurl || '',
      };
    })
    // só fotos jp/png reais, em paisagem, razoavelmente grandes
    .filter((x) => /image\/(jpeg|png)/.test(x.mime || '') && x.width >= 1100)
    .filter((x) => !TITLE_BLOCK.test(x.title))
    // paisagem primeiro, depois retrato
    .sort((a, b) => (b.width / b.height >= 1 ? 1 : 0) - (a.width / a.height >= 1 ? 1 : 0));
}

async function api(params) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('API HTTP ' + r.status);
  return r.json();
}

async function download(url, dest) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('IMG HTTP ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return buf.length;
}

const only = process.argv.slice(2);
const targets = only.length ? TARGETS.filter((t) => only.includes(t.slug)) : TARGETS;
const credits = [];
for (const t of targets) {
  let done = false;
  for (const q of t.queries) {
    let results = [];
    try { results = await searchFiles(q); }
    catch (e) { console.log(`  search fail "${q}": ${e.message}`); continue; }
    for (const info of results) {
      try {
        const ext = info.mime?.includes('png') ? 'png' : 'jpg';
        const dest = path.join(OUT, `${t.slug}.${ext}`);
        const size = await download(info.thumburl, dest);
        if (size < 40000) { fs.unlinkSync(dest); continue; } // descarta thumbs minúsculos
        console.log(`OK  ${t.slug} <- ${info.title} (${(size/1024).toFixed(0)} KB, ${info.width}px, ${info.license})`);
        credits.push({ slug: t.slug, file: path.basename(dest), ...info });
        done = true;
        break;
      } catch (e) { /* tenta o próximo resultado */ }
    }
    if (done) break;
  }
  if (!done) console.log(`!! NENHUMA imagem baixada para ${t.slug}`);
}

const creditsFile = path.join(OUT, 'CREDITS.json');
let merged = credits;
if (only.length && fs.existsSync(creditsFile)) {
  const prev = JSON.parse(fs.readFileSync(creditsFile, 'utf8'));
  const bySlug = new Map(prev.map((c) => [c.slug, c]));
  for (const c of credits) bySlug.set(c.slug, c);
  merged = [...bySlug.values()];
}
fs.writeFileSync(creditsFile, JSON.stringify(merged, null, 2));
console.log(`\nCréditos salvos em assets/img/CREDITS.json (${merged.length} imagens)`);
