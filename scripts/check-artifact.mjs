// Verify the actual Pages artifact, including Pagefind's compressed records.
import assert from 'node:assert/strict';
import { readFile, glob } from 'node:fs/promises';
import { basename, relative, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { JSDOM } from 'jsdom';
import { extractFrontmatter } from 'astro/markdown';
import { parse } from 'yaml';
import { site } from './article-markup.mjs';
import { selectPublished, groupBooks } from '../src/lib/catalog.ts';

async function entries(pattern) {
  const items = [];
  for await (const file of glob(pattern)) {
    const source = await readFile(file, 'utf8');
    items.push({
      id: relative(file.split('/')[0], file).slice(0, -3),
      data: parse(extractFrontmatter(source)),
    });
  }
  return items;
}
const posts = await entries('posts/**/*.md');
const expectedPosts = selectPublished(posts);
const books = await entries('books/*.md');
for (const book of books) book.data.finished = String(book.data.finished);
const expectedBooks = [...groupBooks(books).values()].flat();
const articleRoutes = expectedPosts.map((post) => '/blog/' + basename(post.id) + '/');
const routes = ['/', '/blog/', '/books/', ...articleRoutes];
const docs = new Map();
const files = new Set();
const searchUrls = [];
const draftMarkers = posts
  .filter((p) => p.data.status === 'draft')
  .map((p) => '/blog/' + basename(p.id) + '/');
for await (const file of glob('dist/**/*', { withFileTypes: true })) {
  if (!file.isFile()) continue;
  const path = relative(resolve('dist'), resolve(file.parentPath, file.name));
  files.add('/' + path);
  const bytes = await readFile(resolve('dist', path));
  const content = (bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes).toString();
  if (path.endsWith('.pf_fragment')) {
    const record = JSON.parse(content.replace(/^pagefind_dcd/, ''));
    searchUrls.push(record.url);
  }
  for (const marker of draftMarkers)
    assert.ok(
      !content.includes(marker) && !('/' + path).includes(marker),
      'Draft in ' + path + ': ' + marker,
    );
  if (path.endsWith('.html')) {
    const url = '/' + path.replace(/index\.html$/, '');
    docs.set(url, new JSDOM(content, { url: site + url }).window.document);
  }
}
assert.deepEqual([...docs.keys()].sort(), [...routes, '/404.html'].sort());
assert.deepEqual(
  searchUrls.sort(),
  [...articleRoutes, ...books.map((b) => '/books/#' + encodeURIComponent(b.id))].sort(),
);
assert.ok(!files.has('/posts.json') && !files.has('/books.json'));
for (const [path, doc] of docs) {
  assert.ok(doc.title && doc.querySelector('meta[name="description"]')?.content, path);
  if (path === '/404.html')
    assert.equal(doc.querySelector('meta[name=robots]')?.content, 'noindex');
  else assert.equal(doc.querySelector('link[rel=canonical]')?.href, site + path);
  for (const el of doc.querySelectorAll('a[href],link[href],img[src],script[src]')) {
    const url = new URL(el.getAttribute('href') ?? el.getAttribute('src'), site + path);
    if (url.origin !== site) continue;
    const target = docs.get(url.pathname) ?? docs.get(url.pathname + '/');
    assert.ok(target || files.has(decodeURIComponent(url.pathname)), path + ' → ' + url);
    if (target && url.hash)
      assert.ok(target.getElementById(decodeURIComponent(url.hash.slice(1))), path + ' → ' + url);
  }
}
const titles = (path, selector) =>
  [...docs.get(path).querySelectorAll(selector)].map((el) => el.textContent.trim());
assert.deepEqual(
  titles('/blog/', '.card h3'),
  expectedPosts.map((p) => p.data.title),
);
assert.deepEqual(
  titles('/', '.card h3'),
  expectedPosts.slice(0, 3).map((p) => p.data.title),
);
assert.deepEqual(
  titles('/books/', 'details h3.title'),
  expectedBooks.map((b) => b.data.title),
);
async function locations(path) {
  const xml = await readFile(resolve('dist', '.' + path), 'utf8');
  return [
    ...new JSDOM(xml, { contentType: 'text/xml' }).window.document.querySelectorAll('loc'),
  ].map((el) => el.textContent);
}
const sitemap = [];
for (const map of await locations('/sitemap-index.xml')) {
  assert.equal(new URL(map).origin, site);
  sitemap.push(...(await locations(new URL(map).pathname)));
}
assert.deepEqual(sitemap.sort(), routes.map((path) => site + path).sort());
console.log(
  `Checked ${routes.length} public routes, 404, all internal links, sitemap and ${searchUrls.length} search records.`,
);
