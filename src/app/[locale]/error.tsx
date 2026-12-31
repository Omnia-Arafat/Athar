"use client";

import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { LostPage } from "@/components/ui/LostPage";
import { pathFor } from "@/i18n/config";
import { useLocaleText } from "@/lib/use-locale-text";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const { locale, t } = useLocaleText();
  useEffect(() => console.error(error), [error]);
  return (
    <LostPage title={t.state.errorTitle} text={t.state.error}>
      <Button onClick={() => retry()}>{t.state.retry}</Button>
      <ButtonLink tone="paper" href={pathFor(locale)}>
        {t.state.home}
      </ButtonLink>
    </LostPage>
  );
}
