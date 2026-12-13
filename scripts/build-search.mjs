import { glob, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { createIndex, close } from 'pagefind';

// Index only the published static article and book markup.
const root = process.argv[2] ?? 'dist';
const indexes = new Map();
function checked(result) {
  if (result.errors.length) throw new Error(result.errors.join('\n'));
  return result;
}
async function add(element, url, title, selectors) {
  const lang = element.lang.split('-')[0];
  if (!indexes.has(lang)) indexes.set(lang, checked(await createIndex()).index);
  const parts = [...element.querySelectorAll(selectors)].map((node) => node.outerHTML);
  const doc = new JSDOM('<!doctype html><html><body></body></html>').window.document;
  doc.documentElement.lang = lang;
  const heading = doc.createElement('h1');
  heading.textContent = title;
  heading.setAttribute('data-pagefind-meta', 'title');
  doc.body.append(heading);
  doc.body.insertAdjacentHTML('beforeend', parts.join('\n'));
  doc.body.append(doc.createTextNode(element.dataset.keywords || ''));
  checked(await indexes.get(lang).addHTMLFile({ url, content: doc.documentElement.outerHTML }));
}
try {
  for await (const path of glob('blog/*/index.html', { cwd: root })) {
    const doc = new JSDOM(await readFile(join(root, path), 'utf8')).window.document;
    const article = doc.querySelector('main article');
    await add(
      article,
      '/' + path.replace(/index\.html$/, ''),
      article.querySelector('h1').textContent,
      '.head .meta,.lede,.prose',
    );
  }
  const books = new JSDOM(await readFile(join(root, 'books/index.html'), 'utf8')).window.document;
  for (const row of books.querySelectorAll('details.book')) {
    await add(
      row,
      '/books/#' + encodeURIComponent(row.id),
      row.querySelector('.title').textContent,
      '.author,.body > p:first-child,.review',
    );
  }
  const out = join(root, 'pagefind');
  await mkdir(out, { recursive: true });
  for (const [lang, index] of indexes)
    checked(await index.writeFiles({ outputPath: join(out, lang) }));
  await writeFile(join(out, 'languages.json'), JSON.stringify([...indexes.keys()]));
} finally {
  await close();
}
