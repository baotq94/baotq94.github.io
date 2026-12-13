import { dismissOnBackdrop } from './dialog';

const trigger = document.querySelector<HTMLButtonElement>('#open-contents')!;
const panels = [...document.querySelectorAll<HTMLDialogElement>('.toc-panel')];
const desktop = matchMedia('(min-width: 1024px)');
let current: HTMLDialogElement | undefined;

function available(panel: HTMLDialogElement) {
  const book = panel.closest<HTMLDetailsElement>('details.book');
  return !book || book.open;
}
function choose(panel?: HTMLDialogElement) {
  current = panel ?? panels.find(available);
  trigger.hidden = !current;
  if (current) trigger.setAttribute('aria-controls', current.id);
  else trigger.removeAttribute('aria-controls');
}
choose();
function updateSection(panel: HTMLDialogElement) {
  const links = [...panel.querySelectorAll<HTMLAnchorElement>('nav a')];
  let active = links[0];
  for (const link of links) {
    const el = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (el && el.getBoundingClientRect().top <= innerHeight * 0.32) active = link;
  }
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
trigger.addEventListener('click', () => {
  if (!current) return;
  updateSection(current);
  if (desktop.matches) current.show();
  else current.showModal();
  trigger.setAttribute('aria-expanded', 'true');
});
desktop.addEventListener('change', () => current?.close());
document.addEventListener(
  'scroll',
  () => {
    if (desktop.matches && current?.open) updateSection(current);
  },
  { passive: true },
);
document.addEventListener('click', (event) => {
  const target = event.target as Node;
  if (desktop.matches && current?.open && !current.contains(target) && !trigger.contains(target))
    current.close();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && desktop.matches && current?.open) {
    event.preventDefault();
    current.close();
    trigger.focus({ preventScroll: true });
  }
});
for (const panel of panels) {
  const book = panel.closest<HTMLDetailsElement>('details.book');
  book?.addEventListener('toggle', () => choose(book.open ? panel : undefined));
  dismissOnBackdrop(panel);
  panel.querySelector('.toc-close')!.addEventListener('click', () => {
    panel.close();
    trigger.focus({ preventScroll: true });
  });
  panel.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
  panel.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    panel.close();
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  });
  let start: Touch | undefined;
  panel.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    { passive: true },
  );
  panel.addEventListener(
    'touchend',
    (event) => {
      const end = event.changedTouches[0];
      if (start && start.clientX - end.clientX > 75 && Math.abs(start.clientY - end.clientY) < 40)
        panel.close();
      start = undefined;
    },
    { passive: true },
  );
}
