// Tech stack as stickers on a travel trunk, riding the baggage belt.
import { at, circle, page, path, r, random, range, rect, text } from '../svg.mjs';

const stroke = (d, colour, width = 2) => path(d, 'none', `stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`);
const bolt = (c) => path('M3 -13L-8 3H-1L-3 13L8 -3H1Z', c);
const MARKS = {
  atom: (c) => range(3).map((i) => `<ellipse rx="13" ry="5" fill="none" stroke="${c}" stroke-width="1.8" transform="rotate(${i * 60})"/>`).join('') + circle(0, 0, 2.4, c),
  waves: (c) => stroke('M-12 -1C-9 -9 -4 -8 0 -4S9 -2 12 -8M-12 8C-9 0 -4 1 0 5S9 7 12 1', c, 3.2),
  bolt,
  triangle: (c) => path('M0 -11L13 11H-13Z', c),
  wire: (c) => stroke('M-12 -10L12 -4L-5 12ZM-3.5 1L3.5 4L0 -7Z', c, 1.8),
  hexagon: (c) => stroke('M0 -12L10.5 -6V6L0 12L-10.5 6V-6Z', c, 3),
  leaf: (c) => path('M0 -14C10 -3 8 7 1 11V14H-1V11C-8 7 -10 -3 0 -14Z', c),
  stack: (c) => range(3).map((i) => stroke(`M-12 ${i * 6 - 6}L0 ${i * 6 - 1}L12 ${i * 6 - 6}`, c, 3)).join(''),
  nodes: (c) => stroke('M-4 -10V10M-4 0L7 -7M-4 0L7 7', c) + [[-4, -10], [-4, 10], [-4, 0], [8, -7], [8, 7]].map(([x, y]) => circle(x, y, 3.2, c)).join(''),
  flame: (c) => stroke('M0 -13L-8 -4A11 11 0 1 0 8 -4', c, 3) + circle(4.5, -7, 1.9, c),
  boxes: (c) => [[-11, 0], [-4, 0], [3, 0], [-4, -7], [3, -7], [3, -14]].map(([x, y]) => rect(x, y, 6, 6, c)).join('') + path('M-14 7H14C12 14 4 15 -2 15C-9 15 -13 12 -14 7Z', c),
};

// [shape, background, ink, mark]. A tech missing here gets a plain luggage label.
const STICKERS = {
  TypeScript: ['tile', '#3178c6', '#fff', 'TS'], Python: ['pill', '#ffd43b', '#1f4e79'], JavaScript: ['tile', '#f7df1e', '#16161a', 'JS'], SQL: ['round', '#e8e1cf', '#2a2536'],
  React: ['pill', '#20232a', '#61dafb', 'atom'], 'Next.js': ['round', '#ffffff', '#0b0b0b'], 'Tailwind CSS': ['ticket', '#0f1b33', '#38bdf8', 'waves'], Vite: ['shield', '#5b50e8', '#ffd62e', 'bolt'], 'Three.js': ['pill', '#f2f2f0', '#17171a', 'wire'], GSAP: ['pennant', '#0ae448', '#0e100f'],
  'Node.js': ['pill', '#2f7d32', '#ffffff', 'hexagon'], Express: ['ticket', '#f3efe4', '#26262b'], FastAPI: ['ticket', '#04806a', '#ffffff', 'bolt'], PostgreSQL: ['pennant', '#2f5f8a', '#ffffff'], Supabase: ['pill', '#1c1c1e', '#3ecf8e', 'bolt'], MongoDB: ['ticket', '#02303a', '#00ed64', 'leaf'], Redis: ['pill', '#c9281d', '#ffffff', 'stack'], Kafka: ['pill', '#ffffff', '#231f20', 'nodes'],
  PyTorch: ['ticket', '#d9401f', '#ffffff', 'flame'], TensorFlow: ['pennant', '#ff9a1f', '#2a1a05'], 'scikit-learn': ['pill', '#fff7ec', '#c25a00'], FAISS: ['round', '#1d3f94', '#ffffff'], LightGBM: ['pill', '#0c5a4a', '#d9ff77', 'leaf'], MediaPipe: ['ticket', '#00798a', '#ffffff'], OpenAI: ['pill', '#101012', '#ffffff'],
  Docker: ['pill', '#1b74c4', '#ffffff', 'boxes'], Vercel: ['pennant', '#0a0a0a', '#ffffff', 'triangle'], Playwright: ['ticket', '#274038', '#7be58f'],
};
const H = 46;
const FONT = 23;

const OUTLINES = {
  pill: (w) => `M${-w / 2 + 12} ${-H / 2}H${w / 2 - 12}Q${w / 2} ${-H / 2} ${w / 2} ${-H / 2 + 12}V${H / 2 - 12}Q${w / 2} ${H / 2} ${w / 2 - 12} ${H / 2}H${-w / 2 + 12}Q${-w / 2} ${H / 2} ${-w / 2} ${H / 2 - 12}V${-H / 2 + 12}Q${-w / 2} ${-H / 2} ${-w / 2 + 12} ${-H / 2}Z`,
  ticket: (w) => `M${-w / 2} ${-H / 2}H${w / 2}V-7A7 7 0 0 0 ${w / 2} 7V${H / 2}H${-w / 2}V7A7 7 0 0 0 ${-w / 2} -7Z`,
  pennant: (w) => `M${-w / 2} ${-H / 2}H${w / 2}L${w / 2 - 13} 0L${w / 2} ${H / 2}H${-w / 2}Z`,
  round: () => 'M-31 0A31 31 0 1 1 31 0A31 31 0 1 1 -31 0Z',
  tile: () => 'M-29 -29H29V29H-29Z',
  shield: (w) => `M${-w / 2} ${-H / 2 - 3}H${w / 2}V8L0 ${H / 2 + 8}L${-w / 2} 8Z`,
};

