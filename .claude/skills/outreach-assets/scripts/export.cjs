#!/usr/bin/env node
'use strict';
/*
 * export.cjs — exports every .html / .svg in <out> to PNG and PDF.
 *   <out>/png/<name>.png   social graphics at their exact pixel size (1x),
 *                          Letter pages at 2x device scale
 *   <out>/pdf/<name>.pdf   Letter pages as Letter, print backgrounds on;
 *                          social graphics as one page of their own size
 *   <out>/export-manifest.json   what was written, fonts, overflow findings
 *
 * Waits for web fonts (document.fonts.ready) with a timeout fallback, and
 * records whether Fraunces and Inter really loaded.
 *
 * Usage:
 *   node .claude/skills/outreach-assets/scripts/export.cjs [--out <dir>] [--only <text>] [--font-timeout <ms>]
 *     --only <text>   export only the assets whose file name contains the text
 *                     (e.g. --only social); other exports and manifest entries stay
 * Browser: CHROME_PATH, else installed Chrome, else installed Edge.
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const L = require('./lib.cjs');

const args = L.parseArgs(process.argv.slice(2));
const outDir = path.resolve(args.out || path.join(L.REPO, 'outreach'));
const FONT_TIMEOUT = Number(args['font-timeout']) > 0 ? Number(args['font-timeout']) : 8000;
const LETTER = { width: 816, height: 1056 };

function describe(file) {
  const src = fs.readFileSync(path.join(outDir, file), 'utf8');
  if (/\.svg$/i.test(file)) {
    const w = src.match(/<svg[^>]*\bwidth=["']?(\d+)/i), h = src.match(/<svg[^>]*\bheight=["']?(\d+)/i);
    const vb = src.match(/viewBox=["']\s*[\d.-]+[ ,]+[\d.-]+[ ,]+([\d.]+)[ ,]+([\d.]+)/i);
    const width = w ? +w[1] : vb ? Math.round(+vb[1]) : 1080;
    const height = h ? +h[1] : vb ? Math.round(+vb[2]) : 1080;
    return { kind: 'social', width, height };
  }
  const meta = name => { const m = src.match(new RegExp(`<meta\\s+name=["']outreach:${name}["']\\s+content=["']([^"']+)["']`, 'i')); return m ? m[1] : null; };
  const kind = meta('kind') || 'page';
  if (kind === 'social') {
    const m = (meta('size') || '1080x1080').match(/^(\d+)x(\d+)$/);
    return { kind, width: m ? +m[1] : 1080, height: m ? +m[2] : 1080 };
  }
  return { kind: 'page', ...LETTER, onePage: meta('onepage') === 'true' };
}

async function main() {
  const all = L.listAssets(outDir);
  if (!all.length) throw new Error(`No .html or .svg files in ${outDir}. Run build.cjs first.`);
  // --only <text>: export just the assets whose file name contains the text
  // (for example "social"). The other files keep their exports and their
  // manifest entries.
  const only = typeof args.only === 'string' ? args.only : null;
  const files = only ? all.filter(f => f.includes(only)) : all;
  if (!files.length) throw new Error(`--only ${only}: no asset file name in ${outDir} contains that text.`);
  const manifestFile = path.join(outDir, 'export-manifest.json');
  let kept = [];
  if (only && fs.existsSync(manifestFile)) {
    try { kept = JSON.parse(fs.readFileSync(manifestFile, 'utf8')).files.filter(m => all.includes(m.file) && !files.includes(m.file)); } catch (e) { kept = []; }
  }
  const puppeteer = require('puppeteer-core');
  const pngDir = path.join(outDir, 'png'), pdfDir = path.join(outDir, 'pdf');
  fs.mkdirSync(pngDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true });

  const browser = await puppeteer.launch({ executablePath: L.chromePath(), headless: true, args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
  const manifest = { exported: new Date().toISOString().slice(0, 10), files: [] };
  try {
    for (const file of files) {
      const d = describe(file);
      const base = file.replace(/\.(html|svg)$/i, '');
      const page = await browser.newPage();
      await page.setViewport({ width: d.width, height: d.height, deviceScaleFactor: d.kind === 'page' ? 2 : 1 });
      try {
        await page.goto(pathToFileURL(path.join(outDir, file)).href, { waitUntil: 'networkidle2', timeout: 30000 });
      } catch (e) { /* slow font host: carry on with what loaded */ }

      // fonts: wait for document.fonts.ready, give up after FONT_TIMEOUT
      const fonts = await page.evaluate(async timeout => {
        const wanted = ['600 20px Fraunces', '400 12px Inter', '700 12px Inter'];
        try { await Promise.all(wanted.map(f => document.fonts.load(f))); } catch (e) {}
        const ready = await Promise.race([
          document.fonts.ready.then(() => true),
          new Promise(r => setTimeout(() => r(false), timeout))
        ]);
        const loaded = fam => [...document.fonts].some(f => f.family.replace(/["']/g, '') === fam && f.status === 'loaded');
        return { ready, fraunces: loaded('Fraunces'), inter: loaded('Inter') };
      }, FONT_TIMEOUT);

      // images decoded?
      const brokenImages = await page.evaluate(async () => {
        const imgs = [...document.images];
        await Promise.all(imgs.map(i => (i.complete ? null : new Promise(r => { i.onload = i.onerror = r; }))));
        return imgs.filter(i => !i.naturalWidth).map(i => i.getAttribute('src'));
      });

      // anything sticking out of its page / canvas box, or text cut by its own box?
      const overflow = await page.evaluate(() => {
        const out = [];
        const say = el => (el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '')) + ' "' + (el.textContent || '').trim().slice(0, 40) + '"';
        const roots = [...document.querySelectorAll('.page, .canvas')];
        if (!roots.length && document.documentElement) roots.push(document.documentElement);
        for (const root of roots) {
          const r = root.getBoundingClientRect();
          for (const el of root.querySelectorAll('*')) {
            if (el.closest('[aria-hidden="true"]')) continue;
            const b = el.getBoundingClientRect();
            if (!b.width && !b.height) continue;
            if (b.right > r.right + 0.5 || b.bottom > r.bottom + 0.5 || b.left < r.left - 0.5 || b.top < r.top - 0.5) out.push('outside its page: ' + say(el));
            else if (el.children.length === 0 && (el.scrollWidth > el.clientWidth + 1) && getComputedStyle(el).overflow !== 'visible') out.push('text cut off: ' + say(el));
          }
        }
        return out.slice(0, 20);
      });

      const pngFile = path.join(pngDir, `${base}.png`);
      const pdfFile = path.join(pdfDir, `${base}.pdf`);
      if (d.kind === 'social') {
        await page.screenshot({ path: pngFile, type: 'png', clip: { x: 0, y: 0, width: d.width, height: d.height } });
        await page.pdf({ path: pdfFile, printBackground: true, width: `${d.width}px`, height: `${d.height}px`, margin: { top: 0, right: 0, bottom: 0, left: 0 }, pageRanges: '1' });
      } else {
        await page.screenshot({ path: pngFile, type: 'png', fullPage: true });
        await page.pdf({ path: pdfFile, printBackground: true, format: 'Letter', preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
      }
      await page.close();
      manifest.files.push({
        file, kind: d.kind, cssSize: `${d.width}x${d.height}`, onePage: !!d.onePage,
        png: `png/${base}.png`, pdf: `pdf/${base}.pdf`,
        fontsReady: fonts.ready, fraunces: fonts.fraunces, inter: fonts.inter,
        brokenImages, overflow
      });
      const notes = [];
      if (!fonts.fraunces || !fonts.inter) notes.push('FONTS NOT LOADED (fallback fonts used)');
      if (brokenImages.length) notes.push(`broken images: ${brokenImages.join(', ')}`);
      if (overflow.length) notes.push(`${overflow.length} overflow finding(s)`);
      console.log(`export: ${file} -> png/${base}.png, pdf/${base}.pdf${notes.length ? '  [' + notes.join('; ') + ']' : ''}`);
    }
  } finally {
    await browser.close();
  }
  const exportedNow = manifest.files.length;
  manifest.files = manifest.files.concat(kept).sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`export: ${exportedNow} file(s) exported${kept.length ? `, ${kept.length} earlier export(s) kept` : ''}; manifest at ${manifestFile}`);
}

main().catch(e => { console.error(`export: ${e.message}`); process.exit(1); });
