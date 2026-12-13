import { basename } from 'node:path';
import { rehypeHeadingIds } from '@astrojs/markdown-remark';
import { visit, SKIP } from 'unist-util-visit';

export const site = 'https://baotq94.github.io';

export function articleMarkup() {
  return (tree, file) => {
    if (!file.path?.split(/[\\/]/).includes('posts')) return;
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'table') {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['table-scroll'],
            role: 'region',
            ariaLabel: 'Article table',
            tabIndex: 0,
          },
          children: [node],
        };
        return SKIP;
      }
      if (node.tagName !== 'a' || !node.properties.href) return;
      const url = URL.parse(node.properties.href, site);
      if (url && ['http:', 'https:'].includes(url.protocol) && url.origin !== site) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener', 'noreferrer'];
      }
    });
  };
}

export function bookHeadingIds() {
  return (tree, file) => {
    if (!file.path?.split(/[\\/]/).includes('books')) return;
    rehypeHeadingIds()(tree, file);
    const prefix = basename(file.path, '.md') + '--';
    const ids = new Map(file.data.astro.headings.map((h) => [h.slug, prefix + h.slug]));
    visit(tree, 'element', (node) => {
      if (/^h[1-6]$/.test(node.tagName)) node.properties.id = ids.get(node.properties.id);
      if (
        node.tagName === 'a' &&
        typeof node.properties.href === 'string' &&
        node.properties.href.startsWith('#')
      ) {
        const id = ids.get(node.properties.href.slice(1));
        if (id) node.properties.href = '#' + id;
      }
    });
    for (const h of file.data.astro.headings) h.slug = ids.get(h.slug);
  };
}
