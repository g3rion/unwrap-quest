// A colour and a picture of the giver's own in place of those of the look. They come in a gift from somebody else, so
// only a plain colour and a picture inside the gift count.
export const tintOf = (g?: { tint?: string } | null) => (/^#[0-9a-f]{6}$/i.test(g?.tint || '') ? g!.tint! : '');
export const backOf = (g?: { back?: string } | null) =>
  /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(g?.back || '') ? g!.back! : '';
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
export const light = (c: number[]) =>
  c
    .map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    .reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const toward = (c: number[], end: number, k: number) => c.map((x) => x + (end - x) * k);
const until = (c: number[], end: number, ok: (light: number) => boolean) => {
  for (let k = 0; k < 1; k += 0.04) if (ok(light(toward(c, end, k)))) return toward(c, end, k);
  return [end, end, end];
};
// Buttons have dark letters on this colour, and on dark pages it is the colour of letters too, so it can't be darker
// than that. On paper the letters get a darker one.
export const shades = (c: string) => ({
  hot: hex(until(rgb(c), 255, (l) => l >= 0.3)),
  ink: hex(until(rgb(c), 0, (l) => l <= 0.13)),
});
// How much of the page's own colour has to lie over the picture so that everything can be read.
export function cover(img: CanvasImageSource, bg: number[], letters: number[]) {
  const c = document.createElement('canvas'),
    N = 24;
  c.width = c.height = N;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data,
    dots = Array.from({ length: N * N }, (_, i) => [d[4 * i], d[4 * i + 1], d[4 * i + 2]]).sort(
      (a, b) => light(a) - light(b),
    ),
    dark = light(bg) < 0.4,
    worst = dots[Math.floor(dots.length * (dark ? 0.95 : 0.05))],
    l = light(letters);
  for (let k = 0.4; k < 0.92; k += 0.04) {
    const b = light(worst.map((v, i) => v + (bg[i] - v) * k));
    if ((Math.max(l, b) + 0.05) / (Math.min(l, b) + 0.05) >= 4.5) return k;
  }
  return 0.92;
}
