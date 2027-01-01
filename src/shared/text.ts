// Answers are compared without capitals, spaces, accents and punctuation. C++ and C# keep their signs, or both would read as C.
export const norm = (s: string) =>
  s
    .replace(/\+\+/g, 'pp')
    .replace(/(?<=\w)#/g, 'sharp')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/[^\p{L}\p{N}]/gu, '');
// Polish letters without their tails and dots, one for one
const TAILS: Record<string, string> = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };
export const POLISH = Object.keys(TAILS).join('');
export const plain = (s: string) => s.replace(/[ąćęłńóśźż]/gi, (c) => TAILS[c] ?? TAILS[c.toLowerCase()].toUpperCase());
export const list = (s: string, sep: string | RegExp) =>
  s
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);
