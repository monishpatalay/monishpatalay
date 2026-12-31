// The last year of contributions, seen from the window seat: farmland by day, city lights by night.
import { at, page, path, plural, r, random, range, rect, text } from '../svg.mjs';
import { longDate } from '../flights.mjs';

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
const THEMES = {
  day: { wall: ['#efece4', '#dcd8cd'], rim: '#c9c4b6', rim2: '#fbfaf6', ink: '#22252d', soft: '#5d5f66', sky: ['#5fa9dc', '#b5dcf0', '#f4efdf'], haze: '#eef0e4', ground: '#c8b57c', levels: ['#dac994', '#b4cc78', '#7fb052', '#478a38', '#1c5a29'], label: '#3d3317', cloud: '#ffffff', wing: '#e7ebef', wing2: '#aab4be' },
  night: { wall: ['#2b2e39', '#1c1e27'], rim: '#0f1016', rim2: '#3d414f', ink: '#f3efe4', soft: '#a7a9b4', sky: ['#070a1e', '#1c1c46', '#a0503f'], haze: '#2a2140', ground: '#090c1c', levels: ['#141a35', '#5e4420', '#a06c1f', '#e39b2b', '#ffe08a'], label: '#c9c6d8', cloud: '#3d3a63', wing: '#565c78', wing2: '#33374d' },
};
const LAYOUT = {
  wide: { w: 840, h: 474, win: [26, 74, 788, 340, 104], horizon: 176, grid: [208, 356], far: 0.8, side: 52, title: 30, labels: 1 },
  phone: { w: 400, h: 416, win: [10, 96, 380, 262, 62], horizon: 178, grid: [204, 318], far: 0.84, side: 22, title: 24, labels: 2 },
};

export function yearStats(weeks) {
  const days = weeks.flat();
  const best = days.reduce((top, d) => (d.contributionCount > top.contributionCount ? d : top), days[0]);
  return { active: days.filter((d) => d.contributionCount > 0).length, best };
}

// Maps (week, weekday) onto the ground: rows nearer the window are taller and wider.
function ground({ w, grid: [top, bottom], far, side }, weeks) {
  return (u, v) => {
    const t = v / 7;
    const depth = 0.62 * t + 0.38 * t * t;
    const half = (w / 2 - side) * (far + (1 - far) * depth);
    return [w / 2 + (u / weeks - 0.5) * 2 * half, top + (bottom - top) * depth];
  };
}

function plots(weeks, project, c, night) {
  const rnd = random('lights');
  const quad = (u, v, pad) => [[u + pad, v + pad], [u + 1 - pad, v + pad], [u + 1 - pad, v + 1 - pad], [u + pad, v + 1 - pad]].map(([a, b]) => project(a, b).map(r).join(' ')).join('L');
  const cells = weeks.flatMap((week, u) => week.map((d) => ({ u, v: d.weekday, level: Math.max(0, LEVELS.indexOf(d.contributionLevel)) })));
  const fill = LEVELS.map((_, level) => path(cells.filter((cell) => cell.level === level).map(({ u, v }) => `M${quad(u, v, 0.07)}Z`).join(''), c.levels[level])).join('');
  if (!night) return fill;
  const lit = cells.filter((cell) => cell.level > 0);
  const dot = ({ u, v }, size) => { const [x, y] = project(u + 0.15 + rnd() * 0.7, v + 0.15 + rnd() * 0.7); return `M${r(x - size)} ${r(y)}a${size} ${size} 0 1 0 ${size * 2} 0a${size} ${size} 0 1 0 ${-size * 2} 0`; };
  const glow = path(lit.filter((cell) => cell.level > 2).map(({ u, v }) => `M${quad(u, v, -0.25)}Z`).join(''), '#ffb23e', 'filter="url(#glow)" opacity=".5"');
  const lamps = range(3).map((group) => path(lit.flatMap((cell, i) => (i % 3 === group ? range(cell.level + 1).map(() => dot(cell, 0.8)) : [])).join(''), '#fff3cf', `class="lamp" style="animation-delay:${-group * 1.3}s"`)).join('');
  return glow + fill + lamps;
}

function months(weeks, project, layout, c) {
  const firsts = weeks.map((week, u) => ({ u, month: week[0].date.slice(0, 7), date: week[0].date })).filter((m, i, all) => i > 0 && m.month !== all[i - 1].month && m.u < weeks.length - 2);
  return firsts.filter((_, i) => i % layout.labels === 0).map(({ u, date }) => {
    const [x, y] = project(u, 7);
    return text(x + 1, y + 17, layout.labels > 1 ? 14 : 15, c.label, longDate(date).slice(3, 6), { spacing: 0.6 });
  }).join('');
}

