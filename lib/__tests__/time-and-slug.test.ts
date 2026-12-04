import { describe, expect, it } from "vitest";
import { belgradeDateKey, fromBelgradeLocalInput, toBelgradeLocalInput } from "@/lib/time";
import { slugify } from "@/lib/utils";

describe("slugify", () => {
  it("transliteriše norveška i srpska slova", () => {
    expect(slugify("Ærlig talt: på norsk")).toBe("aerlig-talt-pa-norsk");
    expect(slugify("Støtte og øl")).toBe("stotte-og-ol");
    expect(slugify("Đurđevdan i ćevapi")).toBe("djurdjevdan-i-cevapi");
  });
});

describe("Europe/Belgrade", () => {
  it("dan u Beogradu se razlikuje od UTC dana oko ponoći", () => {
    // 23:30 UTC 4. dec = 00:30 5. dec u Beogradu (CET, UTC+1)
    expect(belgradeDateKey(new Date("2026-12-04T23:30:00Z"))).toBe("2026-12-05");
  });
  it("datetime-local unos je beogradsko vreme (zima i leto)", () => {
    expect(fromBelgradeLocalInput("2026-12-05T09:00").toISOString()).toBe("2026-12-05T08:00:00.000Z");
    expect(fromBelgradeLocalInput("2026-07-01T09:00").toISOString()).toBe("2026-07-01T07:00:00.000Z");
    expect(toBelgradeLocalInput(new Date("2026-07-01T07:00:00Z"))).toBe("2026-07-01T09:00");
  });
});
