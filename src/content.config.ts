import { readFile } from 'node:fs/promises';
import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { extractFrontmatter } from 'astro/markdown';
import { parse } from 'yaml';
import { bookSchema, postSchema } from './lib/schemas';

// YAML timestamps are converted to Dates before schema validation. Read their
// literal spelling so an unquoted Feb 30 cannot silently roll over into March.
function markdownFiles(base: string, pattern: string): Loader {
  const loader = glob({ base, pattern, generateId: ({ entry }) => entry.slice(0, -3) });
  return {
    ...loader,
    async load(context) {
      await loader.load({
        ...context,
        async parseData(entry) {
          if (Object.values(entry.data).some((value) => value instanceof Date) && entry.filePath) {
            const raw = extractFrontmatter(await readFile(entry.filePath, 'utf8'));
            return context.parseData({ ...entry, data: parse(raw ?? '') });
          }
          return context.parseData(entry);
        },
      });
    },
  };
}

export const collections = {
  posts: defineCollection({ loader: markdownFiles('posts', '**/*.md'), schema: postSchema }),
  books: defineCollection({ loader: markdownFiles('books', '*.md'), schema: bookSchema }),
};
