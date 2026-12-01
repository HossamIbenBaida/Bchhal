import type { Lang } from '@/i18n/ui';

/** Situations a Darija phrase belongs to. Order = display order. */
export const SITUATIONS = ['souk', 'taxi', 'restaurant', 'politesse'] as const;
export type Situation = (typeof SITUATIONS)[number];

/** URL segment, label and intro of each situation page (/fr/darija/situation/<slug>/). */
export const situationInfo: Record<
  Situation,
  { slug: Record<Lang, string>; label: Record<Lang, string>; title: Record<Lang, string>; intro: Record<Lang, string> }
> = {
  souk: {
    slug: { fr: 'souk', en: 'souk' },
    label: { fr: 'Au souk', en: 'In the souk' },
    title: { fr: 'Darija pour le souk : phrases pour demander le prix et négocier', en: 'Darija for the souk: phrases to ask the price and bargain' },
    intro: {
      fr: 'Les phrases utiles pour demander un prix, négocier poliment et refuser sans vexer, en darija latine et arabe.',
      en: 'Useful phrases to ask a price, bargain politely and say no without offending, in Latin and Arabic script.',
    },
  },
  taxi: {
    slug: { fr: 'taxi', en: 'taxi' },
    label: { fr: 'En taxi', en: 'In a taxi' },
    title: { fr: 'Darija pour le taxi : phrases pour le compteur, la destination et le prix', en: 'Darija for taxis: phrases for the meter, the destination and the fare' },
    intro: {
      fr: 'Les phrases pour donner votre destination, demander le compteur et vous mettre d’accord sur le prix avant de partir.',
      en: 'Phrases to give your destination, ask for the meter and agree on the fare before you leave.',
    },
  },
  restaurant: {
    slug: { fr: 'restaurant', en: 'restaurant' },
    label: { fr: 'Au restaurant', en: 'At the restaurant' },
    title: { fr: 'Darija au restaurant : commander, demander l’addition', en: 'Darija at the restaurant: ordering and asking for the bill' },
    intro: {
      fr: 'Les phrases pour commander, demander l’addition et remercier, au restaurant comme au stand de rue.',
      en: 'Phrases to order, ask for the bill and say thank you, in restaurants and at street stalls.',
    },
  },
  politesse: {
    slug: { fr: 'politesse', en: 'politeness' },
    label: { fr: 'Politesse', en: 'Politeness' },
    title: { fr: 'Darija de politesse : bonjour, merci, s’il vous plaît', en: 'Polite Darija: hello, thank you, please' },
    intro: {
      fr: 'Saluer, remercier, s’excuser : les mots qui ouvrent toutes les conversations au Maroc.',
      en: 'Greeting, thanking, apologising: the words that open every conversation in Morocco.',
    },
  },
};
