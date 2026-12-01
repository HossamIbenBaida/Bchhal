import { getCollection, type CollectionEntry } from 'astro:content';
import { type Lang, path, otherLang } from '@/i18n/ui';
import { SITUATIONS, situationInfo, type Situation } from '@/lib/situations';

export type Objet = CollectionEntry<'objets'>;
export type Phrase = CollectionEntry<'phrases'>;
export type Ville = CollectionEntry<'villes'>;
export type Itineraire = CollectionEntry<'itineraires'>;
export type Alternates = Partial<Record<Lang, string>>;

/** Draft entries are built by `npm run dev` only, never in production. */
const published = <T extends { data: { draft?: boolean } }>(e: T) => import.meta.env.DEV || !e.data.draft;

export const getObjets = () => getCollection('objets');
export const getPhrases = () => getCollection('phrases');
export const getVilles = () => getCollection('villes', published);
export const getItineraires = () => getCollection('itineraires', published);

/** getStaticPaths helper: one page per entry, slug in the requested language. */
export async function objetPaths(lang: Lang) {
  const items = await getObjets();
  return items.map((entry) => ({ params: { slug: entry.data.slug[lang] }, props: { entry } }));
}

export async function phrasePaths(lang: Lang) {
  const items = await getPhrases();
  return items.map((entry) => ({ params: { slug: entry.data.slug[lang] }, props: { entry } }));
}

export async function villePaths(lang: Lang) {
  const items = await getVilles();
  return items.map((entry) => ({ params: { slug: entry.data.slug[lang] }, props: { entry } }));
}

/** Only situations that have at least one phrase get a page (no empty pages for Google). */
export async function situationPaths(lang: Lang) {
  const phrases = await getPhrases();
  return SITUATIONS.filter((s) => phrases.some((p) => p.data.situation === s)).map((situation) => ({
    params: { situation: situationInfo[situation].slug[lang] },
    props: { situation },
  }));
}

export async function itinerairePaths(lang: Lang) {
  const items = (await getItineraires()).filter((e) => e.data.lang === lang);
  return items.map((entry) => ({ params: { slug: entry.data.slug }, props: { entry } }));
}

export const objetUrl = (lang: Lang, o: Objet) => path(lang, 'prices', o.data.slug[lang]);
export const phraseUrl = (lang: Lang, p: Phrase) => path(lang, 'darija', p.data.slug[lang]);
export const villeUrl = (lang: Lang, v: Ville) => path(lang, 'budget', v.data.slug[lang]);
export const situationUrl = (lang: Lang, s: Situation) => path(lang, 'darija', 'situation', situationInfo[s].slug[lang]);
export const itineraireUrl = (e: Itineraire) => path(e.data.lang, 'itineraries', e.data.slug);

/** Both language versions of an itinerary (the other one may not exist yet). */
export async function itineraireAlternates(entry: Itineraire): Promise<Alternates> {
  const other = (await getItineraires()).find((e) => e.data.key === entry.data.key && e.data.lang === otherLang(entry.data.lang));
  return { [entry.data.lang]: itineraireUrl(entry), ...(other ? { [other.data.lang]: itineraireUrl(other) } : {}) };
}

/** City budget page of a budget.json city key, if a ville file exists for it. */
export async function villeById(id: string) {
  return (await getVilles()).find((v) => v.id === id);
}
