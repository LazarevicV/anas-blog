import { describe, expect, it } from "vitest";
import { publicText } from "@/lib/i18n/sr/public";
import { pageHref, pageWindow, parsePage } from "./pagination-nav";

describe("pageHref", () => {
  it("prva strana nema ?strana=", () => {
    expect(pageHref("/blog", {}, 1)).toBe("/blog");
    expect(pageHref("/blog", { q: "på", tag: undefined }, 1)).toBe("/blog?q=p%C3%A5");
  });
  it("čuva filtere i dodaje stranu", () => {
    expect(pageHref("/blog", { q: "sto", kategorija: "kultura" }, 3)).toBe("/blog?q=sto&kategorija=kultura&strana=3");
  });
});

describe("pageWindow", () => {
  it("prikazuje sve kad ih je malo", () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
  });
  it("skraćuje sa „…”", () => {
    expect(pageWindow(6, 12)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
    expect(pageWindow(3, 12)).toEqual([1, 2, 3, 4, "gap", 12]);
  });
});

describe("parsePage", () => {
  it("prihvata samo pozitivne cele brojeve", () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage("2")).toBe(2);
    expect(parsePage(["4", "5"])).toBe(4);
    expect(parsePage("0")).toBe(1);
    expect(parsePage("-3")).toBe(1);
    expect(parsePage("abc")).toBe(1);
  });
});

describe("publicText.blog.results (srpska množina)", () => {
  it.each([
    [0, "0 tekstova"],
    [1, "1 tekst"],
    [2, "2 teksta"],
    [5, "5 tekstova"],
    [11, "11 tekstova"],
    [12, "12 tekstova"],
    [21, "21 tekst"],
    [22, "22 teksta"],
  ])("%i → %s", (n, expected) => {
    expect(publicText.blog.results(n)).toBe(expected);
  });
});
