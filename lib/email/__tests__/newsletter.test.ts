import { describe, expect, it } from "vitest";
import { type NewsletterContent, renderNewsletterEmail } from "../newsletter";

const base: NewsletterContent = {
  subject: "Pismo sa fjorda: Koselig",
  intro: "Hei!\n\nNovi tekst je stigao.",
  post: {
    title: "Šta znači koselig",
    excerpt: "Reč koju volimo.",
    url: "https://primer.rs/blog/koselig",
    category: "Jezik",
    coverUrl: "https://utfs.io/f/slika.jpg",
    coverAlt: "Šolja kafe",
  },
  words: [
    {
      word: "fjord",
      pronunciation: "[fjuːr]",
      partOfSpeech: "imenica",
      gender: "en",
      translation: "fjord",
      exampleNo: "Vi tok fergen over fjorden.",
      exampleSr: "Išli smo trajektom preko fjorda.",
    },
  ],
  wordsUrl: "https://primer.rs/rec-dana",
};

describe("newsletter šablon", () => {
  it("sadrži tekst, reči i lični link za odjavu (HTML i tekst)", () => {
    const r = renderNewsletterEmail(base, "https://primer.rs/newsletter/odjava?token=abc123");
    expect(r.subject).toBe("Pismo sa fjorda: Koselig");
    expect(r.html).toContain('href="https://primer.rs/blog/koselig"');
    expect(r.html).toContain('src="https://utfs.io/f/slika.jpg"');
    expect(r.html).toContain("fjord");
    expect(r.html).toContain("https://primer.rs/newsletter/odjava?token=abc123");
    expect(r.html.match(/<p style="margin:0 0 14px/g)).toHaveLength(2);
    expect(r.text).toContain("https://primer.rs/blog/koselig");
    expect(r.text).toContain("Odjava sa newslettera: https://primer.rs/newsletter/odjava?token=abc123");
  });

  it("escapuje uvod i naslov, a naslov ostaje u jednom redu", () => {
    const r = renderNewsletterEmail(
      { ...base, subject: "Naslov\r\nBcc: x@y.z", intro: `<script>alert(1)</script>`, post: null, words: [] },
      "https://primer.rs/odjava?token=a&b",
    );
    expect(r.subject).toBe("Naslov Bcc: x@y.z");
    expect(r.html).not.toContain("<script>");
    expect(r.html).toContain("&lt;script&gt;");
    expect(r.html).toContain("token=a&amp;b");
  });

  it("izostavlja sekcije koje nisu izabrane", () => {
    const r = renderNewsletterEmail({ ...base, post: null, intro: null }, "https://primer.rs/o");
    expect(r.html).not.toContain("Novi tekst");
    expect(r.html).toContain("Reči nedelje");
  });
});