function sky({ w, horizon, win }, c, night) {
  const rnd = random('window-stars');
  const stars = night ? range(40).map(() => { const s = 0.5 + rnd() * 0.8; return `<circle cx="${r(rnd() * w)}" cy="${r(win[1] + rnd() * 70)}" r="${r(s)}" fill="#fff" opacity="${r(0.4 + rnd() * 0.5)}"/>`; }).join('') : '';
  const puff = 'M0 0C-3 -13 18 -18 26 -10C33 -25 60 -23 63 -8C78 -14 92 -5 88 0Z';
  const clouds = [[0.06, 34, 1.1, 60], [0.42, 58, 0.8, 80], [0.72, 24, 1, 70]].map(([fx, up, s, secs]) => at(fx * w, horizon - up, `<g class="cloud" style="animation-duration:${secs}s">${path(puff, c.cloud, 'opacity=".8"')}</g>`, ` scale(${s})`)).join('');
  return `${rect(0, win[1], w, horizon - win[1], 'url(#sky)')}${stars}${clouds}`;
}

function wing({ w, win, horizon }, c, narrow) {
  const x = win[0] + win[2];
  const s = narrow ? 0.62 : 1;
  return at(x, horizon + 34, `${path('M6 14L6 -26L-150 -62L-160 -58Z', c.wing)}${path('M6 14L-160 -58L-120 -47L6 -2Z', c.wing2)}${path('M-150 -62L-160 -58L-176 -98L-166 -97Z', '#ffcc1f')}<circle class="nav" cx="-157" cy="-59" r="3.4" fill="#ff4d3d"/>`, ` scale(${s})`);
}

export function window(data, theme, narrow) {
  const c = THEMES[theme];
  const night = theme === 'night';
  const layout = LAYOUT[narrow ? 'phone' : 'wide'];
  const { w, h, win: [wx, wy, ww, wh, radius], horizon } = layout;
  const { weeks, total } = data.year;
  const { active, best } = yearStats(weeks);
  const project = ground(layout, weeks.length);
  const headline = `${plural(total, 'contribution')} in the last year`;
  const facts = [plural(active, 'active day'), `busiest: ${longDate(best.date).slice(0, 6)} with ${best.contributionCount}`];
  const edge = w - (narrow ? 18 : 34);
  const keyX = w / 2 - 50;
  const key = `${text(keyX - 10, h - 21, 14, c.soft, 'Less', { anchor: 'end' })}${c.levels.map((fill, i) => rect(keyX + i * 20, h - 33, 17, 14, fill, `rx="2.5" stroke="${c.rim}" stroke-width=".8"`)).join('')}${text(keyX + 107, h - 21, 14, c.soft, 'More')}`;
  // The blind starts at the horizon, so it never covers the data.
  return page({
    w, h, fonts: ['cond'],
    title: `${headline}. ${facts.join(', ')}.`,
    css: `@keyframes drift{from{transform:translateX(-30px)}to{transform:translateX(60px)}}.cloud{animation:drift 60s ease-in-out infinite alternate}
@keyframes nav{0%,6%{opacity:1}10%,100%{opacity:.15}}.nav{animation:nav 1.5s infinite}@keyframes twinkle{0%,100%{opacity:1}50%{opacity:.45}}.lamp{animation:twinkle 4s ease-in-out infinite}
@keyframes blind{from{transform:translateY(${horizon - wy - wh}px)}to{transform:translateY(${-wh}px)}}.blind{transform:translateY(${-wh}px);animation:blind 1.6s .5s cubic-bezier(.6,0,.2,1) backwards}`,
    defs: `<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c.wall[0]}"/><stop offset="1" stop-color="${c.wall[1]}"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${c.sky.map((s, i) => `<stop offset="${[0, 0.55, 1][i]}" stop-color="${s}"/>`).join('')}</linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c.haze}"/><stop offset="1" stop-color="${c.haze}" stop-opacity="0"/></linearGradient>
<filter id="glow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="pane">${rect(wx, wy, ww, wh, '#000', `rx="${radius}"`)}</clipPath>`,
    body: `${rect(0, 0, w, h, 'url(#wall)', 'rx="14"')}
${text(narrow ? 18 : 34, narrow ? 36 : 44, layout.title, c.ink, headline)}${narrow ? text(18, 64, 17, c.soft, facts.join(', ')) : text(edge, 32, 17, c.soft, facts[0], { anchor: 'end' }) + text(edge, 53, 17, c.soft, facts[1], { anchor: 'end' })}
${rect(wx - 8, wy - 8, ww + 16, wh + 16, c.rim, `rx="${radius + 8}"`)}${rect(wx - 4, wy - 3, ww + 8, wh + 9, c.rim2, `rx="${radius + 4}"`)}
<g clip-path="url(#pane)">${sky(layout, c, night)}${rect(0, horizon, w, wy + wh - horizon, c.ground)}${rect(0, horizon, w, 34, 'url(#haze)')}
${plots(weeks, project, c, night)}${months(weeks, project, layout, c)}${wing(layout, c, narrow)}
<g class="blind">${rect(wx, wy, ww, wh, c.wall[1])}${range(Math.floor(wh / 22)).map((i) => rect(wx, wy + i * 22, ww, 1.4, c.rim)).join('')}${rect(w / 2 - 34, wy + wh - 22, 68, 8, c.rim, 'rx="4"')}</g></g>
${key}`,
  });
}
