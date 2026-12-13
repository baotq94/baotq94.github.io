import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sanitize, { defaultSchema } from 'rehype-sanitize';
import { articleMarkup, bookHeadingIds, site } from './scripts/article-markup.mjs';

export default defineConfig({
  site,
  integrations: [sitemap()],
  output: 'static',
  trailingSlash: 'always',
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      smartypants: false,
      rehypePlugins: [
        [
          sanitize,
          {
            ...defaultSchema,
            attributes: {
              ...defaultSchema.attributes,
              div: [...(defaultSchema.attributes.div ?? []), ['className', 'original', 'source']],
              p: [...(defaultSchema.attributes.p ?? []), ['className', 'source']],
            },
          },
        ],
        articleMarkup,
        bookHeadingIds,
      ],
    }),
  },
});
