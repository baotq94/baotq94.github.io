async function drawDiagrams() {
  const blocks = document.querySelectorAll('pre > code.language-mermaid');
  if (!blocks.length) return;
  const { default: mermaid } = await import('mermaid');
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    theme: 'neutral',
    flowchart: { htmlLabels: false },
    sequence: { useMaxWidth: false },
    architecture: { useMaxWidth: false },
  });
  for (const [index, block] of blocks.entries()) {
    try {
      const { svg } = await mermaid.render('post-diagram-' + (index + 1), block.textContent ?? '');
      const figure = document.createElement('figure');
      figure.className = 'mermaid-diagram';
      figure.innerHTML = svg;
      block.parentElement?.replaceWith(figure);
    } catch {
      /* Keep the source when a diagram cannot render. */
    }
  }
}
void drawDiagrams().catch(() => {
  /* Keep source when the renderer cannot load. */
});
