import { describe, expect, it } from "vitest";
import { cleanText, commentSchema, contactSchema, moderateSchema, replySchema, subscribeSchema } from "../validation";

const validComment = {
  postId: "cabc123",
  postSlug: "koselig",
  authorName: "Ana Ø",
  authorEmail: "  Ana@Example.COM ",
  body: "Odlično napisano, hvala! Æ ø å č ć š ž đ",
  website: "",
};

describe("commentSchema", () => {
  it("prihvata ispravan komentar i normalizuje email", () => {
    const r = commentSchema.parse(validComment);
    expect(r.authorEmail).toBe("ana@example.com");
    expect(r.body).toContain("Æ ø å č ć š ž đ");
  });

  it("odbija prekratko ime, loš email i prekratak/predugačak komentar", () => {
    expect(commentSchema.safeParse({ ...validComment, authorName: "A" }).success).toBe(false);
    expect(commentSchema.safeParse({ ...validComment, authorEmail: "nije-email" }).success).toBe(false);
    expect(commentSchema.safeParse({ ...validComment, body: "ab" }).success).toBe(false);
    expect(commentSchema.safeParse({ ...validComment, body: "x".repeat(2001) }).success).toBe(false);
    expect(commentSchema.safeParse({ ...validComment, body: "x".repeat(2000) }).success).toBe(true);
    expect(commentSchema.safeParse({ ...validComment, authorName: "x".repeat(81) }).success).toBe(false);
  });

  it("popunjen honeypot ne prolazi", () => {
    expect(commentSchema.safeParse({ ...validComment, website: "http://spam" }).success).toBe(false);
  });
});

describe("cleanText", () => {
  it("čuva prelome redova, normalizuje CRLF i uklanja kontrolne znakove", () => {
    expect(cleanText("a\r\nb\u0000c\u0007\n\nd  ")).toBe("a\nbc\n\nd");
  });
  it("ne uklanja HTML (prikazuje se kao čist tekst, React ga escapuje)", () => {
    expect(cleanText("<b>x</b>")).toBe("<b>x</b>");
  });
  it("telo koje je samo razmak ne prolazi kao komentar", () => {
    expect(commentSchema.safeParse({ ...validComment, body: "   \n  " }).success).toBe(false);
  });
});

describe("subscribeSchema", () => {
  it("prihvata email i normalizuje ga", () => {
    expect(subscribeSchema.parse({ email: " A@B.rs ", website: "" }).email).toBe("a@b.rs");
  });
  it("odbija loš email i popunjen honeypot", () => {
    expect(subscribeSchema.safeParse({ email: "x" }).success).toBe(false);
    expect(subscribeSchema.safeParse({ email: "a@b.rs", website: "bot" }).success).toBe(false);
  });
});

describe("contactSchema", () => {
  const base = { name: "Marija", email: "m@x.rs", message: "Zdravo, imam pitanje o tekstu.", website: "" };
  it("prihvata poruku, tema je opciona", () => {
    expect(contactSchema.safeParse(base).success).toBe(true);
    expect(contactSchema.parse({ ...base, subject: "Pitanje\r\nBcc: x@y.z" }).subject).toBe("Pitanje Bcc: x@y.z");
  });
  it("poruka 10–5000 znakova", () => {
    expect(contactSchema.safeParse({ ...base, message: "kratko" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...base, message: "x".repeat(5001) }).success).toBe(false);
    expect(contactSchema.safeParse({ ...base, message: "x".repeat(5000) }).success).toBe(true);
  });
});

describe("admin šeme", () => {
  it("moderateSchema traži bar jedan id i važeći status", () => {
    expect(moderateSchema.safeParse({ ids: [], status: "APPROVED" }).success).toBe(false);
    expect(moderateSchema.safeParse({ ids: ["a"], status: "BOGUS" }).success).toBe(false);
    expect(moderateSchema.safeParse({ ids: ["a"], status: "SPAM" }).success).toBe(true);
  });
  it("replySchema odbija prazan odgovor", () => {
    expect(replySchema.safeParse({ parentId: "a", body: "  " }).success).toBe(false);
    expect(replySchema.safeParse({ parentId: "a", body: "Hvala!" }).success).toBe(true);
  });
});
