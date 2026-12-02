import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SITUATIONS } from './lib/situations';

/**
 * The entry id is the file name (tapis.json -> "tapis"), not the `slug` field,
 * because `slug` holds the localised URL segment of each language.
 */
const fileId = ({ entry }: { entry: string }) => entry.replace(/\.(json|md)$/, '').replace(/^.*\//, '');

/** A string translated in every supported language. */
const i18n = z.object({ fr: z.string(), en: z.string() });

const faq = z.array(z.object({ q: i18n, a: i18n })).default([]);

/**
 * One JSON file = one souk item = one FR page + one EN page.
 * Prices are in MAD. `verified: false` means the range is a placeholder
 * until a field survey confirms it; it is then hidden from structured data.
 */
const objets = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/objets', generateId: fileId }),
  schema: ({ image }) => z.object({
    slug: i18n,
    name: i18n,
    /** Optional page title; defaults to "Prix d'un {name} au souk" when missing. */
    title: i18n.optional(),
    /** Optional photo, path relative to the JSON file (e.g. "./tapis.jpg"). Use your own photos only. */
    image: image().optional(),
    imageAlt: i18n.optional(),
    description: i18n,
    intro: i18n,
    updated: z.coerce.date(),
    prices: z.array(
      z.object({
        city: z.string(),
        quality: i18n,
        unit: i18n,
        min: z.number().nonnegative(),
        max: z.number().nonnegative(),
        verified: z.boolean().default(false),
        source: z.string().optional(),
        surveyedAt: z.coerce.date().optional(),
      }),
    ),
    tips: z.array(i18n).default([]),
    phrases: z.array(z.string()).default([]),
    cities: z.array(z.string()).default([]),
    faq,
  }),
});

/** One JSON file = one Darija phrase = one FR page + one EN page. */
const phrases = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/phrases', generateId: fileId }),
  schema: z.object({
    slug: i18n,
    latin: z.string(),
    arabic: z.string(),
    meaning: i18n,
    description: i18n,
    situation: z.enum(SITUATIONS),
    usage: i18n,
    audio: z.string().optional(),
    audioRecorded: z.boolean().default(false),
    reviewedByNative: z.boolean().default(false),
    updated: z.coerce.date(),
    related: z.array(z.string()).default([]),
    objets: z.array(z.string()).default([]),
    faq,
  }),
});

/**
 * Markdown itineraries: one file per language.
 * `key` links the FR and EN versions of the same itinerary (hreflang);
 * `slug` is the URL segment; `city` must be a key of src/data/budget.json.
 * `draft: true` builds the page in `npm run dev` only.
 */
const itineraires = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/itineraires', generateId: fileId }),
  schema: z.object({
    lang: z.enum(['fr', 'en']),
    key: z.string(),
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    city: z.string(),
    days: z.number().int().positive(),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

/**
 * One JSON file = the editorial part of one city budget page (/fr/budget/<slug>/).
 * The file name must match a city key of src/data/budget.json, which holds the numbers.
 */
const villes = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/villes', generateId: fileId }),
  schema: z.object({
    slug: i18n,
    name: i18n,
    description: i18n,
    intro: i18n,
    tips: z.array(i18n).default([]),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
    faq,
  }),
});

/**
 * Trust and legal pages (method, about, privacy, legal notice), one Markdown file per language:
 * pages/methode.fr.md, pages/methode.en.md… Routes are fixed in src/pages.
 */
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.coerce.date(),
    /** true while the text has not been reviewed (shown as a notice on the page). */
    toReview: z.boolean().default(false),
  }),
});

export const collections = { objets, phrases, itineraires, villes, pages };
