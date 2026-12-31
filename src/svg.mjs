// Shared drawing kit: page shell, fonts, colours, small shapes and the starfield.
import { readFileSync } from 'node:fs';

const fontFace = (name) => {
  const data = readFileSync(new URL(`./fonts/${name}.woff2`, import.meta.url)).toString('base64');
  return `@font-face{font-family:${name};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
};
// The dark outline keeps background stars from landing inside a word.
const FONT_RULES = 'text{paint-order:stroke;stroke:#0f1639;stroke-width:6px;stroke-linejoin:round}.roman{font-family:roman,Georgia,serif}.italic{font-family:italic,Georgia,serif}.body{font-family:body,Helvetica,sans-serif}';

export const INK = { ivory: '#f6eedb', dim: '#b3bad8', brass: '#e8c57c', line: '#36417a' };

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]);
export const r = (n) => Number(n.toFixed(2));
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;
export const fit = (s, max) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
// Shrinks long text to the width it has; 0.5em is a generous average letter for these fonts.
export const shrink = (value, size, width) => Math.min(size, width / (Math.max(value.length, 1) * 0.5));

// Stable "random" numbers, so an unchanged day builds byte-identical files.
export function random(seed) {
  let a = [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rect = (x, y, w, h, fill, extra = '') => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}" ${extra}/>`;
export const circle = (x, y, radius, fill, extra = '') => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(radius)}" fill="${fill}" ${extra}/>`;
export const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, colour, width = 1, extra = '') => path(d, 'none', `stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
export const at = (x, y, body) => `<g transform="translate(${r(x)} ${r(y)})">${body}</g>`;
export function text(x, y, size, fill, value, { font = 'roman', anchor = 'start' } = {}) {
  return `<text class="${font}" x="${r(x)}" y="${r(y)}" font-size="${r(size)}" fill="${fill}"${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}>${esc(value)}</text>`;
}

// Alternating long and short rays around a sun of this radius.
export const sunRays = (radius, count, reach) => line(range(count).map((i) => {
  const angle = (i * 2 * Math.PI) / count;
  const [from, to] = [radius + reach * 0.35, radius + reach * (i % 2 ? 0.65 : 1)];
  return `M${r(Math.cos(angle) * from)} ${r(Math.sin(angle) * from)}L${r(Math.cos(angle) * to)} ${r(Math.sin(angle) * to)}`;
}).join(''), '#ffc861', 1.6);

export const SUN_DEFS = `<radialGradient id="sun" cx=".42" cy=".36" r=".72"><stop stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffc552"/><stop offset="1" stop-color="#f0842a"/></radialGradient>
<radialGradient id="corona"><stop offset=".3" stop-color="#ffb443" stop-opacity=".62"/><stop offset=".6" stop-color="#f2762e" stop-opacity=".2"/><stop offset="1" stop-color="#f2762e" stop-opacity="0"/></radialGradient>`;
const SKY_DEFS = '<radialGradient id="space" cx=".5" cy=".42" r=".85"><stop stop-color="#18204c"/><stop offset=".55" stop-color="#0c1230"/><stop offset="1" stop-color="#070b1d"/></radialGradient>';
const SKY_CSS = '@keyframes twinkle{0%,100%{opacity:1}50%{opacity:.2}}.tw{animation:twinkle 5s ease-in-out infinite}';

// Deep sky with a scatter of stars, a few of which twinkle.
function sky(w, h, seed) {
  const rnd = random(seed);
  const stars = (n, width, extra) => line(range(n).map(() => `M${r(rnd() * w)} ${r(rnd() * h)}h0`).join(''), '#fff', width, extra);
  const n = Math.round((w * h) / 4200);
  return `${rect(0, 0, w, h, 'url(#space)')}${stars(n, 1, 'opacity=".45"')}${stars(Math.round(n / 3), 1.7, 'opacity=".7"')}${[0, 1.7, 3.3].map((d) => stars(4, 2.4, `class="tw" style="animation-delay:-${d}s"`)).join('')}`;
}

// One panel: rounded night sky with `body` on top. `gap` leaves clear space underneath.
export function page({ w, h, gap = 0, title, css = '', defs = '', body }) {
  const fonts = ['roman', 'italic', 'body'].filter((name) => name === 'roman' || body.includes(`class="${name}"`));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h + gap}" width="${w}" height="${h + gap}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${fonts.map(fontFace).join('')}${FONT_RULES}${SKY_CSS}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs>${SKY_DEFS}${defs}<clipPath id="edge">${rect(0, 0, w, h, '#000', 'rx="14"')}</clipPath></defs>
<g clip-path="url(#edge)">${sky(w, h, title.split(/[^A-Za-z ]/)[0])}
${body}</g>
${rect(0.5, 0.5, w - 1, h - 1, 'none', `rx="14" stroke="${INK.line}"`)}
</svg>
`;
}
