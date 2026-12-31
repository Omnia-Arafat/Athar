import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MAIN_ID } from "@/components/layout/SkipLink";
import { getDictionary } from "@/content";
import { Doors } from "@/features/doors/Doors";
import { Hero } from "@/features/hero/Hero";
import { HoopoeProvider } from "@/features/hoopoe/Hoopoe";
import { Journey } from "@/features/journey/Journey";
import { ShelfProvider } from "@/features/sites/shelf-context";
import { SitesSection } from "@/features/sites/SitesSection";
import { WordTree } from "@/features/word-tree/WordTree";
import { directionOf, isLocale } from "@/i18n/config";
import { homeJsonLd, jsonLdText, pageMetadata } from "@/lib/seo";
import { listQuotes, listSites } from "@/server/catalog";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(locale, getDictionary(locale), "home") : {};
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [sites, quotes] = await Promise.all([listSites(locale), listQuotes(locale)]);
  const rtl = directionOf(locale) === "rtl";
  return (
    <ShelfProvider sites={sites}>
      <HoopoeProvider t={t.hoopoe} rtl={rtl} kinds={t.sites.kinds}>
        <main id={MAIN_ID} tabIndex={-1}>
          <Hero
            t={t.hero}
            quotes={quotes}
            rtl={rtl}
            header={<SiteHeader locale={locale} t={t} page="home" />}
          />
          <SitesSection t={t} locale={locale} />
          <noscript>
            <ul>
              {sites.map((s) => (
                <li key={s.slug}>{s.url ? <a href={s.url}>{s.name}</a> : s.name}</li>
              ))}
            </ul>
          </noscript>
          <Journey t={t.journey} locale={locale} />
          <WordTree t={t.tree} locale={locale} />
          <Doors t={t.doors} />
        </main>
        <SiteFooter locale={locale} t={t} />
      </HoopoeProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdText(homeJsonLd(locale, t, sites)) }}
      />
    </ShelfProvider>
  );
}
