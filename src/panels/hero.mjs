// The departures hall: a split-flap board hung in front of the terminal windows.
import { INK, at, circle, flap, flapDeck, flapSize, page, path, r, random, range, rect, text } from '../svg.mjs';

const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';
const SKY = {
  day: { stops: ['#8fc4e8', '#c5e2f2', '#fbeed3'], hill: '#9dbccb', hill2: '#7fa3b3', field: '#8faa84', tarmac: '#6d747e', line: '#f4f1e6', floor: '#d8d3c7', floor2: '#c3bdae', frame: '#3b4048', ceil: '#2b2f36', body: '#ffffff', shade: '#c9d3dc', people: '#2b2f36', cloud: '#ffffff' },
  night: { stops: ['#0d1433', '#3a2c5e', '#f0793a'], hill: '#2a2145', hill2: '#1a1733', field: '#12142a', tarmac: '#0e1020', line: '#ffcc1f', floor: '#1b1c26', floor2: '#12131b', frame: '#07080d', ceil: '#07080d', body: '#d9dcec', shade: '#7f86a8', people: '#04050a', cloud: '#5a4478' },
};

// Side view, nose to the right, roughly 200 units long.
const plane = (c, livery) => `<g>
${path('M4 -6 L-10 -44 L12 -44 L38 -8Z', livery)}${path('M0 0 C2 -10 20 -13 40 -13 L158 -13 C182 -13 198 -4 200 3 C200 9 186 12 160 12 L46 12 C24 12 4 8 0 0Z', c.body)}
${path('M8 4 C60 9 150 9 198 5 C196 10 184 12 160 12 L46 12 C26 12 12 9 8 4Z', c.shade)}${path('M6 -2 L-14 -10 L-4 -11 L30 -3Z', c.shade)}
${range(17).map((i) => rect(48 + i * 7, -6, 3.4, 4.6, '#27324f', 'rx="1.4"')).join('')}${path('M180 -7 L190 -3 L178 -2Z', '#27324f')}
${path('M112 6 L62 34 L78 34 L140 6Z', c.shade)}${rect(92, 13, 24, 9, c.body, 'rx="4.5"')}${rect(92, 13, 6, 9, livery, 'rx="3"')}</g>`;

const tower = (c, night) => `${path('M-9 0 L-6 -78 L6 -78 L9 0Z', c.hill2)}${path('M-20 -98 L20 -98 L14 -78 L-14 -78Z', night ? INK.amber : '#dff1fb')}${rect(-22, -102, 44, 5, c.hill2)}${rect(-1, -122, 2, 20, c.hill2)}${circle(0, -123, 2.6, '#ff4d3d', 'class="blink"')}`;

const traveller = (fill) => `${circle(0, -58, 6.5, fill)}${path('M-9 -48 C-8 -52 8 -52 9 -48 L10 -24 L6 -24 L7 0 L1.5 0 L0 -20 L-1.5 0 L-7 0 L-6 -24 L-10 -24Z', fill)}${path('M10 -26 L18 -20 L18 -18 L9 -24Z', fill)}${rect(14, -20, 13, 20, fill, 'rx="2.5"')}${rect(17, -30, 1.6, 11, fill)}`;

const seats = (fill) => range(4).map((i) => path(`M${i * 24} -26 h18 v14 h2 v4 h-20z`, fill)).join('') + rect(-2, -8, 98, 3, fill) + rect(8, -6, 3, 6, fill) + rect(82, -6, 3, 6, fill);

