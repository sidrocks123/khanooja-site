import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    decision: z.string(),
    measure: z.string(),
    order: z.number().int().positive(),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Rendered as the page h1 where present. Kept here rather than in the
    // template so that no prose lives in markup. Line breaks are authored
    // with a pipe, so the headline controls its own wrap.
    headline: z.string().optional(),
  }),
});

export const collections = { work, writing, pages };
