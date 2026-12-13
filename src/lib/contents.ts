const narrow = matchMedia('(max-width:1199px)');
for (const root of document.querySelectorAll<HTMLElement>('[data-contents]')) {
  const open = root.querySelector<HTMLButtonElement>('.toc-open')!;
  const close = root.querySelector<HTMLButtonElement>('.toc-close')!;
  const panel = root.querySelector<HTMLElement>('.toc-panel')!;
  const links = [...panel.querySelectorAll('a')];
  const headings = links.map((link) =>
    document.getElementById(decodeURIComponent(link.hash.slice(1)))!,
  );
  function setOpened(expanded: boolean) {
    panel.hidden = !expanded;
    open.hidden = expanded;
    open.setAttribute('aria-expanded', String(expanded));
  }
  function key() {
    return narrow.matches ? 'toc-small' : 'toc-wide';
  }
  function restore() {
    let value = null;
    try {
      value = localStorage.getItem(key());
    } catch {}
    setOpened(value ? value === 'open' : !narrow.matches);
  }
  function toggle(expanded: boolean) {
    setOpened(expanded);
    try {
      localStorage.setItem(key(), expanded ? 'open' : 'closed');
    } catch {}
    (expanded ? close : open).focus();
  }
  restore();
  narrow.addEventListener('change', restore);
  open.addEventListener('click', () => toggle(true));
  close.addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.contains(document.activeElement) && !panel.hidden) {
      toggle(false);
    }
  });
  for (const [i, link] of links.entries())
    link.addEventListener('click', () => {
      if (narrow.matches) {
        setOpened(false);
        headings[i].tabIndex = -1;
        headings[i].focus({ preventScroll: true });
      }
    });
  function update() {
    let active = 0;
    for (const [i, h] of headings.entries())
      if (h.getBoundingClientRect().top <= innerHeight * 0.32) active = i;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  const observer = new IntersectionObserver(update, { rootMargin: '-8% 0px -68% 0px' });
  for (const heading of headings) observer.observe(heading);
}
