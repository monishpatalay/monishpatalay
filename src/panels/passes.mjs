// One boarding pass per pinned repository.
import { at, page, path, r, random, range, rect, text } from '../svg.mjs';

const [W, H, STUB] = [415, 176, 92];
const GUTTER = 8; // clear space between rows of passes
const LIVERIES = [['#d3432a', '#fff'], ['#0b736e', '#fff'], ['#f2b632', '#1b1a1f'], ['#2a56b8', '#fff'], ['#8a336e', '#fff'], ['#33693f', '#fff']];
const PLANE = 'M12 0C12 -1.5 10 -2 8 -2H3L-3 -9H-5.5L-2.5 -2H-7L-9 -4.5H-11L-9.8 0L-11 4.5H-9L-7 2H-2.5L-5.5 9H-3L3 2H8C10 2 12 1.5 12 0Z';
const PAPER = '#fbf6e9';
const INKS = { main: '#1b1a1f', soft: '#625c52' };

export const slug = (pin) => `pass-${pin.nameWithOwner.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
const pretty = (name) => (name.replace(/-App$/i, '').split('-').filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1)).join(' ') || name);
const host = (url) => { try { return new URL(url).host; } catch { return ''; } };

export function wrap(value, max, lines) {
  const words = value.split(/\s+/).map((word) => (word.length > max ? `${word.slice(0, max - 1)}…` : word));
  const out = words.slice(1).reduce((acc, word) => {
    const next = `${acc.at(-1)} ${word}`.trim();
    return next.length <= max ? [...acc.slice(0, -1), next] : [...acc, word];
  }, [words[0]]);
  return out.length <= lines ? out : [...out.slice(0, lines - 1), `${out[lines - 1].slice(0, max - 1)}…`];
}

function barcode(seed, x, y, w, h) {
  const rnd = random(seed);
  const bars = range(30).map(() => 1 + Math.floor(rnd() * 3));
  const unit = h / bars.reduce((a, b) => a + b, 0);
  let cursor = y; // running position
  return bars.map((bar, i) => { const top = cursor; cursor += bar * unit; return i % 2 ? '' : rect(x, top, w, bar * unit, INKS.main); }).join('');
}

function pass(pin, i, profile) {
  const [livery, ink] = LIVERIES[i % LIVERIES.length];
  const codeshare = pin.owner.login !== profile.login;
  const name = pretty(pin.name);
  const code = name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
  const blurb = profile.projects[pin.name] ?? pin.description ?? '';
  const gate = host(pin.homepageUrl ?? '');
  const cut = W - STUB;
  const shrink = (value, size, width) => Math.min(size, width / (value.length * 0.375)); // 0.375em: average condensed letter
  const small = (x, label, value, width) => text(x, 143, 11, INKS.soft, label, { font: 'body' }) + text(x, 162, shrink(value, 17, width), INKS.main, value);
  return page({
    w: W, h: H + GUTTER, fonts: ['cond', 'body'],
    title: `${name}${codeshare ? `, contributed to ${pin.nameWithOwner}` : ''}. ${blurb}. ${pin.primaryLanguage?.name ?? ''}${gate ? `, live at ${gate}` : ''}.`,
    css: `@keyframes fly{0%{transform:translateX(0)}70%,100%{transform:translateX(40px)}}.fly{animation:fly 6s ${r(i * 0.7)}s ease-in-out infinite}`,
    defs: `<clipPath id="card"><path d="M10 0H${cut - 8}A8 8 0 0 0 ${cut + 8} 0H${W - 10}Q${W} 0 ${W} 10V${H - 10}Q${W} ${H} ${W - 10} ${H}H${cut + 8}A8 8 0 0 0 ${cut - 8} ${H}H10Q0 ${H} 0 ${H - 10}V10Q0 0 10 0Z"/></clipPath>`,
    body: `<g clip-path="url(#card)">${rect(0, 0, W, H, PAPER)}${rect(0, 0, W, 34, livery)}
${text(18, 24, 18, ink, codeshare ? 'CODESHARE FLIGHT' : 'BOARDING PASS', { spacing: 1 })}
${text(cut - 114, 23, 16, ink, profile.initials, { anchor: 'end' })}${path(`M${cut - 108} 17H${cut - 46}`, 'none', `stroke="${ink}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".7"`)}<g class="fly">${at(cut - 98, 17, path(PLANE, ink))}</g>${text(cut - 36, 23, 16, ink, code)}
${text(18, 68, shrink(name, 29, cut - 30), INKS.main, name)}
${wrap(blurb, 44, 2).map((l, k) => text(18, 91 + k * 18, 14.2, INKS.soft, l, { font: 'body' })).join('')}
${small(18, 'Class', pin.primaryLanguage?.name ?? 'Mixed', 104)}${gate ? small(134, 'Gate', gate, cut - 144) : ''}
${path(`M${cut} 12V${H - 12}`, 'none', `stroke="${INKS.soft}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"`)}
${barcode(pin.name, cut + 18, 46, 30, 116)}<g transform="translate(${W - 13} ${H - 14}) rotate(-90)">${text(0, 0, 32, livery === '#f2b632' ? '#8a5a00' : livery, code, { spacing: 2 })}</g>
</g>`,
  });
}

export const passes = (data, profile) => Object.fromEntries(data.pinned.map((pin, i) => [slug(pin), pass(pin, i, profile)]));
