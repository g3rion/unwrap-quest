// Cards on which any two share exactly one picture: the lines of a finite plane. With `n` prime there are n + 1 pictures
// on a card.
export const deck = (n: number) => {
  const out = [Array.from({ length: n + 1 }, (_, i) => i)];
  for (let a = 0; a < n; a++) out.push([0, ...Array.from({ length: n }, (_, i) => n + 1 + a * n + i)]);
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++)
      out.push([a + 1, ...Array.from({ length: n }, (_, i) => n + 1 + i * n + ((a * i + b) % n))]);
  return out;
};
