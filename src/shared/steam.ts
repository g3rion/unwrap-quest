// Where a Steam key can be redeemed at one click, or null. Three groups of five is a shape only Steam uses. Five groups
// belong to other shops too, so there the reward itself has to say Steam.
export function steam({ text = '', name = '', note = '' }: { text?: string; name?: string; note?: string }) {
  const keys = text.toUpperCase().match(/\b[A-Z0-9]{5}(?:-[A-Z0-9]{5}){2,4}\b/g) || [];
  if (keys.length !== 1) return null;
  const groups = keys[0].split('-').length,
    said = /steam/i.test(`${text} ${name} ${note}`);
  return groups === 3 || (groups === 5 && said)
    ? 'https://store.steampowered.com/account/registerkey?key=' + keys[0]
    : null;
}
