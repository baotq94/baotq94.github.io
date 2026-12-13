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
