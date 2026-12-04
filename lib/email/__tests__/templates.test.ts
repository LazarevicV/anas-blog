import { describe, expect, it } from "vitest";
import { escapeHtml, singleLine } from "../escape";
import { renderConfirmEmail, renderContactNotification } from "../templates";

describe("escapeHtml", () => {
  it("escapuje HTML", () => {
    expect(escapeHtml(`<img src=x onerror="a()"> & 'q'`)).toBe(
      "&lt;img src=x onerror=&quot;a()&quot;&gt; &amp; &#39;q&#39;",
    );
  });
  it("singleLine uklanja prelome redova", () => {
    expect(singleLine("a\r\nBcc: x")).toBe("a Bcc: x");
  });
});

describe("šabloni", () => {
  it("kontakt obaveštenje escapuje korisničke podatke u HTML-u, a tekst ostaje čist", () => {
    const r = renderContactNotification({
      name: `<script>alert(1)</script>`,
      email: "a@b.rs",
      subject: `x"><b>`,
      message: "Zdravo <i>æøå</i>\nred 2",
    });
    expect(r.html).not.toContain("<script>");
    expect(r.html).not.toContain("<i>");
    expect(r.html).toContain("&lt;script&gt;");
    expect(r.html).toContain("æøå");
    expect(r.text).toContain("Zdravo <i>æøå</i>");
    expect(r.subject).not.toMatch(/[\r\n]/);
  });

  it("email za potvrdu sadrži link i u tekstu i u HTML-u (escapovan)", () => {
    const r = renderConfirmEmail("https://ex.rs/newsletter/potvrda?token=a&b=c");
    expect(r.text).toContain("https://ex.rs/newsletter/potvrda?token=a&b=c");
    expect(r.html).toContain('href="https://ex.rs/newsletter/potvrda?token=a&amp;b=c"');
  });
});
