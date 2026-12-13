import { dismissOnBackdrop } from './dialog';
interface Hit {
  score: number;
  data(): Promise<{ url: string; meta: { title: string }; excerpt: string }>;
}
interface SearchIndex {
  options(settings: { baseUrl: string; excerptLength: number }): Promise<void>;
  search(query: string): Promise<{ results: Hit[] }>;
}
const dialog = document.querySelector<HTMLDialogElement>('#search-dialog')!;
dismissOnBackdrop(dialog);
const input = document.querySelector<HTMLInputElement>('#search-query')!;
const searchStatus = document.querySelector<HTMLElement>('#search-status')!;
const list = document.querySelector<HTMLUListElement>('#search-results')!;
let loading: Promise<SearchIndex[]> | undefined;
async function indexes() {
  const response = await fetch('/pagefind/languages.json');
  if (!response.ok) throw new Error('Index unavailable');
  const languages: string[] = await response.json();
  return Promise.all(
    languages.map(async (lang) => {
      const path = '/pagefind/' + encodeURIComponent(lang) + '/pagefind.js';
      const index: SearchIndex = await import(/* @vite-ignore */ path);
      await index.options({ baseUrl: '/', excerptLength: 22 });
      return index;
    }),
  );
}
let revision = 0;
async function search() {
  const id = ++revision;
  const query = input.value.trim();
  list.replaceChildren();
  searchStatus.textContent = '';
  if (!query) return;
  searchStatus.textContent = 'Searching…';
  try {
    loading ??= indexes().catch((error) => {
      loading = undefined;
      throw error;
    });
    const engines = await loading;
    if (id !== revision) return;
    const groups = await Promise.all(engines.map((engine) => engine.search(query)));
    const hits = groups.flatMap((group) => group.results).sort((a, b) => b.score - a.score);
    const results = await Promise.all(hits.map((hit) => hit.data()));
    if (id !== revision) return;
    searchStatus.textContent = results.length
      ? results.length + ' ' + (results.length === 1 ? 'result' : 'results')
      : 'No results';
    for (const result of results) {
      const item = document.createElement('li'),
        link = document.createElement('a'),
        title = document.createElement('strong'),
        excerpt = document.createElement('span');
      link.href = result.url;
      title.textContent = result.meta.title;
      // Pagefind supplies highlighted HTML. Recreate only its text and mark elements.
      const parsed = new DOMParser().parseFromString(result.excerpt, 'text/html');
      for (const node of parsed.body.childNodes) {
        if (node.nodeName === 'MARK') {
          const mark = document.createElement('mark');
          mark.textContent = node.textContent;
          excerpt.append(mark);
        } else excerpt.append(node.textContent ?? '');
      }
      link.append(title, excerpt);
      item.append(link);
      list.append(item);
    }
  } catch {
    if (id === revision) searchStatus.textContent = 'Search is unavailable. Please try again.';
  }
}
function open() {
  if (!dialog.open) dialog.showModal();
  input.focus();
}
document.querySelector('#open-search')!.addEventListener('click', open);
document.querySelector('#close-search')!.addEventListener('click', () => dialog.close());
document.addEventListener('keydown', (event) => {
  if (document.querySelector('.toc-panel[open]')) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    open();
  }
});
input.addEventListener('input', search);
list.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a')) dialog.close();
});
dialog.addEventListener('close', () => {
  input.value = '';
  void search();
});
dialog.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  }
});