function measure(name) {
  const [shape = 'pill', bg = '#f3ead2', ink = '#2a2536', mark] = STICKERS[name] ?? [];
  const label = name.length * FONT * 0.44;
  const width = { round: 62, tile: 58 }[shape] ?? label + (MARKS[mark] ? 32 : 0) + (shape === 'pennant' ? 40 : 28);
  return { name, shape, bg, ink, mark, width };
}

function sticker({ name, shape, bg, ink, mark, width }) {
  const d = OUTLINES[shape](width);
  const face = path(d, 'rgba(0,0,0,.35)', 'transform="translate(1.5 3)"') + path(d, bg, 'stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"');
  if (shape === 'tile') return face + text(24, 22, 33, ink, mark, { anchor: 'end' }) + text(-24, -14, 11, ink, name);
  if (shape === 'round') return face + circle(0, 0, 26, 'none', `stroke="${ink}" stroke-width="1.4"`) + text(0, 6.5, name.length > 5 ? 17 : 19, ink, name, { anchor: 'middle' });
  const nudge = shape === 'pennant' ? -5 : 0;
  if (!MARKS[mark]) return face + text(nudge, 8, FONT, ink, name, { anchor: 'middle' });
  return face + at(-width / 2 + 25, 0, MARKS[mark](ink)) + text(16 + nudge, 8, FONT, ink, name, { anchor: 'middle' });
}

// Fills rows left to right, then spreads the slack so both edges line up.
export function flow(items, width, gap) {
  const rows = items.reduce((acc, item) => {
    const last = acc.at(-1);
    const used = last.reduce((sum, it) => sum + it.width + gap, 0);
    return used + item.width <= width ? [...acc.slice(0, -1), [...last, item]] : [...acc, [item]];
  }, [[]]);
  return rows.map((row) => {
    const slack = width - row.reduce((sum, it) => sum + it.width, 0);
    const space = slack / (row.length + 1);
    let x = space; // running cursor
    return row.map((item) => { const centre = x + item.width / 2; x += item.width + space; return { ...item, x: centre }; });
  });
}

function shell(x, y, w, h) {
  const corner = (cx, cy, turn) => at(cx, cy, `${path('M0 0H34Q30 30 0 34Z', '#c9a24a')}${circle(9, 9, 2.4, '#7a5a1c')}${circle(22, 8, 1.8, '#7a5a1c')}${circle(8, 22, 1.8, '#7a5a1c')}`, ` rotate(${turn})`);
  const latch = (cx) => rect(cx - 13, y - 5, 26, 17, '#c9a24a', 'rx="3"') + rect(cx - 5, y + 1, 10, 6, '#7a5a1c', 'rx="1.5"');
  const mid = x + w / 2;
  return `${path(`M${mid - 48} ${y}V${y - 13}Q${mid - 48} ${y - 23} ${mid - 38} ${y - 23}H${mid + 38}Q${mid + 48} ${y - 23} ${mid + 48} ${y - 13}V${y}`, 'none', 'stroke="#5a2f1c" stroke-width="10"')}
${rect(x, y, w, h, 'url(#hide)', 'rx="16"')}${rect(x + 8, y + 8, w - 16, h - 16, 'none', 'rx="11" stroke="#e0b98a" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="7 5"')}
${corner(x, y, 0)}${corner(x + w, y, 90)}${corner(x + w, y + h, 180)}${corner(x, y + h, 270)}${latch(mid - 90)}${latch(mid + 90)}`;
}

export function trunk(profile, narrow) {
  const names = Object.values(profile.tech).flat();
  const w = narrow ? 540 : 840;
  const [side, top, pitch] = narrow ? [14, 28, 65] : [28, 28, 66];
  const inner = w - side * 2 - 44;
  const rows = flow(names.map(measure), inner, 7);
  const trunkH = rows.length * pitch + 34;
  const beltY = top + trunkH;
  const h = beltY + 40;
  const rnd = random('stickers');
  const stickers = rows.map((row, j) => row.map((item) => at(side + 22 + item.x, top + 18 + pitch * (j + 0.5) + (rnd() - 0.5) * 8, sticker(item), ` rotate(${r((rnd() - 0.5) * 11)})`)).join('')).join('');
  const slats = range(Math.ceil(w / 40) + 2).map((i) => path(`M${i * 40 - 40} ${beltY - 4}h36l-6 22h-36z`, i % 2 ? '#34363d' : '#3c3f47')).join('');
  return page({
    w, h, fonts: ['cond'],
    title: `Tech stack: ${Object.entries(profile.tech).map(([group, list]) => `${group}: ${list.join(', ')}`).join('. ')}.`,
    css: '@keyframes belt{to{transform:translateX(80px)}}.belt{animation:belt 5s linear infinite}@keyframes ride{0%,100%{transform:translateY(0)}48%{transform:translateY(-1.6px)}52%{transform:translateY(.6px)}}.ride{animation:ride 2.5s ease-in-out infinite}',
    defs: `<linearGradient id="hide" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9a5530"/><stop offset="1" stop-color="#6b3419"/></linearGradient><clipPath id="beltclip">${rect(0, beltY - 4, w, 24, '#000', 'rx="6"')}</clipPath>`,
    body: `${rect(0, beltY - 4, w, 40, '#202228', 'rx="8"')}<g clip-path="url(#beltclip)"><g class="belt">${at(-80, 0, slats)}${at(w - 80, 0, slats)}</g></g>
${range(Math.floor(w / 56)).map((i) => circle(28 + i * 56, beltY + 28, 4, '#5a5d67')).join('')}<g class="ride">${shell(side, top, w - side * 2, trunkH)}${stickers}</g>`,
  });
}
