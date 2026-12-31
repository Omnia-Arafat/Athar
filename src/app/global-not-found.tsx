import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/Button";
import { LostPage } from "@/components/ui/LostPage";
import { getDictionary } from "@/content";

import { fontVariables } from "./fonts";
import "./globals.css";

const ar = getDictionary("ar");
const en = getDictionary("en");

export const metadata: Metadata = {
  title: `${ar.state.missingTitle} | ${ar.meta.name}`,
  robots: { index: false },
};

/** An address outside both languages, so it answers in both. */
export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={fontVariables}>
      <body>
        <LostPage title={ar.state.missingTitle} text={ar.state.missing}>
          <ButtonLink href="/ar">{ar.state.home}</ButtonLink>
          <ButtonLink tone="paper" href="/en" lang="en" dir="ltr">
            {en.state.home}
          </ButtonLink>
        </LostPage>
      </body>
    </html>
  );
}
