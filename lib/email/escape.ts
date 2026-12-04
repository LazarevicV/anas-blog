/** Escapuje korisnički tekst za umetanje u HTML (telo i atributi). */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Ukloni prelome redova iz vrednosti koje idu u email zaglavlja (sprečava header injection). */
export function singleLine(input: string): string {
  return input.replace(/[\r\n]+/g, " ").trim();
}
