import { notFound } from "next/navigation";

/** Any unknown address under a language: the "not found" page, in that language and with the site's look. */
export default function Missing() {
  notFound();
}
