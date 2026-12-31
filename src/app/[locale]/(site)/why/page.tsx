import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getDictionary } from "@/content";
import { WhyPage } from "@/features/why/WhyPage";
import { isLocale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/why">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(locale, getDictionary(locale), "why") : {};
}

export default async function Why({ params }: PageProps<"/[locale]/why">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <WhyPage locale={locale} t={t} header={<SiteHeader locale={locale} t={t} page="why" />} />
      <SiteFooter locale={locale} t={t} contact={false} />
    </>
  );
}
