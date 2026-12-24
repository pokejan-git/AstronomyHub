/* Builds js/astro-ai-site-index.js — the retrieval corpus used by the
   on-device AI (js/astro-llm.js). Run from the site root:

     node tools/build-ai-index.mjs

   It reads index.html, the topic pages in pages/*.html and the generated
   mission & telescope pages, extracts the readable article text, drops
   boilerplate that repeats across many pages, and writes compact chunks. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'js', 'astro-ai-site-index.js');

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026', middot: '\u00b7', bull: '\u2022',
  rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c',
  laquo: '\u00ab', raquo: '\u00bb', times: '\u00d7', minus: '\u2212',
  deg: '\u00b0', plusmn: '\u00b1', sup2: '\u00b2', sup3: '\u00b3',
  frac12: '\u00bd', frac14: '\u00bc', frac34: '\u00be',
  aring: '\u00e5', auml: '\u00e4', ouml: '\u00f6', uuml: '\u00fc',
  Aring: '\u00c5', Auml: '\u00c4', Ouml: '\u00d6', Uuml: '\u00dc',
  szlig: '\u00df', eacute: '\u00e9', egrave: '\u00e8', agrave: '\u00e0',
  ccedil: '\u00e7', ntilde: '\u00f1', oslash: '\u00f8', AElig: '\u00c6', aelig: '\u00e6',
};

function decodeEntities(text) {
  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try { return String.fromCodePoint(parseInt(hex, 16)); } catch { return ''; }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try { return String.fromCodePoint(parseInt(dec, 10)); } catch { return ''; }
    })
    .replace(/&([a-z][a-z0-9]+);/gi, (match, name) => {
      const value = ENTITIES[name];
      return value === undefined ? match : value;
    });
}

function textOf(html) {
  return decodeEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(text, max) {
  const value = String(text || '').trim();
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  if (end > max * 0.55) return cut.slice(0, end + 1);
  return cut.replace(/[\s,;:.-]+$/, '') + '\u2026';
}

function slugOrCategory(rel) {
  if (rel === 'index.html') return 'home';
  if (/^pages\/missions\//.test(rel)) return 'mission';
  if (/^pages\/telescopes\//.test(rel)) return 'telescope';
  if (/^pages\/what-if\//.test(rel)) return 'what-if';
  return 'topic';
}

function extractPage(rel, html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  let title = titleMatch ? textOf(titleMatch[1]) : path.basename(rel, '.html');
  title = title.replace(/\s*[\u00b7|]\s*AstronomyHub\s*$/i, '').trim();
  if (!title) title = path.basename(rel, '.html');

  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i);
  const metaDescription = descMatch ? textOf(descMatch[1]) : '';

  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  let main = mainMatch ? mainMatch[1] : '';

  main = main
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<canvas[\s\S]*?<\/canvas>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');

  const sections = [];
  const pushSection = (heading, text) => {
    const clean = textOf(text);
    if (!clean || clean.length < 2) return;
    sections.push({ heading: heading ? textOf(heading) : '', text: clean });
  };

  const leadMatch = main.match(/<p class=["'][^"']*\blead\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
  const lead = leadMatch ? textOf(leadMatch[1]) : '';

  main = main
    .replace(/<section[^>]*class=["'][^"']*page-hero[^"']*["'][^>]*>[\s\S]*?<\/section>/gi, (section) => {
      const h1 = section.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      const leadInner = section.match(/<p class=["'][^"']*\blead\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
      let kept = '';
      if (h1) kept += h1[0];
      if (leadInner) kept += leadInner[0];
      return kept;
    });

  main = main
    .replace(/<div[^>]*class=["'][^"']*stat-card[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<\/div>/gi, (_, card) => {
      const value = card.match(/class=["'][^"']*\bvalue\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
      const label = card.match(/class=["'][^"']*\blabel\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
      if (!value || !label) return ' ';
      return '\nSTAT ' + textOf(label[1]) + ' :: ' + textOf(value[1]) + '\n';
    })
    .replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_, row) => {
      const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => textOf(m[1]));
      if (cells.length < 2) return ' ';
      const label = cells[0];
      const value = cells.slice(1).join(' ');
      if (!label || !value) return ' ';
      return '\nSTAT ' + label.replace(/:\s*$/, '') + ' :: ' + value + '\n';
    });

  main = main.replace(/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>/gi, (_, tag, inner) => '\n## ' + textOf(inner) + '\n');
  main = main.replace(/<(p|li)[^>]*>([\s\S]*?)<\/\1>/gi, (_, tag, inner) => '\n' + textOf(inner) + '\n');
  main = main.replace(/<div[^>]*class=["'][^"']*note[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi, (_, inner) => '\n' + textOf(inner) + '\n');

  const statLines = [];
  const rawLines = main.replace(/<br\s*\/?>/gi, '\n').split('\n');
  let current = { heading: 'Overview', lines: [] };
  const flush = () => {
    if (current.lines.length) pushSection(current.heading, current.lines.join(' \n '));
  };

  for (const rawLine of rawLines) {
    const line = rawLine.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line) continue;
    const headingMatch = line.match(/^##\s*(.+)$/);
    if (headingMatch) {
      flush();
      current = { heading: headingMatch[1], lines: [] };
      continue;
    }
    const statMatch = line.match(/^STAT\s+(.+?)\s+::\s+(.+)$/);
    if (statMatch) {
      const label = statMatch[1].trim();
      const value = statMatch[2].trim();
      if (label && value && value !== '\u2014' && value !== '-' && !/^\u2014$/.test(value)) {
        statLines.push(label + ': ' + value);
      }
      continue;
    }
    if (/^[\s.,;:!?\-\u2014\u2013\u2026]*$/.test(line)) continue;
    if (line.length < 3) continue;
    current.lines.push(line);
  }
  flush();

  const seenSections = new Set();
  const uniqueSections = [];
  for (const section of sections) {
    const key = section.heading + '|' + section.text.slice(0, 120);
    if (seenSections.has(key)) continue;
    seenSections.add(key);
    uniqueSections.push(section);
  }

  return {
    rel,
    title,
    category: slugOrCategory(rel),
    summary: clip(metaDescription || lead || (uniqueSections[0] && uniqueSections[0].text) || title, 240),
    sections: uniqueSections,
    stats: [...new Set(statLines)],
  };
}

function collectFiles() {
  const files = [{ relative: 'index.html', absolute: path.join(ROOT, 'index.html') }];
  const top = fs.readdirSync(path.join(ROOT, 'pages'), { withFileTypes: true });
  for (const entry of top) {
    if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push({ relative: 'pages/' + entry.name, absolute: path.join(ROOT, 'pages', entry.name) });
    }
  }
  for (const folder of ['missions', 'telescopes', 'what-if']) {
    const dir = path.join(ROOT, 'pages', folder);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.html')) {
        files.push({ relative: 'pages/' + folder + '/' + entry.name, absolute: path.join(dir, entry.name) });
      }
    }
  }
  return files;
}

const BOILERPLATE_MIN_LENGTH = 110;
const BOILERPLATE_MIN_PAGES = 20;

function main() {
  const files = collectFiles();
  const pages = [];
  const paragraphPages = new Map();

  for (const file of files) {
    const html = fs.readFileSync(file.absolute, 'utf8');
    const page = extractPage(file.relative, html);
    if (!page.sections.length && !page.stats.length) continue;
    pages.push(page);
    for (const section of page.sections) {
      if (section.text.length < BOILERPLATE_MIN_LENGTH) continue;
      const key = section.text.replace(/\d+(?:[.,]\d+)*/g, '#');
      if (!paragraphPages.has(key)) paragraphPages.set(key, new Set());
      paragraphPages.get(key).add(file.relative);
    }
  }

  const boilerplate = new Set();
  for (const [key, rels] of paragraphPages) {
    if (rels.size >= BOILERPLATE_MIN_PAGES) boilerplate.add(key);
  }

  const docs = [];
  for (const page of pages) {
    const chunks = [];
    for (const section of page.sections) {
      if (section.text.length < BOILERPLATE_MIN_LENGTH) {
        if (section.text.length < 12) continue;
      } else {
        const key = section.text.replace(/\d+(?:[.,]\d+)*/g, '#');
        if (boilerplate.has(key)) continue;
      }
      const prefix = page.title + (section.heading && !/^overview$/i.test(section.heading) ? ' \u2014 ' + section.heading : '') + ': ';
      const body = section.text.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();
      if (!body) continue;
      if (body.length <= 600) {
        chunks.push(prefix + body);
        continue;
      }
      const sentences = body.match(/(?:[^.!?]|\.(?=\d|[A-Za-z]\.))+(?:[.!?]+(?:\s+|$)|$)/g) || [body];
      let buffer = '';
      for (const sentence of sentences) {
        if (!sentence || !sentence.trim()) continue;
        if (buffer && (buffer + sentence).length > 600) {
          chunks.push(prefix + buffer.trim());
          buffer = '';
        }
        buffer += sentence;
      }
      if (buffer.trim()) chunks.push(prefix + buffer.trim());
    }

    if (page.stats.length) {
      const statText = page.stats.slice(0, 14).join('; ');
      chunks.push(page.title + ' \u2014 key facts: ' + statText);
    }

    if (!chunks.length) chunks.push(page.title + ': ' + page.summary);

    docs.push({
      u: page.rel,
      t: page.title,
      c: page.category,
      s: page.summary,
      p: chunks.slice(0, 12),
    });
  }

  const payload = {
    built: new Date().toISOString().slice(0, 10),
    generator: 'tools/build-ai-index.mjs',
    pages: docs,
  };

  const json = JSON.stringify(payload)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  const output =
    '/* Auto-generated by tools/build-ai-index.mjs. Do not edit by hand.\n' +
    '   AstronomyHub retrieval corpus for the on-device AI. */\n' +
    'window.ASTRO_SITE_INDEX = ' + json + ';\n';

  fs.writeFileSync(OUT, output, 'utf8');

  const bytes = Buffer.byteLength(output, 'utf8');
  const chunks = docs.reduce((sum, doc) => sum + doc.p.length, 0);
  const byCategory = {};
  docs.forEach((doc) => {
    byCategory[doc.c] = byCategory[doc.c] || { pages: 0, chunks: 0 };
    byCategory[doc.c].pages++;
    byCategory[doc.c].chunks += doc.p.length;
  });

  console.log('Wrote ' + path.relative(ROOT, OUT));
  console.log('Pages: ' + docs.length + ' | chunks: ' + chunks + ' | size: ' + (bytes / 1024).toFixed(1) + ' KB');
  console.log('Categories:', JSON.stringify(byCategory));
  console.log('Dropped boilerplate paragraphs:', boilerplate.size);
  const sample = docs.find((doc) => doc.u === 'pages/black-holes.html') || docs[0];
  console.log('Sample:', sample.u, '\u2014', sample.p[0].slice(0, 180) + '\u2026');
}

main();
