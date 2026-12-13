import { getCollection } from 'astro:content';
import { selectPublished, groupBooks } from './catalog';
export { postMeta, slug } from './catalog';

export async function publishedPosts() {
  return selectPublished(await getCollection('posts'));
}

export async function bookYears() {
  return groupBooks(await getCollection('books'));
}
