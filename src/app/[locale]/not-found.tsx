"use client";

import { ButtonLink } from "@/components/ui/Button";
import { LostPage } from "@/components/ui/LostPage";
import { pathFor } from "@/i18n/config";
import { useLocaleText } from "@/lib/use-locale-text";

export default function NotFound() {
  const { locale, t } = useLocaleText();
  return (
    <LostPage title={t.state.missingTitle} text={t.state.missing}>
      <ButtonLink href={pathFor(locale)}>{t.state.home}</ButtonLink>
    </LostPage>
  );
}
