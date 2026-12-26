// Answers are compared without capitals, spaces, accents and punctuation. C++ and C# keep their signs, or both would read as C.
export const norm = (s) =>
  s
    .replace(/\+\+/g, 'pp')
    .replace(/(?<=\w)#/g, 'sharp')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/[^\p{L}\p{N}]/gu, '');
export const list = (s, sep) =>
  s
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);
