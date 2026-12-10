/** Short emblem letters, e.g. "SP Verma College" → "SPV". */
export function collegeMark(name: string) {
  let mark = "";
  for (const word of name.trim().split(/\s+/)) {
    if (!word) continue;
    mark += /^[A-Z0-9]{1,3}$/.test(word) ? word : word[0];
    if (mark.length >= 3) break;
  }
  const trimmed = mark.slice(0, 3).toUpperCase();
  return trimmed || "WC";
}
