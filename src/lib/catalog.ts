import { basename } from 'node:path';
import type { CollectionEntry } from 'astro:content';

export const slug = (post: CollectionEntry<'posts'>) => basename(post.id);

export function selectPublished(posts: CollectionEntry<'posts'>[]) {
  const seen = new Map<string, string>();
  for (const post of posts) {
    const key = slug(post);
    if (seen.has(key))
      throw new Error(`Duplicate blog slug "${key}" in ${post.id} and ${seen.get(key)}`);
    seen.set(key, post.id);
  }
  return posts
    .filter((post) => post.data.status === 'post')
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || (a.id < b.id ? -1 : 1));
}

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
export function postMeta({ data }: CollectionEntry<'posts'>) {
  return `${dateFormat.format(new Date(data.date))} · ${data.category}`;
}

export function groupBooks(books: CollectionEntry<'books'>[]) {
  books.sort(
    (a, b) =>
      b.data.finished.slice(0, 4).localeCompare(a.data.finished.slice(0, 4)) ||
      (a.data.order ?? Infinity) - (b.data.order ?? Infinity) ||
      b.data.finished.localeCompare(a.data.finished) ||
      (a.id < b.id ? -1 : 1),
  );
  const years = new Map<string, typeof books>();
  for (const book of books) {
    const year = book.data.finished.slice(0, 4);
    if (!years.has(year)) years.set(year, []);
    years.get(year)!.push(book);
  }
  return years;
}
