import { dismissOnBackdrop } from './dialog';

const trigger = document.querySelector<HTMLButtonElement>('#open-contents')!;
const panels = [...document.querySelectorAll<HTMLDialogElement>('.toc-panel')];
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
trigger.addEventListener('click', () => {
  if (!current) return;
  const links = [...current.querySelectorAll('nav a')];
  let active = links[0];
  for (const link of links) {
    const el = document.getElementById(
      decodeURIComponent((link as HTMLAnchorElement).hash.slice(1)),
    );
    if (el && el.getBoundingClientRect().top <= innerHeight * 0.32) active = link;
    link.removeAttribute('aria-current');
  }
  active?.setAttribute('aria-current', 'location');
  current.showModal();
  trigger.setAttribute('aria-expanded', 'true');
});
for (const panel of panels) {
  const book = panel.closest<HTMLDetailsElement>('details.book');
  book?.addEventListener('toggle', () => choose(book.open ? panel : undefined));
  dismissOnBackdrop(panel);
  panel.querySelector('.toc-close')!.addEventListener('click', () => panel.close());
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
