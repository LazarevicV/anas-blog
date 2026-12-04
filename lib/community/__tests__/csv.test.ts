import { describe, expect, it } from "vitest";
import { CSV_BOM, csvCell, csvDate, subscribersToCsv, toCsv } from "../csv";

describe("csvCell", () => {
  it("citira vrednosti sa razdvajačem, navodnicima i novim redom", () => {
    expect(csvCell("a;b")).toBe('"a;b"');
    expect(csvCell('on rekao "ćao"')).toBe('"on rekao ""ćao"""');
    expect(csvCell("red1\nred2")).toBe('"red1\nred2"');
    expect(csvCell("obično")).toBe("obično");
    expect(csvCell(null)).toBe("");
  });

  it.each(["=SUM(A1)", "+1", "-1", "@cmd", "\tx", "\rx"])("štiti od CSV injection-a: %j", (v) => {
    expect(csvCell(v).replace(/^"/, "")).toMatch(/^'/);
  });

  it("ne dira bezbedne vrednosti koje sadrže = + - @ u sredini", () => {
    expect(csvCell("a=b")).toBe("a=b");
    expect(csvCell("ana@x.rs")).toBe("ana@x.rs");
  });
});

describe("subscribersToCsv", () => {
  const rows = [
    {
      email: "åse@exempel.no",
      status: "ACTIVE",
      locale: "sr",
      source: "footer",
      createdAt: new Date("2026-07-01T10:30:00Z"),
      confirmedAt: new Date("2026-12-04T23:30:00Z"),
    },
    {
      email: "=cmd@x.rs",
      status: "PENDING",
      locale: "en",
      source: null,
      createdAt: new Date("2026-01-15T12:00:00Z"),
      confirmedAt: null,
    },
  ];

  it("počinje BOM-om i ima zaglavlje", () => {
    const csv = subscribersToCsv(rows);
    expect(csv.startsWith(CSV_BOM)).toBe(true);
    expect(csv.slice(1).split("\r\n")[0]).toBe("email;status;locale;izvor;prijavljen;potvrđen");
  });

  it("čuva æ ø å i prikazuje datume u Beogradu (letnje i zimsko vreme)", () => {
    const lines = subscribersToCsv(rows).slice(1).split("\r\n");
    expect(lines[1]).toBe("åse@exempel.no;ACTIVE;sr;footer;2026-07-01 12:30;2026-12-05 00:30");
    expect(lines[2]).toBe("'=cmd@x.rs;PENDING;en;;2026-01-15 13:00;");
  });

  it("kodira se kao UTF-8 sa BOM bajtovima EF BB BF", () => {
    const bytes = Buffer.from(toCsv([["æøå"]]), "utf8");
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.subarray(3).toString("utf8")).toBe("æøå\r\n");
  });

  it("csvDate za null je prazan string", () => {
    expect(csvDate(null)).toBe("");
  });
});
