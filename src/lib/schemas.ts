import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const shared = {
  title: text,
  lang: z
    .string()
    .regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/)
    .default('en'),
  tags: z.array(text).default([]),
};
export const postSchema = z.object({
  ...shared,
  date: z.iso.date(),
  category: text,
  status: z.enum(['draft', 'post']),
  excerpt: z.string().trim().default(''),
});
export const bookSchema = z.object({
  ...shared,
  author: text.optional(),
  summary: text,
  finished: z.union([
    z.iso.date(),
    z.string().regex(/^\d{4}$/),
    z.int().min(1000).max(9999).transform(String),
  ]),
  order: z.int().positive().optional(),
  rating: z.int().min(1).max(5).optional(),
  link: z.url({ protocol: /^https$/ }).optional(),
});
