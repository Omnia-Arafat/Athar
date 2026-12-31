"use client";

import { useEffect } from "react";

import { toast } from "@/components/ui/toast-store";
import { Toaster } from "@/components/ui/Toaster";
import type { Dictionary } from "@/content";
import { trackPointer } from "@/lib/engine/pointer";

/** What every page shares behind the scenes: the pointer, the toasts, and a word when the connection comes and goes. */
export function PageServices({ t }: { t: Dictionary["state"] }) {
  useEffect(() => {
    trackPointer();
    const offline = () => toast({ key: "connection", tone: "bad", text: t.offline });
    const online = () => toast({ key: "connection", tone: "good", text: t.online });
    addEventListener("offline", offline);
    addEventListener("online", online);
    return () => {
      removeEventListener("offline", offline);
      removeEventListener("online", online);
    };
  }, [t]);
  return <Toaster label={t.notifications} dismiss={t.dismiss} />;
}
