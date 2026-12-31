/** The site's own address, for links that leave the page: search engines, shared cards, the sitemap. */
export function siteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "http://localhost:3000";
  return new URL(raw.startsWith("http") ? raw : `https://${raw}`);
}

/** How to reach the site's engineer. Shown on the site at her request; nothing else about her belongs here. */
export const CONTACT = {
  whatsapp: "201144920632",
  email: "omniaarafat224.a@gmail.com",
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