function scene({ w, h, sill, narrow }, theme) {
  const c = SKY[theme];
  const night = theme === 'night';
  const horizon = sill - 58;
  const rnd = random('stars');
  const stars = night ? range(narrow ? 24 : 46).map(() => circle(rnd() * w, 20 + rnd() * (horizon - 90), 0.6 + rnd() * 0.8, '#fff', `opacity="${r(0.35 + rnd() * 0.5)}"`)).join('') : '';
  const clouds = [[0.12, 88, 1], [0.7, 66, 0.8]].map(([fx, dy, s]) => at(fx * w, horizon - dy, `<g opacity=".55">${path('M0 0 C-2 -12 16 -16 22 -9 C28 -22 52 -20 54 -7 C66 -12 78 -4 74 0Z', c.cloud)}</g>`, ` scale(${s})`)).join('');
  const lights = range(Math.ceil(w / 26)).map((i) => circle(i * 26 + 8, sill - 12, 1.7, night ? '#ffd97a' : c.line)).join('');
  const panes = narrow ? 3 : 6;
  const mullions = range(panes + 1).map((i) => rect((i * w) / panes - 4, 0, 8, sill, c.frame)).join('');
  return `${rect(0, 0, w, sill, 'url(#sky)')}${stars}${clouds}
${path(`M0 ${horizon} L0 ${horizon - 20} L${w * 0.16} ${horizon - 44} L${w * 0.3} ${horizon - 18} L${w * 0.46} ${horizon - 36} L${w * 0.63} ${horizon - 14} L${w * 0.82} ${horizon - 40} L${w} ${horizon - 16} V${horizon}Z`, c.hill)}
${path(`M0 ${horizon} L0 ${horizon - 8} L${w * 0.22} ${horizon - 20} L${w * 0.5} ${horizon - 6} L${w * 0.75} ${horizon - 18} L${w} ${horizon - 5} V${horizon}Z`, c.hill2)}
${rect(0, horizon, w, 18, c.field)}${rect(0, horizon + 18, w, 40, c.tarmac)}${at(w * 0.9, horizon + 2, tower(c, night), ' scale(.72)')}
<g class="takeoff">${at(0, horizon + 22, plane(c, INK.yellow), ` scale(${narrow ? 0.62 : 0.78})`)}</g>
${at(narrow ? 150 : 250, sill - 22, plane(c, '#e4502f'), narrow ? ' scale(-.8 .8)' : ' scale(-1.1 1.1)')}${lights}${mullions}${rect(0, sill, w, 7, c.frame)}${rect(0, sill + 7, w, h - sill - 7, 'url(#floor)')}
${at(w * (narrow ? 0.08 : 0.07), h - 18, seats(c.people), narrow ? ' scale(.9)' : ' scale(1.15)')}${at(w * 0.79, h - 12, traveller(c.people), narrow ? ' scale(1)' : ' scale(1.25)')}`;
}

function letterRow(deck, size, x, y, words, { gap, step, offset = 0, fill }) {
  const rnd = random(words[0]);
  const scrambled = words.length === 1;
  return [...words[0]].map((ch, i) => {
    if (scrambled && ch === ' ') return '';
    const faces = scrambled ? [ch, ...range(deck.count - 1).map(() => LETTERS[Math.floor(rnd() * LETTERS.length)])] : words.map((word) => word[i]);
    return flap(deck, size, x + i * (size.w + gap), y, faces, { delay: offset + i * step, fill });
  }).join('');
}

const centre = (word, length) => word.padStart(Math.floor((length + word.length) / 2)).padEnd(length);

function counters(data, deck, size, layout, y) {
  const items = [[data.allTime, 'CONTRIBUTIONS, ALL TIME'], [data.prs.raised, 'PULL REQUESTS RAISED'], [data.prs.merged, 'PULL REQUESTS MERGED']];
  const col = layout.boardW / 3;
  return items.map(([value, label], i) => {
    const digits = String(value).padStart(layout.digits);
    const width = digits.length * (size.w + 3) - 3;
    const x = layout.boardX + col * i + (col - width) / 2;
    const rnd = random(label);
    const cells = [...digits].map((d, k) => flap(deck, size, x + k * (size.w + 3), y, [d, ...range(deck.count - 1).map(() => String(Math.floor(rnd() * 10)))], { delay: 0.8 + i * 0.35 + k * 0.09, fill: i === 2 ? INK.green : INK.yellow })).join('');
    const lines = layout.narrow ? [label.split(/,? (?=ALL|RAISED|MERGED)/)].flat() : [label];
    return cells + lines.map((line, k) => text(layout.boardX + col * (i + 0.5), y + size.h + 18 + k * 13, layout.narrow ? 12 : 13, INK.dim, line, { anchor: 'middle', spacing: 0.8 })).join('');
  }).join('');
}

const LAYOUT = {
  wide: { w: 840, h: 500, sill: 426, boardX: 40, boardY: 34, boardW: 760, boardH: 258, name: [46, 66], nameGap: 5, role: [25, 32], digits: 4, digit: [27, 38], narrow: false },
  phone: { w: 400, h: 540, sill: 466, boardX: 10, boardY: 26, boardW: 380, boardH: 318, name: [46, 62], nameGap: 4, role: [15.6, 24], digits: 4, digit: [22, 32], narrow: true },
};

