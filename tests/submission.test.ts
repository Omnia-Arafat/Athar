import { describe, expect, it } from "vitest";

import { invalidFields, normalizeContact, submissionSchema } from "@/lib/submission";

const good = {
  name: "سارة",
  contact: "sara@example.com",
  kind: "book",
  link: "",
  about: "كتاب تفاعلي لتعليم الحروف للأطفال",
  free: true,
  locale: "ar",
};

describe("submissionSchema", () => {
  it("accepts a complete message, with or without a link", () => {
    expect(submissionSchema.safeParse(good).success).toBe(true);
    expect(submissionSchema.safeParse({ ...good, link: "https://example.com/book" }).success).toBe(true);
  });

  it("names every field that needs another look, once", () => {
    const { error } = submissionSchema.safeParse({
      ...good,
      name: " ",
      contact: "nobody",
      kind: "",
      link: "book",
      about: "",
    });
    expect(invalidFields(error!).sort()).toEqual(["about", "contact", "kind", "link", "name"]);
  });

  it.each(["javascript:alert(1)", "ftp://example.com", "https://localhost"])(
    "refuses the link %s",
    (link) => {
      expect(submissionSchema.safeParse({ ...good, link }).success).toBe(false);
    },
  );
});

describe("normalizeContact", () => {
  it("reads a phone number as people write it", () => {
    expect(normalizeContact("٠١٠٠ ٠٠٠ ٠٠٠٠")).toBe("01000000000");
    expect(normalizeContact("+20 (100) 000-0000")).toBe("+201000000000");
    expect(normalizeContact("0020 100 000 0000")).toBe("+201000000000");
  });
  it("leaves an email as it is", () => {
    expect(normalizeContact(" a.b@example.com ")).toBe("a.b@example.com");
  });
});
