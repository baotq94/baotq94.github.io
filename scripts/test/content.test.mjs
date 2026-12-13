import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { extractFrontmatter } from 'astro/markdown';
import { parse } from 'yaml';
import { JSDOM } from 'jsdom';
import { bookSchema, postSchema } from '../../src/lib/schemas.ts';
import { selectPublished, groupBooks, slug } from '../../src/lib/catalog.ts';
import config from '../../astro.config.mjs';

async function fixtures(dir, schema) {
  const base = new URL('./fixtures/' + dir + '/', import.meta.url);
  const files = await readdir(base);
  return Promise.all(
    files.map(async (file) => {
      const source = await readFile(new URL(file, base), 'utf8');
      return { id: file.slice(0, -3), data: schema.parse(parse(extractFrontmatter(source))) };
    }),
  );
}

test('nested post filenames, publication filter, date order and defaults', async () => {
  const entries = await fixtures('valid', postSchema);
  const nested = { ...entries[0], id: 'Backend/Java/how-it-works' };
  assert.equal(slug(nested), 'how-it-works');
  assert.deepEqual(
    selectPublished([...entries, { ...nested, data: { ...nested.data, status: 'draft' } }]).map(
      slug,
    ),
    ['newer', 'older'],
  );
  assert.equal(entries.find((p) => p.id === 'newer').data.lang, 'en');
  assert.throws(
    () =>
      selectPublished([
        nested,
        { ...nested, id: 'Cloud/how-it-works', data: { ...nested.data, status: 'draft' } },
      ]),
    /Duplicate blog slug/,
  );
});

test('book years, ties, numeric years and optional fields', async () => {
  const groups = groupBooks(await fixtures('books/valid', bookSchema));
  assert.deepEqual([...groups.keys()], ['2026', '2025']);
  assert.deepEqual(
    groups.get('2025').map((e) => e.id),
    ['year-only-b', 'year-only-a', 'clean-architecture'],
  );
  assert.equal(groups.get('2025')[0].data.finished, '2025');
  assert.equal(groups.get('2026')[0].data.rating, undefined);
});

for (const [schema, dir] of [
  [postSchema, 'invalid'],
  [bookSchema, 'books/invalid'],
]) {
  for (const file of ['malformed', 'missing-fields']) {
    test(dir + '/' + file + ' fails schema validation', async () => {
      const source = await readFile(
        new URL('./fixtures/' + dir + '/' + file + '.md', import.meta.url),
        'utf8',
      );
      assert.equal(schema.safeParse(parse(extractFrontmatter(source))).success, false);
    });
  }
}

const post = { title: 'Post', category: 'Notes', date: '2024-02-29', status: 'draft' };
for (const [key, values] of Object.entries({
  date: [
    '2026-02-30',
    '2026-9-5',
    '2026-13-01',
    'Sep 5, 2026',
    '2026-09-05T10:00:00Z',
    20260905,
    null,
  ],
  title: [1984, ' '],
  status: [undefined, 'published', 'Draft', null],
  tags: [2, ['']],
  lang: ['Vietnamese'],
})) {
  for (const value of values)
    test('rejects ' + key + ' = ' + JSON.stringify(value), () => {
      assert.equal(postSchema.safeParse({ ...post, [key]: value }).success, false);
    });
}
for (const [key, values] of Object.entries({
  finished: ['26', '2026-02', '2026-02-30', 202, 2026.5, undefined],
  rating: [0, 2.5, '4', 6],
  order: [0],
  link: ['http://example.org/'],
})) {
  for (const value of values)
    test('rejects book ' + key + ' = ' + JSON.stringify(value), () => {
      assert.equal(
        bookSchema.safeParse({ title: 'Book', summary: 'Summary', finished: 2026, [key]: value })
          .success,
        false,
      );
    });
}
test('published Markdown is sanitized and preserves diagram sources, table access and link behavior', async () => {
  const md = config.markdown;
  const renderer = await md.processor.createRenderer(md);
  const { code } = await renderer.render(
    [
      '| Header | Right |',
      '| --- | ---: |',
      '| **label** | 1 |',
      '',
      '[Outside](//example.org) [Local](/blog/) [Section](#heading) [Mail](mailto:a@example.org)',
      '',
      '<script>example()</script><p onclick="example()">safe</p>',
      '',
      '```mermaid',
      'graph TD; A-->B',
      '```',
    ].join('\n'),
    { fileURL: new URL('file:///posts/Backend/test.md') },
  );
  const { document } = new JSDOM(code).window;
  assert.equal(document.querySelector('script,[onclick]'), null);
  assert.equal(
    document.querySelector('.table-scroll[role="region"][aria-label] > table td strong')
      .textContent,
    'label',
  );
  assert.equal(document.querySelector('.table-scroll').tabIndex, 0);
  assert.equal(
    document.querySelector('pre > code.language-mermaid').textContent.trim(),
    'graph TD; A-->B',
  );
  const [outside, ...local] = document.querySelectorAll('a');
  assert.equal(outside.target, '_blank');
  assert.equal(outside.rel, 'noopener noreferrer');
  assert.ok(local.every((link) => !link.target));
});

test('book TOC metadata and review links use the same unique heading IDs', async () => {
  const renderer = await config.markdown.processor.createRenderer(config.markdown);
  const { code, metadata } = await renderer.render(
    '## Notes\n### Notes\n## Summary\n[Back](#notes)',
    {
      fileURL: new URL('file:///books/sample.md'),
    },
  );
  const document = new JSDOM(code).window.document;
  const ids = [...document.querySelectorAll('h2,h3')].map((h) => h.id);
  assert.deepEqual(ids, ['sample--notes', 'sample--notes-1', 'sample--summary']);
  assert.deepEqual(
    metadata.headings.map((h) => h.slug),
    ids,
  );
  assert.equal(document.querySelector('a').hash, '#sample--notes');
});
