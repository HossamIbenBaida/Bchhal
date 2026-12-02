/**
 * Every indexable page of the site with its language versions, for the sitemap.
 * When you add a new kind of page, add it here too (noindex pages stay out).
 */
import { getCollection } from 'astro:content';
import { type Lang, type Section, path } from '@/i18n/ui';
import {
  type Alternates,
  getObjets, getPhrases, getVilles, getItineraires,
  objetUrl, phraseUrl, villeUrl, situationUrl, itineraireAlternates,
} from '@/lib/content';
import { SITUATIONS } from '@/lib/situations';

export type SitemapEntry = { alternates: Alternates; lastmod?: Date };

const both = (f: (l: Lang) => string): Alternates => ({ fr: f('fr'), en: f('en') });
const section = (s?: Section) => both((l) => path(l, s));

export async function sitemapEntries(): Promise<SitemapEntry[]> {
  const [objets, phrases, villes, itins, pages] = await Promise.all([
    getObjets(), getPhrases(), getVilles(), getItineraires(), getCollection('pages'),
  ]);
  const entries: SitemapEntry[] = [
    { alternates: section() },
    { alternates: section('prices') },
    { alternates: section('darija') },
    { alternates: section('budget') },
  ];
  if (itins.length) entries.push({ alternates: section('itineraries') });

  for (const o of objets) entries.push({ alternates: both((l) => objetUrl(l, o)), lastmod: o.data.updated });
  for (const p of phrases) entries.push({ alternates: both((l) => phraseUrl(l, p)), lastmod: p.data.updated });
  for (const v of villes.filter((v) => !v.data.draft)) entries.push({ alternates: both((l) => villeUrl(l, v)), lastmod: v.data.updated });
  for (const s of SITUATIONS.filter((s) => phrases.some((p) => p.data.situation === s)))
    entries.push({ alternates: both((l) => situationUrl(l, s)) });

  // One entry per itinerary translation group (key), not per file.
  const seen = new Set<string>();
  for (const i of itins.filter((i) => !i.data.draft)) {
    if (seen.has(i.data.key)) continue;
    seen.add(i.data.key);
    entries.push({ alternates: await itineraireAlternates(i), lastmod: i.data.updated });
  }

  // Method / about / privacy / legal: only once reviewed (toReview: false in both languages).
  const staticSections: Record<string, Section> = { methode: 'method', 'a-propos': 'about', confidentialite: 'privacy', 'mentions-legales': 'legal' };
  for (const [key, s] of Object.entries(staticSections)) {
    const versions = pages.filter((p) => p.id.startsWith(`${key}.`));
    if (versions.length === 2 && versions.every((p) => !p.data.toReview))
      entries.push({ alternates: section(s), lastmod: versions[0].data.updated });
  }
  return entries;
}
