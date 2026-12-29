import type { GameId, Gift } from './types.ts';
import { h } from './dom.ts';
import { lookOf, groupOf } from './games.ts';
// Pictures in one colour on a 64 by 64 sheet. `cut` is a line and `dots` a shape in the colour of the ground, `line` a line
// in the colour of the picture, and `soft` is paler.
export const ICON: Record<string, string> = {
  plus: '<path d="M26 8h12v18h18v12H38v18H26V38H8V26h18z"/>',
  pad: '<path d="M20 15h24c9 0 13 7 15 18 2 10 1 18-5 18-5 0-7-4-10-9-1-2-3-3-5-3H25c-2 0-4 1-5 3-3 5-5 9-10 9-6 0-7-8-5-18 2-11 6-18 15-18z"/><path class="cut" d="M20 22v10M15 27h10"/><g class="dots"><circle cx="44" cy="22.5" r="2.2"/><circle cx="44" cy="31.5" r="2.2"/><circle cx="39.5" cy="27" r="2.2"/><circle cx="48.5" cy="27" r="2.2"/></g>',
  loud: '<path d="M8 24h10l16-13v42L18 40H8z"/><path class="line" d="M42 23c5 5 5 13 0 18M48 15c10 9 10 25 0 34"/>',
  silent: '<path d="M8 24h10l16-13v42L18 40H8z"/><path class="line" d="M42 25l14 14M56 25L42 39"/>',
  gift: '<rect x="11" y="31" width="42" height="26" rx="4"/><rect x="7" y="20" width="50" height="13" rx="3"/><path d="M32 20C26 6 11 6 13 14c1 5 11 6 19 6zm0 0c6-14 21-14 19-6-1 5-11 6-19 6z"/><path class="cut" d="M32 22v35M11 34h42"/>',
  star: '<path d="M32 6l7.7 16.6 18.1 2.2-13.4 12.4 3.5 18L32 46.3 16.1 55.2l3.5-18L6.2 24.8l18.1-2.2z"/>',
  look: '<path d="M32 7C17 7 6 18 6 32s11 25 24 25c5 0 7-3 6-7-2-5 1-9 6-9h7c6 0 9-4 9-10C58 17 47 7 32 7z"/><g class="dots"><circle cx="18" cy="30" r="4"/><circle cx="26" cy="19" r="4"/><circle cx="39" cy="18" r="4"/><circle cx="48" cy="27" r="4"/></g>',
  note: '<path d="M24 12l30-6v36a8.5 7 0 1 1-6-6.7V19l-18 3.6V48a8.5 7 0 1 1-6-6.7z"/>',
  pin: '<rect x="9" y="5" width="46" height="54" rx="8"/><g class="dots"><circle cx="21" cy="18" r="4"/><circle cx="32" cy="18" r="4"/><circle cx="43" cy="18" r="4"/><circle cx="21" cy="31" r="4"/><circle cx="32" cy="31" r="4"/><circle cx="43" cy="31" r="4"/><circle cx="32" cy="45" r="4"/></g>',
  lock: '<path d="M18 28v-7a14 14 0 0 1 28 0v7h-7v-7a7 7 0 0 0-14 0v7z"/><rect x="11" y="27" width="42" height="30" rx="6"/><g class="dots"><circle cx="32" cy="39" r="4.5"/><path d="M30 41h4l2 9h-8z"/></g>',
  date: '<path d="M14 11h36a6 6 0 0 1 6 6v34a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V17a6 6 0 0 1 6-6z"/><rect x="17" y="5" width="6" height="12" rx="3"/><rect x="41" y="5" width="6" height="12" rx="3"/><path class="cut" d="M8 23h48M32 31v9l7 5"/>',
  door: '<path d="M14 6h36a3 3 0 0 1 3 3v49H11V9a3 3 0 0 1 3-3z"/><path class="dots" d="M18 13h28v45H18z"/><path d="M18 13l20 7v43l-20-5z"/><circle class="dots" cx="33" cy="40" r="2.5"/>',
  send: '<path d="M5 29L58 7 47 56 31 43l-8 11-2-17z"/><path class="cut" d="M21 37l31-25-21 31"/>',
  info: '<circle cx="32" cy="32" r="26"/><path class="cut" style="stroke-width:6" d="M32 29v17M32 18v.1"/>',
  ask: '<circle cx="32" cy="32" r="26"/><path class="cut" style="stroke-width:5.5" d="M24 25c0-11 17-10 16 0-1 6-8 6-8 12M32 46v.1"/>',
  cup: '<path d="M9 24h38v5h3a9 9 0 0 1 0 18h-5c-3 6-8 9-17 9C15 56 9 48 9 38zm38 11v6h2a3 3 0 0 0 0-6z"/><path d="M20 18c-4-5 4-6 0-12h4c4 6-4 7 0 12zm12 0c-4-5 4-6 0-12h4c4 6-4 7 0 12z"/>',
  key: '<path d="M44 6a14 14 0 0 0-13.3 18.3L6 49v9h11v-7h7v-7h7l5.7-5.7A14 14 0 1 0 44 6z"/><circle class="dots" cx="47" cy="17" r="4"/>',
  // The games, and three of them in other clothes (see LOOKS in games.ts).
  wordle:
    '<rect class="soft" x="5" y="5" width="16" height="16" rx="3"/><rect x="24" y="5" width="16" height="16" rx="3"/><rect class="soft" x="43" y="5" width="16" height="16" rx="3"/><rect x="5" y="24" width="16" height="16" rx="3"/><rect x="24" y="24" width="16" height="16" rx="3"/><rect class="soft" x="43" y="24" width="16" height="16" rx="3"/><rect x="5" y="43" width="16" height="16" rx="3"/><rect x="24" y="43" width="16" height="16" rx="3"/><rect x="43" y="43" width="16" height="16" rx="3"/>',
  dive: '<path d="M27 4h10v15h10L32 35 17 19h10z"/><path d="M4 40c8-7 13-6 19 0s12 6 18 0 12-6 19 0v7c-7-6-13-6-19 0s-12 6-18 0-11-6-19 0z"/><path class="soft" d="M4 53c8-7 13-6 19 0s12 6 18 0 12-6 19 0v7c-7-6-13-6-19 0s-12 6-18 0-11-6-19 0z"/>',
  groups: '<path d="M6 21h15c-5-13 15-13 10 0h15v14c13-5 13 15 0 10v14H6V45c12 4 12-14 0-10z"/>',
  flags:
    '<rect x="9" y="5" width="6" height="54" rx="3"/><path d="M18 10c12-7 20 6 38 0v26c-18 6-26-7-38 0z"/><path class="cut" d="M18 23c12-7 20 6 38 0"/>',
  shell: '<rect x="5" y="10" width="54" height="44" rx="7"/><path class="cut" d="M15 23l10 9-10 9M31 42h16"/>',
  cipher:
    '<path d="M18 28v-7a14 14 0 0 1 28 0v7h-7v-7a7 7 0 0 0-14 0v7z"/><rect x="8" y="27" width="48" height="31" rx="6"/><path class="cut" d="M18 36v12M13 39l10 6M23 39l-10 6M32 36v12M27 39l10 6M37 39l-10 6M46 36v12M41 39l10 6M51 39l-10 6"/>',
  ranks: '<path d="M20 6l16 18H26v32H14V24H4z"/><path class="soft" d="M44 58L28 40h10V8h12v32h10z"/>',
  order:
    '<circle cx="12" cy="13" r="7"/><rect x="24" y="8" width="18" height="10" rx="5"/><circle cx="12" cy="32" r="7"/><rect x="24" y="27" width="27" height="10" rx="5"/><circle cx="12" cy="51" r="7"/><rect x="24" y="46" width="36" height="10" rx="5"/>',
  emoji:
    '<circle cx="32" cy="32" r="27"/><g class="dots"><circle cx="22" cy="26" r="4.5"/><circle cx="42" cy="26" r="4.5"/></g><path class="cut" d="M19 39c5 11 21 11 26 0"/>',
  clues:
    '<path d="M40 46l7-7 13 13a5 5 0 0 1-7 7z"/><circle cx="27" cy="27" r="22"/><circle class="dots" cx="27" cy="27" r="15"/><path class="line" style="stroke-width:4.5" d="M22 22c0-7 11-6 10 0-1 4-5 4-5 8M27 36v.1"/>',
  scramble:
    '<path class="line soft" d="M7 46h9c14 0 17-28 31-28h3"/><path class="line" d="M7 18h9c14 0 17 28 31 28h3"/><path class="soft" d="M46 7l14 11-14 11z"/><path d="M46 35l14 11-14 11z"/>',
  pixel:
    '<rect x="5" y="8" width="54" height="48" rx="6"/><path class="dots" d="M12 49V39h7v-7h7v-7h7v7h6v7h7v-4h6v14zM42 15h9v9h-9z"/>',
  quick: '<path d="M37 3L11 37h17l-5 24 30-36H35z"/>',
  code: '<circle cx="18" cy="18" r="13"/><circle class="soft" cx="46" cy="18" r="13"/><circle class="soft" cx="18" cy="46" r="13"/><circle cx="46" cy="46" r="13"/><path class="cut" d="M12 18l5 5 8-9M40 46l5 5 8-9"/>',
  memory:
    '<rect x="5" y="5" width="25" height="25" rx="5"/><rect class="soft" x="34" y="5" width="25" height="25" rx="5"/><rect class="soft" x="5" y="34" width="25" height="25" rx="5"/><rect x="34" y="34" width="25" height="25" rx="5"/><path class="cut" d="M14 14l5-3v14M42 43c1-6 10-5 9 1-1 4-8 5-9 9h10"/>',
  crit: '<circle cx="32" cy="32" r="28"/><circle class="dots" cx="32" cy="32" r="20"/><circle cx="32" cy="32" r="13"/><circle class="dots" cx="32" cy="32" r="5"/>',
  odd: '<circle class="soft" cx="18" cy="18" r="12"/><circle class="soft" cx="46" cy="18" r="12"/><circle class="soft" cx="18" cy="46" r="12"/><path d="M46 31l15 27H31z"/>',
  cable:
    '<path d="M20 4h7v14h10V4h7v14h6v12c0 9-6 14-13 15v15H27V45c-7-1-13-6-13-15V18h6z"/><path class="cut" d="M22 28h20"/>',
  'cable-garden':
    '<path d="M17 7l8 7 7-11 7 11 8-7v15c0 10-6 15-15 15S17 32 17 22z"/><rect x="29" y="36" width="6" height="24" rx="3"/><path class="soft" d="M30 60C16 60 10 52 9 42c12 0 20 6 21 18zM34 60c14 0 20-8 21-18-12 0-20 6-21 18z"/>',
  'cable-lights':
    '<path d="M32 4a20 20 0 0 0-12 36c2 2 3 4 3 7h18c0-3 1-5 3-7A20 20 0 0 0 32 4z"/><rect class="soft" x="23" y="49" width="18" height="5" rx="2.5"/><rect class="soft" x="26" y="56" width="12" height="5" rx="2.5"/><path class="cut" d="M25 24a8 8 0 0 1 7-8"/>',
  simon:
    '<path d="M30 4v26H4A28 28 0 0 1 30 4z"/><path class="soft" d="M34 4v26h26A28 28 0 0 0 34 4zM30 60V34H4a28 28 0 0 0 26 26z"/><path d="M34 60V34h26a28 28 0 0 1-26 26z"/><circle class="dots" cx="32" cy="32" r="9"/>',
  pairs:
    '<rect class="soft" x="7" y="9" width="30" height="42" rx="5" transform="rotate(-9 22 30)"/><rect class="dots" x="23" y="11" width="36" height="50" rx="8"/><rect x="26" y="14" width="30" height="44" rx="5"/><path class="dots" d="M41 47C28 38 31 28 36 28c3 0 5 3 5 5 0-2 2-5 5-5 5 0 8 10-5 19z"/>',
  mines:
    '<circle cx="27" cy="38" r="21"/><path d="M35 14l12 7-6 10-12-7z"/><path class="line" style="stroke-width:4" d="M42 17c3-8 9-9 13-6"/><path class="cut" d="M15 37a12 12 0 0 1 11-11"/><path class="soft" d="M57 3l1 5 5 1-5 2-1 5-2-5-5-2 5-1z"/>',
  search:
    '<circle cx="13" cy="13" r="5"/><circle class="soft" cx="13" cy="32" r="5"/><circle class="soft" cx="13" cy="51" r="5"/><circle class="soft" cx="32" cy="13" r="5"/><circle cx="32" cy="32" r="5"/><circle class="soft" cx="32" cy="51" r="5"/><circle class="soft" cx="51" cy="13" r="5"/><circle class="soft" cx="51" cy="32" r="5"/><circle cx="51" cy="51" r="5"/><rect class="line" style="stroke-width:3.5" x="-3" y="22" width="70" height="20" rx="10" transform="rotate(45 32 32)"/>',
  typing:
    '<rect x="3" y="14" width="58" height="37" rx="7"/><path class="cut" style="stroke-width:5" d="M12 24h.1M22 24h.1M32 24h.1M42 24h.1M52 24h.1M12 33h.1M22 33h.1M32 33h.1M42 33h.1M52 33h.1M22 42h20"/>',
  sums: '<path class="line" d="M18 7v22M7 18h22"/><path class="line soft" d="M37 18h20M10 38l16 16M26 38L10 54"/><path class="line" d="M37 41h20M37 52h20"/>',
  picross:
    '<rect x="5" y="5" width="12" height="12" rx="2"/><rect class="soft" x="19" y="5" width="12" height="12" rx="2"/><rect class="soft" x="33" y="5" width="12" height="12" rx="2"/><rect x="47" y="5" width="12" height="12" rx="2"/><rect x="5" y="19" width="12" height="12" rx="2"/><rect x="19" y="19" width="12" height="12" rx="2"/><rect x="33" y="19" width="12" height="12" rx="2"/><rect x="47" y="19" width="12" height="12" rx="2"/><rect class="soft" x="5" y="33" width="12" height="12" rx="2"/><rect x="19" y="33" width="12" height="12" rx="2"/><rect x="33" y="33" width="12" height="12" rx="2"/><rect class="soft" x="47" y="33" width="12" height="12" rx="2"/><rect x="5" y="47" width="12" height="12" rx="2"/><rect x="19" y="47" width="12" height="12" rx="2"/><rect x="33" y="47" width="12" height="12" rx="2"/><rect x="47" y="47" width="12" height="12" rx="2"/>',
  chess:
    '<circle cx="32" cy="15" r="11"/><rect x="20" y="25" width="24" height="6" rx="3"/><path d="M26 30h12c0 11 4 15 10 20H16c6-5 10-9 10-20z"/><rect x="11" y="51" width="42" height="9" rx="3.5"/>',
  sudoku:
    '<rect x="4" y="4" width="56" height="56" rx="8"/><path class="cut" style="stroke-width:3" d="M22.5 6v52M41.5 6v52M6 22.5h52M6 41.5h52"/><g class="dots"><circle cx="13.5" cy="13.5" r="4"/><circle cx="32" cy="32" r="4"/><circle cx="50.5" cy="32" r="4"/><circle cx="13.5" cy="50.5" r="4"/><circle cx="50.5" cy="13.5" r="4"/></g>',
  parking:
    '<path d="M4 38c0-6 3-8 8-9l7-12c2-3 4-4 7-4h13c3 0 6 1 8 4l7 11c4 1 6 4 6 8v10H4z"/><path class="dots" d="M20 27l5-8h5v8zM35 19h5l5 8H35z"/><circle class="dots" cx="18" cy="46" r="10"/><circle class="dots" cx="46" cy="46" r="10"/><circle cx="18" cy="46" r="6.5"/><circle cx="46" cy="46" r="6.5"/>',
  pour: '<path class="soft" d="M22 4h20v7h-3v13l16 25c4 6 1 11-6 11H15c-7 0-10-5-6-11l16-25V11h-3z"/><path d="M18 36h28l9 13c4 6 1 11-6 11H15c-7 0-10-5-6-11z"/><circle class="dots" cx="26" cy="49" r="3.5"/><circle class="dots" cx="37" cy="44" r="2.5"/>',
  snake:
    '<path class="line" style="stroke-width:10" d="M8 54h32a10 10 0 0 0 0-20H24a10 10 0 0 1 0-20h24"/><circle cx="49" cy="14" r="9"/><circle class="dots" cx="51" cy="11" r="2.5"/>',
  merge:
    '<rect class="soft" x="4" y="4" width="34" height="34" rx="7"/><rect class="dots" x="21" y="21" width="42" height="42" rx="10"/><rect x="25" y="25" width="35" height="35" rx="7"/><path class="cut" d="M45 33l-9 13h14M45 33v19"/>',
  spot: '<ellipse cx="17" cy="32" rx="14" ry="21"/><ellipse cx="47" cy="32" rx="14" ry="21"/><circle class="dots" cx="21" cy="37" r="7"/><circle class="dots" cx="51" cy="37" r="7"/>',
  pest: '<path d="M15 23L7 6l17 8zM49 23l8-17-17 8z"/><path d="M10 58V32a22 22 0 0 1 44 0v26l-7-6-7 6-8-6-8 6-7-6z"/><circle class="dots" cx="24" cy="31" r="5"/><circle class="dots" cx="40" cy="31" r="5"/><path class="cut" d="M25 43h14"/>',
  know: '<path d="M32 58C-2 34 5 8 21 8c6 0 11 5 11 9 0-4 5-9 11-9 16 0 23 26-11 50z"/><path class="cut" d="M25 25c0-10 15-9 14 0-1 5-7 5-7 10M32 43v.1"/>',
  place:
    '<path class="soft" d="M4 18l17-7v45L4 62zM43 18l17-7v45l-17 6z"/><path class="soft" d="M23 11l18 7v44l-18-6z"/><path d="M32 47C27 35 17 29 17 18a15 15 0 0 1 30 0c0 11-10 17-15 29z"/><circle class="dots" cx="32" cy="18" r="6"/>',
  outline:
    '<path d="M9 17l12-9 9 5 12-7 9 9 6 3-4 11 5 9-9 9-3 11-13-3-9 4-6-9-12-3 3-11-5-8z"/><path class="cut" d="M26 25c0-9 14-8 13 0-1 5-7 5-7 9M32 42v.1"/>',
  year: '<path class="line" d="M6 46h52"/><path class="soft" d="M10 38h6v16h-6zM29 38h6v16h-6zM48 38h6v16h-6z"/><path d="M38 34C35 28 28 24 28 17a10.5 10.5 0 0 1 21 0c0 7-8 11-11 17z"/><circle class="dots" cx="38.5" cy="17" r="4"/>',
  jigsaw:
    '<path d="M6 22h14c-7-15 15-15 8 0h14v13c15-7 15 15 0 8v15H28c7-14-15-14-8 0H6V43c14 7 14-15 0-8z"/><path class="soft" d="M46 5h13v13H46z"/>',
  tower:
    '<rect x="8" y="48" width="48" height="12" rx="3"/><rect class="soft" x="12" y="34" width="40" height="12" rx="3"/><rect x="17" y="20" width="32" height="12" rx="3"/><rect class="soft" x="30" y="4" width="28" height="12" rx="3"/>',
  common:
    '<circle class="soft" cx="22" cy="32" r="19"/><circle class="soft" cx="42" cy="32" r="19"/><path d="M32 16a19 19 0 0 1 0 32 19 19 0 0 1 0-32z"/><circle class="dots" cx="32" cy="32" r="4.5"/>',
  cross:
    '<path d="M6 24h52v16H6z"/><path class="soft" d="M14 6h16v52H14zM42 24h16v34H42z"/><path class="cut" d="M14 24v16M30 24v16M42 24v16M14 24h16M14 40h16M42 40h16"/>',
  lights:
    '<path d="M32 3l27 17v41H5V20z"/><g class="dots"><rect x="15" y="25" width="13" height="12" rx="2"/><rect x="36" y="43" width="13" height="12" rx="2"/></g><path class="cut" d="M37 26h11v10H37zM16 44h11v10H16z"/>',
  stroke:
    '<path class="line" style="stroke-width:5" d="M10 54h44V26H10zl44-28M10 26l22-19 22 19"/><circle cx="10" cy="54" r="6"/><circle cx="54" cy="54" r="6"/><circle cx="32" cy="7" r="6"/>',
  slide:
    '<g><rect x="4" y="4" width="26" height="26" rx="5"/><rect x="34" y="4" width="26" height="26" rx="5"/><rect x="4" y="34" width="26" height="26" rx="5"/></g><path class="cut" d="M14 12l4-3v16M41 13c1-6 12-5 11 1-1 5-9 6-11 11h12M12 40h10l-6 7c9-2 9 9 1 9-3 0-5-1-6-3"/><path class="line" style="stroke-width:4.5" d="M54 47H38M44 40l-7 7 7 7"/>',
  beat: '<g class="soft"><rect x="4" y="4" width="12" height="56" rx="4"/><rect x="19" y="4" width="12" height="56" rx="4"/><rect x="34" y="4" width="12" height="56" rx="4"/><rect x="49" y="4" width="12" height="56" rx="4"/></g><rect x="4" y="12" width="12" height="9" rx="3"/><rect x="19" y="28" width="12" height="9" rx="3"/><rect x="34" y="6" width="12" height="9" rx="3"/><rect x="49" y="22" width="12" height="9" rx="3"/><rect x="2" y="47" width="60" height="6" rx="3"/>',
  bricks:
    '<g><rect x="4" y="5" width="17" height="9" rx="2"/><rect x="24" y="5" width="17" height="9" rx="2"/><rect x="44" y="5" width="16" height="9" rx="2"/><rect x="4" y="17" width="17" height="9" rx="2"/><rect x="44" y="17" width="16" height="9" rx="2"/></g><rect class="soft" x="24" y="17" width="17" height="9" rx="2"/><circle cx="34" cy="38" r="5.5"/><rect x="16" y="52" width="32" height="8" rx="4"/>',
  blocks:
    '<path d="M23 3h12v12h12v12H35V15H23z"/><path class="soft" d="M4 48h12v12H4zM16 36h12v24H16zM28 48h12v12H28zM52 24h9v36h-9z"/>',
  bubbles:
    '<circle cx="13" cy="13" r="10"/><circle class="soft" cx="34" cy="13" r="10"/><circle cx="54" cy="13" r="8"/><circle cx="24" cy="31" r="10"/><path class="line" style="stroke-width:3.5;stroke-dasharray:1 7" d="M32 52L43 32"/><circle cx="31" cy="55" r="8"/>',
  maze: '<path class="line" style="stroke-width:5" d="M5 14V5h54v54H5V26M18 5v22h14M18 40v19M31 14h15v13M31 40h15v19M59 27H46M31 40V27"/><circle class="soft" cx="11" cy="20" r="4.5"/>',
  ships:
    '<path d="M6 36h52l-7 15H13z"/><path class="soft" d="M18 22h22v11H18zM26 9h7v10h-7z"/><path class="line" style="stroke-width:4" d="M4 58q7-5 14 0t14 0 14 0 14 0"/>',
  four: '<rect x="3" y="8" width="58" height="48" rx="7"/><g class="dots"><circle cx="16" cy="22" r="5"/><circle cx="32" cy="22" r="5"/><circle cx="48" cy="22" r="5"/><circle cx="48" cy="42" r="5"/></g><g class="soft"><circle cx="16" cy="42" r="5"/></g><path class="cut" d="M29 39l6 6M35 39l-6 6"/>',
  hanoi:
    '<rect x="29" y="5" width="6" height="50" rx="3"/><rect class="soft" x="20" y="20" width="24" height="9" rx="4.5"/><rect x="13" y="31" width="38" height="9" rx="4.5"/><rect class="soft" x="7" y="42" width="50" height="9" rx="4.5"/><rect x="2" y="54" width="60" height="6" rx="3"/>',
  riddle:
    '<path d="M16 10l13 12v14H3V22zM48 10l13 12v14H35V22z"/><path class="dots" d="M12 25h8v11h-8z"/><path class="cut" d="M44 25c0-5 8-5 8 0 0 3-4 3-4 6M48 34.500v.5"/><g class="soft"><rect x="4" y="43" width="56" height="6" rx="3"/><rect x="4" y="54" width="38" height="6" rx="3"/></g>',
  shade:
    '<path d="M31 4v36A18 18 0 0 1 31 4z"/><path class="soft" d="M34 4a18 18 0 0 1 0 36z"/><path class="line" style="stroke-width:4" d="M6 47h52M6 58h52"/><circle cx="43" cy="47" r="5.500"/><circle cx="19" cy="58" r="5.500"/>',
  tones:
    '<rect x="3" y="12" width="27" height="40" rx="5"/><rect class="soft" x="34" y="12" width="27" height="40" rx="5"/><path class="cut" d="M10 28v8M16.500 23v18M23 28v8M41 28v8M47.500 23v18M54 28v8"/>',
  cards:
    '<rect class="soft" x="22" y="4" width="20" height="28" rx="4"/><rect x="9" y="16" width="20" height="28" rx="4"/><rect x="35" y="16" width="20" height="28" rx="4"/><path class="cut" d="M32 30h0"/><rect class="soft" x="22" y="40" width="20" height="20" rx="4"/>',
  golf: '<path class="soft" d="M4 50c8-10 48-10 56 0-8 12-48 12-56 0z"/><path class="line" d="M34 50V8"/><path d="M34 6l22 9-22 9z"/><circle class="dots" cx="17" cy="48" r="6"/>',
  // The topics.
  't-world':
    '<circle cx="32" cy="32" r="28"/><path class="cut" d="M4 32h56M32 4c-17 16-17 40 0 56M32 4c17 16 17 40 0 56"/>',
  't-tech':
    '<rect x="4" y="7" width="56" height="40" rx="6"/><path d="M24 47h16l3 11H21z"/><path class="cut" d="M23 19l-8 8 8 8M41 19l8 8-8 8M35 17l-6 20"/>',
  't-gym':
    '<rect x="14" y="28" width="36" height="8"/><rect x="12" y="13" width="10" height="38" rx="4"/><rect x="42" y="13" width="10" height="38" rx="4"/><rect class="soft" x="3" y="20" width="8" height="24" rx="3.5"/><rect class="soft" x="53" y="20" width="8" height="24" rx="3.5"/>',
  't-films':
    '<rect x="6" y="28" width="52" height="30" rx="5"/><path d="M4 16L53 4l3 10L7 26z"/><path class="cut" d="M16 13l7 9M30 9l7 9M44 6l7 9"/><path class="dots" d="M27 35l13 8-13 8z"/>',
  't-series':
    '<rect x="4" y="17" width="56" height="39" rx="7"/><path class="line" style="stroke-width:4.5" d="M20 5l12 12L44 5"/><path class="dots" d="M26 26l17 10.5-17 10.5z"/>',
  't-music':
    '<path class="line" d="M9 40v-6a23 23 0 0 1 46 0v6"/><rect x="4" y="36" width="15" height="23" rx="6"/><rect x="45" y="36" width="15" height="23" rx="6"/>',
  't-food':
    '<path d="M11 4h4v16h4V4h4v16h4V4h4v19c0 5-3 8-6 9v24a4 4 0 0 1-8 0V32c-3-1-6-4-6-9z"/><path class="soft" d="M42 4c9 2 12 13 12 30h-5v22a4 4 0 0 1-7 0z"/>',
  't-nature':
    '<ellipse cx="11" cy="29" rx="7" ry="9"/><ellipse cx="24" cy="14" rx="7" ry="10"/><ellipse cx="40" cy="14" rx="7" ry="10"/><ellipse cx="53" cy="29" rx="7" ry="9"/><path d="M32 29c9 0 19 13 19 22 0 11-12 6-19 6s-19 5-19-6c0-9 10-22 19-22z"/>',
  't-sport':
    '<circle cx="32" cy="32" r="28"/><path class="dots" d="M32 21l11 8-4 12H25l-4-12z"/><path class="cut" d="M32 21V8M43 29l12-5M39 41l8 11M25 41l-8 11M21 29L9 24"/>',
  't-books':
    '<path d="M30 14C22 8 12 7 3 10v44c9-3 19-2 27 4z"/><path class="soft" d="M34 14c8-6 18-7 27-4v44c-9-3-19-2-27 4z"/>',
  't-science':
    '<circle cx="32" cy="32" r="17"/><ellipse class="line" style="stroke-width:4.5" cx="32" cy="32" rx="29" ry="9" transform="rotate(-24 32 32)"/><circle class="soft" cx="53" cy="54" r="3.5"/><circle class="soft" cx="10" cy="10" r="3.5"/>',
  't-history':
    '<path d="M32 4l27 15v6H5v-6z"/><path class="soft" d="M11 28h8v22h-8zM28 28h8v22h-8zM45 28h8v22h-8z"/><rect x="5" y="52" width="54" height="8" rx="2"/>',
  't-travel':
    '<path class="line" style="stroke-width:5" d="M23 19v-7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7"/><rect x="4" y="18" width="56" height="39" rx="7"/><path class="cut" d="M17 18v39M47 18v39"/>',
  't-cars':
    '<circle cx="32" cy="32" r="28"/><path class="dots" d="M12 27a21 21 0 0 1 40 0c-13-4-27-4-40 0zM11 34c9 0 14 6 15 18a21 21 0 0 1-15-18zM53 34c-9 0-14 6-15 18a21 21 0 0 0 15-18z"/>',
  't-home':
    '<path d="M32 5L3 31h8v27h42V31h8z"/><path class="dots" d="M26 58V40h12v18z"/><circle class="dots" cx="32" cy="27" r="4.5"/>',
  't-fashion': '<path d="M21 6c4 7 18 7 22 0l18 10-7 15-8-3v31H18V28l-8 3L3 16z"/>',
  't-cartoons':
    '<path d="M5 59V22h7v6h6v-6h7v11h14V22h7v6h6v-6h7v37H39V47a7 7 0 0 0-14 0v12z"/><path class="soft" d="M14 20V4l12 5-9 4v7zM47 20V4l12 5-9 4v7z"/>',
  't-myths':
    '<path d="M28 61V38C13 37 7 28 7 12l5-8 5 8c0 9 3 14 11 16V11l4-8 4 8v17c8-2 11-7 11-16l5-8 5 8c0 16-6 25-21 26v23z"/>',
  't-kids':
    '<circle cx="14" cy="16" r="9"/><circle cx="50" cy="16" r="9"/><circle cx="32" cy="34" r="25"/><g class="dots"><circle cx="23" cy="29" r="4"/><circle cx="41" cy="29" r="4"/><ellipse cx="32" cy="43" rx="11" ry="9"/></g><ellipse cx="32" cy="40" rx="4.5" ry="3.5"/>',
  't-christmas':
    '<path d="M32 3l15 17h-7l12 14h-8l15 16H5l15-16h-8l12-14h-7z"/><rect class="soft" x="27" y="52" width="10" height="9" rx="2"/><g class="dots"><circle cx="31" cy="19" r="2.5"/><circle cx="37" cy="30" r="2.5"/><circle cx="25" cy="41" r="2.5"/><circle cx="42" cy="44" r="2.5"/></g>',
};
export const icon = (k: string) => {
  const e = h('span', { className: 'ico' });
  e.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[k]}</svg>`;
  return e;
};
// The icon of a game as this gift shows it, and of a topic. Each group of games has its own colour, see style.css.
const small = (k: string) => {
  const e = h('span', { className: 'ic' });
  e.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[k]}</svg>`;
  return e;
};
export const gameIcon = (id: GameId, gift: Pick<Gift, 'topics' | 'theme'>) => {
  const own = `${id}-${lookOf(id, gift)}`,
    e = small(own in ICON ? own : id === 'tunes' ? 'note' : id);
  e.dataset.group = groupOf(id)!;
  return e;
};
export const topicIcon = (id: string) =>
  small(({ general: 'star', gaming: 'pad' } as Record<string, string>)[id] || 't-' + id);
export const star = () => small('star').firstChild as SVGElement;
