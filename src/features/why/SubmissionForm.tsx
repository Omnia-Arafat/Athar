"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/toast-store";
import { whatsappLink } from "@/config/site";
import type { Dictionary } from "@/content";
import type { Locale } from "@/i18n/config";
import type { SubmissionField } from "@/lib/submission";

import styles from "./SubmissionForm.module.css";

type Text = Dictionary["form"];
/** In the order of the form, so the first one to fix gets the focus. */
const FIELDS: SubmissionField[] = ["name", "contact", "kind", "link", "about"];

/** "Show your work". Whatever goes wrong, what was written stays, and WhatsApp is offered with the message in it. */
export function SubmissionForm({ t, locale }: { t: Text; locale: Locale }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [wrong, setWrong] = useState<SubmissionField[]>([]);
  const [state, setState] = useState<"writing" | "sending" | "sent">("writing");

  const refuse = (fields: SubmissionField[]) => {
    setWrong(fields);
    toast({ key: "form", tone: "bad", text: t.fix });
    const first = FIELDS.find((f) => fields.includes(f));
    form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    const message = {
      name: text("name"),
      contact: text("contact"),
      kind: text("kind"),
      link: text("link"),
      about: text("about"),
      free: data.has("free"),
      website: text("website"),
      locale,
    };
    const byWhatsapp = {
      label: t.viaWhatsapp,
      href: whatsappLink([message.name, message.about, message.link].filter(Boolean).join("\n")),
    };
    const failed = (text: string) => {
      setState("writing");
      toast({ key: "form", tone: "bad", text, action: byWhatsapp });
    };
    setState("sending");
    try {
      const { invalidFields, submissionSchema } = await import("@/lib/submission");
      const checked = submissionSchema.safeParse(message);
      if (!checked.success) {
        setState("writing");
        return refuse(invalidFields(checked.error));
      }
      setWrong([]);
      if (!navigator.onLine) return failed(t.offline);
      const response = await fetch("/api/v1/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(20_000),
      });
      if (response.ok) {
        setState("sent");
        toast({ key: "form", tone: "good", title: t.sentTitle, text: t.sent });
        return;
      }
      if (response.status === 422) {
        const { error } = (await response.json()) as { error: { fields?: Record<string, string> } };
        setState("writing");
        return refuse(Object.keys(error.fields ?? {}) as SubmissionField[]);
      }
      failed(response.status === 429 ? t.slowDown : t.failed);
    } catch {
      failed(navigator.onLine ? t.failed : t.offline);
    }
  };

  if (state === "sent") return <Sent t={t} again={() => setState("writing")} />;

  const describe = (field: SubmissionField, hint = false) => ({
    id: `${id}-${field}`,
    name: field,
    "aria-invalid": wrong.includes(field) || undefined,
    "aria-describedby":
      [hint && `${id}-${field}-hint`, wrong.includes(field) && `${id}-${field}-error`]
        .filter(Boolean)
        .join(" ") || undefined,
    onChange: () => wrong.includes(field) && setWrong(wrong.filter((f) => f !== field)),
  });
  const error = (field: SubmissionField): ReactNode =>
    wrong.includes(field) && (
      <span className={styles.error} id={`${id}-${field}-error`}>
        {t.errors[field]}
      </span>
    );
  return (
    <form ref={form} className={styles.form} noValidate onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="display">
        {t.title}
      </h3>
      <div className={`${styles.field} ${styles.pair}`}>
        <label htmlFor={`${id}-name`}>{t.name}</label>
        <input type="text" autoComplete="name" maxLength={80} required {...describe("name")} />
        {error("name")}
      </div>
      <div className={`${styles.field} ${styles.pair}`}>
        <label htmlFor={`${id}-contact`}>{t.contact}</label>
        <input
          type="text"
          autoComplete="email"
          maxLength={120}
          dir="auto"
          required
          {...describe("contact", true)}
        />
        {error("contact")}
        <span className={styles.hint} id={`${id}-contact-hint`}>
          {t.contactHint}
        </span>
      </div>
      <fieldset className={`${styles.field} ${styles.wide}`} aria-describedby={`${id}-kind-error`}>
        <legend>{t.kind}</legend>
        <div className={styles.kinds}>
          {Object.entries(t.kinds).map(([kind, label]) => (
            <label key={kind}>
              <input {...describe("kind")} id={undefined} type="radio" value={kind} required />
              {label}
            </label>
          ))}
        </div>
        {error("kind")}
      </fieldset>
      <div className={`${styles.field} ${styles.wide}`}>
        <label htmlFor={`${id}-link`}>{t.link}</label>
        <input
          type="url"
          inputMode="url"
          maxLength={300}
          dir="ltr"
          placeholder="https://"
          {...describe("link")}
        />
        {error("link")}
      </div>
      <div className={`${styles.field} ${styles.wide}`}>
        <label htmlFor={`${id}-about`}>{t.about}</label>
        <textarea maxLength={2000} dir="auto" placeholder={t.aboutHint} required {...describe("about")} />
        {error("about")}
      </div>
      <label className={`${styles.free} ${styles.wide}`}>
        <input type="checkbox" name="free" />
        {t.free}
      </label>
      <div className={styles.trap} aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <Button className={styles.send} type="submit" aria-disabled={state === "sending"}>
        {state === "sending" ? t.sending : t.send}
      </Button>
    </form>
  );
}

function Sent({ t, again }: { t: Text; again: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  // The form is gone from under the keyboard: the focus goes to what took its place.
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  return (
    <div className={styles.done}>
      <h3 ref={title} className="display" tabIndex={-1}>
        {t.sentTitle}
      </h3>
      <p>{t.sent}</p>
      <Button tone="paper" onClick={again}>
        {t.another}
      </Button>
    </div>
  );
}