export function hero(data, profile, theme, narrow) {
  const layout = LAYOUT[narrow ? 'phone' : 'wide'];
  const { w, h, boardX, boardY, boardW, boardH } = layout;
  const c = SKY[theme];
  const decks = {
    name: flapDeck('n', { seconds: 16, changes: [0.5, 0.68, 0.86, 1.04] }),
    role: flapDeck('r', { seconds: 15, changes: [4, 8.5, 13] }),
    digit: flapDeck('d', { seconds: 16, changes: [0.4, 0.58, 0.76, 0.94] }),
  };
  const sizes = { name: flapSize('sn', ...layout.name), role: flapSize('sr', ...layout.role), digit: flapSize('sd', ...layout.digit) };
  const full = `${profile.given} ${profile.surname}`.toUpperCase();
  const rows = narrow ? full.split(' ') : [full];
  const nameY = boardY + 48;
  const names = rows.map((row, i) => {
    const width = row.length * (sizes.name.w + layout.nameGap) - layout.nameGap;
    return letterRow(decks.name, sizes.name, (w - width) / 2, nameY + i * (sizes.name.h + 6), [row], { gap: layout.nameGap, step: 0.07, offset: i * 0.4 });
  }).join('');
  const roleLength = Math.max(...profile.roles.map((role) => role.length));
  const roleY = nameY + rows.length * (sizes.name.h + 6) + 10;
  const roleWidth = roleLength * (sizes.role.w + 2) - 2;
  const roles = letterRow(decks.role, sizes.role, (w - roleWidth) / 2, roleY, profile.roles.map((role) => centre(role, roleLength)), { gap: 2, step: 0.045, fill: INK.yellow });
  const digitsY = roleY + sizes.role.h + 24;
  const header = `${rect(boardX, boardY, boardW, 36, INK.yellow, 'rx="6"')}${rect(boardX, boardY + 26, boardW, 10, INK.yellow)}
${at(boardX + 14, boardY + 25, `<g transform="rotate(-24)">${plane({ body: INK.black, shade: INK.black }, INK.black)}</g>`, ' scale(.17)')}
${text(boardX + 60, boardY + 26, 24, INK.black, 'DEPARTURES', { spacing: 1 })}${text(boardX + boardW - 16, boardY + 25, narrow ? 15 : 18, INK.black, profile.location.toUpperCase(), { anchor: 'end', spacing: 1 })}`;
  const run = narrow ? { from: -150, to: 460, climb: -150 } : { from: -190, to: 900, climb: -210 };
  return page({
    w, h, fonts: ['cond'],
    title: `Departures board: ${profile.given} ${profile.surname}, ${profile.about.occupation}. ${data.allTime} contributions, ${data.prs.raised} pull requests raised, ${data.prs.merged} merged.`,
    css: `text{font-family:cond,"Arial Narrow",sans-serif}${Object.values(decks).map((d) => d.css).join('')}
@keyframes takeoff{0%{transform:translate(${run.from}px,0)}45%{transform:translate(${run.from + (run.to - run.from) * 0.52}px,0) rotate(0deg)}55%{transform:translate(${run.from + (run.to - run.from) * 0.68}px,-14px)}80%,100%{transform:translate(${run.to + 60}px,${run.climb}px)}}
.takeoff{transform:translate(${narrow ? 120 : 330}px,0);animation:takeoff 18s cubic-bezier(.5,.1,.8,.8) infinite}
@keyframes blink{0%,60%{opacity:1}70%,90%{opacity:.15}}.blink{animation:blink 1.8s infinite}`,
    defs: `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${c.stops.map((s, i) => `<stop offset="${[0, 0.52, 0.9][i]}" stop-color="${s}"/>`).join('')}</linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c.floor}"/><stop offset="1" stop-color="${c.floor2}"/></linearGradient>
<clipPath id="page"><rect width="${w}" height="${h}" rx="14"/></clipPath>${Object.values(sizes).map((s) => s.defs).join('')}`,
    body: `<g clip-path="url(#page)">${scene(layout, theme)}${rect(0, 0, w, 16, c.ceil)}
${rect(boardX + boardW * 0.16, 0, 6, boardY + 4, c.ceil)}${rect(boardX + boardW * 0.84 - 6, 0, 6, boardY + 4, c.ceil)}
${rect(boardX - 5, boardY + 6, boardW + 10, boardH + 4, '#000', 'rx="10" opacity=".28"')}${rect(boardX, boardY, boardW, boardH, INK.black, 'rx="6"')}
${header}${names}${roles}${counters(data, decks.digit, sizes.digit, layout, digitsY)}</g>`,
  });
}
