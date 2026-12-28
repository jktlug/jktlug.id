import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const page = z.object({ title: z.string() });
const mediaCaptions = z.record(z.string(), z.string()).optional();
const meetupFiles = { base: './src/content/meetups' };

export const collections = {
  meetups: defineCollection({
    loader: glob({ ...meetupFiles, pattern: '**/en.md', generateId: ({ entry }) => entry.split('/')[0] }),
    schema: page.extend({
      start: z.iso.datetime({ offset: true }),
      end: z.iso.datetime({ offset: true }),
      venue: z.string(),
      venueUrl: z.url().optional(),
      registration: z.url().optional(),
      wikiPage: z.string().optional(),
      mediaCaptions,
    }).refine(({ start, end }) => Date.parse(end) > Date.parse(start), {
      message: 'The meetup end must be later than its start.',
    }),
  }),
  meetupTranslations: defineCollection({
    loader: glob({ ...meetupFiles, pattern: '**/id.md', generateId: ({ entry }) => entry.split('/')[0] }),
    schema: page.extend({ venue: z.string().optional(), mediaCaptions }),
  }),
  pages: defineCollection({
    loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
    schema: page.extend({ wikiPage: z.string() }),
  }),
};
