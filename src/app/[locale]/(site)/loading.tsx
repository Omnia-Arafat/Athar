"use client";

import { Loader } from "@/components/ui/Loader";
import { useLocaleText } from "@/lib/use-locale-text";

export default function Loading() {
  const { t } = useLocaleText();
  return <Loader page text={t.state.loading} />;
}
