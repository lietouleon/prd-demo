import fs from 'node:fs';
import path from 'node:path';

const DOCS_DIR = path.resolve('docs');
const OUTPUT_FILE = path.join(DOCS_DIR, 'catalog.json');
const IGNORED_DIRS = new Set(['assets', 'node_modules']);

function decodeHtmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractTitle(html, fallback) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return fallback;
  const cleaned = decodeHtmlEntities(match[1]).replace(/\s+/g, ' ').trim();
  return cleaned || fallback;
}

function hasHiddenPrefix(segments, title) {
  return (
    segments.some((seg) => seg.startsWith('-')) ||
    title.trim().startsWith('-')
  );
}

function scanDir(dir, relSegments = [], results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;

    const fullPath = path.join(dir, entry.name);
    const nextSegments = [...relSegments, entry.name];
    const indexPath = path.join(fullPath, 'index.html');

    if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
      const html = fs.readFileSync(indexPath, 'utf8');
      if (html.includes('axhub-nav-index') || html.includes('axhub-nav-404')) {
        continue;
      }

      const title = extractTitle(html, entry.name);
      if (hasHiddenPrefix(nextSegments, title)) {
        continue;
      }

      const itemPath = nextSegments.join('/');
      const group = relSegments.join(' / ');
      results.push({
        id: entry.name,
        path: itemPath,
        title,
        group,
      });
      continue;
    }

    scanDir(fullPath, nextSegments, results);
  }

  return results;
}

const items = scanDir(DOCS_DIR).sort((a, b) => {
  if (a.group !== b.group) {
    if (!a.group) return -1;
    if (!b.group) return 1;
    return a.group.localeCompare(b.group, 'zh-CN');
  }
  const titleCmp = a.title.localeCompare(b.title, 'zh-CN');
  if (titleCmp !== 0) return titleCmp;
  return a.path.localeCompare(b.path, 'en');
});

const catalog = {
  items,
};

fs.writeFileSync(OUTPUT_FILE, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
console.log(`Generated ${OUTPUT_FILE} with ${items.length} prototype(s).`);
