// Tech stack: one constellation per group, one star per technology.
import { INK, at, line, page, path, r, random, text } from '../svg.mjs';

const WIDE = { w: 840, perRow: 10, perLine: 10, pad: 26, lineH: 112, top: 24 };
const PHONE = { w: 400, perRow: 1, perLine: 4, pad: 14, lineH: 104, top: 24 };
const SWING = 19; // stars alternate this far above and below the line, so neighbours' names never meet

// Whole groups share a row while they fit; at least one group always goes in.
export function pack(groups, perRow) {
  return groups.reduce((rows, group) => {
    const last = rows.at(-1);
    const used = last?.reduce((n, [, items]) => n + items.length, 0) ?? Infinity;
    return used + group[1].length <= perRow ? [...rows.slice(0, -1), [...last, group]] : [...rows, [group]];
  }, []);
}

const chunk = (items, size) => items.length > size ? [items.slice(0, size), ...chunk(items.slice(size), size)] : [items];
const sparkle = (x, y, s) => path(`M${r(x)} ${r(y - s)}Q${r(x)} ${r(y)} ${r(x + s)} ${r(y)}Q${r(x)} ${r(y)} ${r(x)} ${r(y + s)}Q${r(x)} ${r(y)} ${r(x - s)} ${r(y)}Q${r(x)} ${r(y)} ${r(x)} ${r(y - s)}`, '#fff6d8', 'stroke="#fff6d8" stroke-width="1.5"');

function constellation([name, items], left, width, { perLine, lineH }) {
  const rnd = random(name);
  const lines = chunk(items, perLine);
  const columns = lines.length > 1 ? perLine : items.length;
  const stars = lines.flatMap((row, j) => row.map((label, i) => {
    const low = i % 2;
    return { label, low, starts: i === 0, x: left + (width / columns) * (i + 0.5), y: 86 + j * lineH + (low ? SWING : -SWING) + rnd() * 8 - 4, size: 8 + rnd() * 4 };
  }));
  const thread = line(stars.map((s) => `${s.starts ? 'M' : 'L'}${r(s.x)} ${r(s.y)}`).join(''), INK.brass, 1.2, 'pathLength="1" class="thread" opacity=".7"');
  return `${thread}${stars.map((s, i) => `<g class="star" style="animation-delay:-${(i * 0.7).toFixed(1)}s">${sparkle(s.x, s.y, s.size)}</g>${text(s.x, s.y + (s.low ? 27 : -15), 16, INK.ivory, s.label, { font: 'body', anchor: 'middle' })}`).join('')}`;
}

export function constellations(_, profile, narrow) {
  const layout = narrow ? PHONE : WIDE;
  const { w, pad, top, lineH, perLine, perRow } = layout;
  const groups = Object.entries(profile.tech);
  let y = top;
  const body = pack(groups, perRow).map((row) => {
    const total = row.reduce((n, [, items]) => n + items.length, 0);
    const start = y;
    y += Math.max(...row.map(([, items]) => Math.ceil(items.length / perLine))) * lineH + 44;
    let left = pad;
    return at(0, start, row.map((group) => {
      const width = ((w - pad * 2) * (narrow ? 1 : group[1].length)) / (narrow ? 1 : total);
      const drawn = text(left + 8, 16, 21, INK.brass, group[0], { font: 'italic' }) + constellation(group, left, width, layout);
      left += width;
      return drawn;
    }).join(''));
  }).join('');
  return page({
    w, h: y, title: `Tech stack. ${groups.map(([name, items]) => `${name}: ${items.join(', ')}`).join('. ')}.`,
    css: '@keyframes glow{50%{opacity:.5}}.star{animation:glow 5s ease-in-out infinite}.thread{stroke-dasharray:1}@keyframes draw{from{stroke-dashoffset:1}}.thread{animation:draw 2.6s ease-out}',
    body,
  });
}
