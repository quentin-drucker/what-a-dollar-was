// One icon family: 24-unit grid, 1.75 line, round caps and joins, solid only where something plays.
const line = d => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  prev: line('<path d="M14.5 6 8.500 12l6 6"/>'), next: line('<path d="M9.500 6l6 6-6 6"/>'),
  sound: line('<path d="M4 9.750v4.500h3.250L12 18.250V5.750L7.250 9.750z"/><path class="waves" d="M15.250 9.250a4 4 0 0 1 0 5.500M17.900 6.750a7.500 7.500 0 0 1 0 10.500"/><path class="cut" d="m15.750 9.750 4.500 4.500m0-4.500-4.500 4.500"/>'),
  book: line('<path d="M12 6.750C10.250 5.500 7.500 5 4 5.250v12.500c3.500-.25 6.250.25 8 1.500 1.750-1.250 4.500-1.750 8-1.500V5.250c-3.500-.25-6.250.25-8 1.500zm0 0v12.500"/>'),
  reset: line('<path d="M5 12a7.250 7.250 0 1 0 2.300-5.300L4.750 9.100"/><path d="M4.750 4.750v4.350h4.350"/>'),
  play: line('<path class="go solid" d="M8.250 6v12l9.750-6z"/><path class="stop" d="M9 6.500v11M15 6.500v11"/>'),
};

// The seal of each era: a Treasury-style toothed ring around what stood behind the money.
const teeth = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2, r = i % 2 ? 21.300 : 23.500; return `${(24 + Math.sin(a) * r).toFixed(2)} ${(24 - Math.cos(a) * r).toFixed(2)}`; }).join('L');
const star = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, r = i % 2 ? 4 : 9.800; return `${(24 + Math.sin(a) * r).toFixed(2)} ${(24.700 - Math.cos(a) * r).toFixed(2)}`; }).join('L');
const EMBLEM = {
  gold: '<path d="M18.700 17h10.600l1.700 6.200H17zM11.700 25h10.600l1.700 6.200H10zM25.700 25h10.600l1.700 6.200H24z"/>', // three bars
  silver: `<path d="M${star}z"/>`, // the star of the silver dollar
  trust: '<path fill-rule="evenodd" d="M24 13a5.700 5.700 0 0 1 1.700 11.100v2.100h3.300v2.800h-3.300v1.600h4.300v2.900h-4.300v2h-3.400V24.100A5.700 5.700 0 0 1 24 13zm0 3.200a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/>', // the key on the Treasury seal
};
export const sealOf = era => `<svg viewBox="0 0 48 48" aria-hidden="true"><path class="teeth" d="M${teeth}z"/><circle class="ring" cx="24" cy="24" r="17.800"/><g class="emblem">${EMBLEM[era]}</g></svg>`;
