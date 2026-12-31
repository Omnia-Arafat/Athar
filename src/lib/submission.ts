import { z } from "zod";

/** "Show your work": one set of rules, used by the form while typing and by the API when it arrives. */
export const WORK_KINDS = ["book", "circle", "academy", "app", "idea"] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?\d{8,15}$/;

/** Arabic digits to Latin ones, and a phone number without its spaces and dashes. */
export function normalizeContact(value: string) {
  const latin = value
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  const phone = latin.replace(/[\s().\-\u200e\u200f]/g, "").replace(/^00/, "+");
  return PHONE.test(phone) ? phone : latin;
}

const isWebAddress = (value: string) => {
  const url = URL.parse(value);
  return !!url && (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
};

export const submissionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  contact: z
    .string()
    .max(120)
    .transform(normalizeContact)
    .refine((v) => EMAIL.test(v) || PHONE.test(v)),
  kind: z.enum(WORK_KINDS),
  link: z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || isWebAddress(v))
    .default(""),
  about: z.string().trim().min(10).max(2000),
  free: z.boolean().default(false),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export type Submission = z.output<typeof submissionSchema>;
export type SubmissionField = "name" | "contact" | "kind" | "link" | "about";

/** The names of the fields that need another look. */
export function invalidFields(error: z.ZodError) {
  return [...new Set(error.issues.map((i) => String(i.path[0])))] as SubmissionField[];
}
