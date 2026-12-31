import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";

import { PageServices } from "@/components/layout/PageServices";
import { SkipLink } from "@/components/layout/SkipLink";
import { siteUrl } from "@/config/site";
import { getDictionary } from "@/content";
import { directionOf, isLocale, LOCALES } from "@/i18n/config";
import { PREFERENCES_BOOT } from "@/lib/preferences";

import { fontVariables } from "../fonts";
import "../globals.css";

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#EBD5AC", colorScheme: "light" };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { meta } = getDictionary(locale);
  return {
    metadataBase: siteUrl(),
    title: { default: meta.title, template: `%s | ${meta.name}` },
    description: meta.description,
    applicationName: meta.name,
    keywords: meta.keywords,
    icons: {
      icon: [
        { url: "/icons/favicon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <html lang={locale} dir={directionOf(locale)} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_BOOT }} />
      </head>
      <body>
        <SkipLink text={t.nav.skip} />
        {children}
        <PageServices t={t.state} />
      </body>
    </html>
  );
}
