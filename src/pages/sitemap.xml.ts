import type { APIRoute } from 'astro';
import type { Lang } from '@/i18n/ui';
import { sitemapEntries } from '@/lib/routes';

/**
 * Sitemap with hreflang alternates (xhtml:link), as Google recommends for multilingual sites.
 * Hand-written because our FR and EN slugs differ (/fr/prix/tapis/ ↔ /en/prices/rug/),
 * which @astrojs/sitemap's i18n option cannot pair.
 */
export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const urls: string[] = [];

  for (const { alternates, lastmod } of await sitemapEntries()) {
    const langs = (Object.keys(alternates) as Lang[]).filter((l) => alternates[l]);
    const links =
      langs.length > 1
        ? [
            ...langs.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(abs(alternates[l]!))}"/>`),
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(abs((alternates.fr ?? alternates.en)!))}"/>`,
          ]
        : [];
    for (const l of langs) {
      urls.push(
        [
          '  <url>',
          `    <loc>${esc(abs(alternates[l]!))}</loc>`,
          lastmod ? `    <lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : '',
          ...links,
          '  </url>',
        ]
          .filter(Boolean)
          .join('\n'),
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
