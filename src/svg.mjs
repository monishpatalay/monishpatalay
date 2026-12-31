// Shared drawing kit: page shell, fonts, small shapes and the split-flap cell.
import { readFileSync } from 'node:fs';

const FONT_FILES = { cond: 'condensed', body: 'body', mono: 'mono' };
const fontFace = (key) => {
  const data = readFileSync(new URL(`./fonts/${FONT_FILES[key]}.woff2`, import.meta.url)).toString('base64');
  return `@font-face{font-family:${key};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
};
const FONT_RULES = `.cond{font-family:cond,"Arial Narrow",sans-serif}.body{font-family:body,Helvetica,sans-serif}.mono{font-family:mono,Menlo,monospace}`;

export const INK = { yellow: '#ffcc1f', black: '#15161a', flap: '#23252c', glyph: '#f6f1e4', dim: '#a3a5ad', amber: '#ffb52e', green: '#63e08c' };

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]);
export const r = (n) => Number(n.toFixed(2));
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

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
export const at = (x, y, body, extra = '') => `<g transform="translate(${r(x)} ${r(y)})${extra}">${body}</g>`;
export function text(x, y, size, fill, value, { font = 'cond', anchor = 'start', spacing = 0, extra = '' } = {}) {
  return `<text class="${font}" x="${r(x)}" y="${r(y)}" font-size="${r(size)}" fill="${fill}"${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}${spacing ? ` letter-spacing="${spacing}"` : ''} ${extra}>${esc(value)}</text>`;
}
// Trims a label to what fits; condensed caps run about 0.47em wide, mono 0.6em.
export const fit = (value, width, size, em = 0.47) => {
  const max = Math.floor(width / (size * em));
  return value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;
};

export function page({ w, h, title, fonts, css = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${fonts.map(fontFace).join('')}${FONT_RULES}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs>${defs}</defs>
${body}
</svg>
`;
}

/*
 * Split-flap cells. A cell holds a list of faces and always rests on the first one.
 * Each change drops the old top half, then swings the new bottom half down over the old.
 * The first face is repeated at the end, so the loop restarts without a visible jump, and
 * with animation off (reduced motion, static previews) the cell simply shows its real value.
 * Faces are hidden outside their turn; stacked ones would bleed through the clip edges.
 */
const FLIP_SECONDS = 0.16;
const INSTANT = 0.001;
const [UP, FLAT] = ['transform:scaleY(1)', 'transform:scaleY(0)'];
const [SHOW, HIDE] = ['visibility:visible', 'visibility:hidden'];

export function flapDeck(name, { seconds, changes }) {
  const frames = (steps) => steps.map(([t, rule]) => `${Number(((t / seconds) * 100).toFixed(4))}%{${rule}}`).join('');
  const last = changes.length;
  const css = range(last + 1).map((i) => {
    const [arrive, leave] = [changes[i - 1], changes[i]];
    const top = [
      ...(i > 0 ? [[0, `${HIDE};${UP}`], [arrive, `${HIDE};${UP}`], [arrive + INSTANT, `${SHOW};${UP}`]] : [[0, `${SHOW};${UP}`]]),
      ...(i < last ? [[leave, `${SHOW};${UP}`], [leave + FLIP_SECONDS / 2, `${HIDE};${FLAT}`], [seconds, `${HIDE};${FLAT}`]] : [[seconds, `${SHOW};${UP}`]]),
    ];
    const bottom = [
      ...(i > 0 ? [[0, `${HIDE};${FLAT}`], [arrive + FLIP_SECONDS / 2, `${HIDE};${FLAT}`], [arrive + FLIP_SECONDS, `${SHOW};${UP}`]] : [[0, `${SHOW};${UP}`]]),
      ...(i < last ? [[leave + FLIP_SECONDS, `${SHOW};${UP}`], [leave + FLIP_SECONDS + INSTANT, `${HIDE};${UP}`], [seconds, `${HIDE};${UP}`]] : [[seconds, `${SHOW};${UP}`]]),
    ];
    return [['t', top], ['b', bottom]].map(([side, steps]) => {
      const id = `${name}${side}${i}`;
      return `@keyframes ${id}{${frames(steps)}}.${id}{${i > 0 ? `${HIDE};` : ''}animation:${id} ${seconds}s linear infinite}`;
    }).join('');
  }).join('');
  return { name, css, count: last };
}

const BIG_CELL = 36; // smaller cells skip the hinge gap: across small words it looks like strikethrough
export function flapSize(id, w, h) {
  const gap = h > BIG_CELL ? 0.6 : 0;
  return { id, w, h, defs: `<clipPath id="${id}t"><rect x="0" y="${r(-h / 2)}" width="${w}" height="${r(h / 2 - gap)}" rx="2"/></clipPath><clipPath id="${id}b"><rect x="0" y="${gap}" width="${w}" height="${r(h / 2 - gap)}" rx="2"/></clipPath>` };
}

// faces: strings, or { text, fill } objects; faces.length must equal deck.count.
export function flap(deck, size, x, y, faces, { font = size.h * 0.86, fill = INK.glyph, align = 'middle', delay = 0, tile = INK.flap } = {}) {
  const { w, h, id } = size;
  const tx = align === 'middle' ? w / 2 : h * 0.24;
  const half = (face, side) => {
    const { text: value, fill: ink = fill } = typeof face === 'string' ? { text: face } : face;
    const shade = side === 't' ? `<rect x="0" y="${-h / 2}" width="${w}" height="${h / 2}" fill="#fff" opacity=".05"/>` : '';
    const label = value === ' ' ? '' : `<text x="${r(tx)}" y="${r(font * 0.35)}" font-size="${r(font)}" fill="${ink}"${align === 'middle' ? ' text-anchor="middle"' : ''}>${esc(value)}</text>`;
    return `<g clip-path="url(#${id}${side})"><rect x="0" y="${-h / 2}" width="${w}" height="${h}" fill="${tile}"/>${shade}${label}</g>`;
  };
  const hinge = h > BIG_CELL ? rect(0, -1, w, 2, '#0b0c0f') : '';
  const wrap = (cls, body) => `<g class="${cls}"${delay ? ` style="animation-delay:${r(delay)}s"` : ''}>${body}</g>`;
  const loop = [...faces, faces[0]];
  const side = (key) => loop.map((face, i) => wrap(`${deck.name}${key}${i}`, half(face, key)));
  return at(x, y + h / 2, side('t').reverse().join('') + side('b').join('') + hinge);
}
