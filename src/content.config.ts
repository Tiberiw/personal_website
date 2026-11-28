import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/projects' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    image: image().optional(),
    stack: z.array(z.string()),
    outcome: z.string().optional(),
    outcomeLink: z.object({ label: z.string(), href: z.string() }).optional(),
    demoUrl: z.string().optional(),
    githubUrl: z.string().optional(),
    caseStudyUrl: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { blog, projects };
