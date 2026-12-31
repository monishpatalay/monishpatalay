// The last year of contributions as one lap around the sun: a wedge per week, a ring per day.
import { INK, SUN_DEFS, circle, page, path, plural, r, text } from '../svg.mjs';
import { longDate, monthName } from '../pulls.mjs';

const LEVELS = { NONE: '#1c2653', FIRST_QUARTILE: '#7a5526', SECOND_QUARTILE: '#b97d2a', THIRD_QUARTILE: '#f0b040', FOURTH_QUARTILE: '#fff0b8' };

export function yearStats(weeks) {
  const active = weeks.flat().filter((d) => d.contributionCount > 0);
  return { active: active.length, best: active.reduce((top, d) => (top && top.contributionCount >= d.contributionCount ? top : d), null) };
}

export function year(data, _, narrow) {
  const { weeks, total } = data.year;
  const [w, h, cx, cy, inner, ring, core] = narrow ? [400, 566, 200, 200, 76, 12.3, 48] : [840, 440, 240, 220, 92, 14.5, 58];
  const step = (Math.PI * 2) / weeks.length;
  const point = (radius, angle) => `${r(cx + Math.sin(angle) * radius)} ${r(cy - Math.cos(angle) * radius)}`;
  const cell = (day, week) => {
    const [from, to] = [inner + day.weekday * ring, inner + (day.weekday + 1) * ring - 2];
    const [a, b] = [week * step + 0.6 / from, (week + 1) * step - 1.4 / from];
    return `M${point(from, a)}A${r(from)} ${r(from)} 0 0 1 ${point(from, b)}L${point(to, b)}A${r(to)} ${r(to)} 0 0 0 ${point(to, a)}Z`;
  };
  const cells = weeks.flatMap((days, i) => days.map((day) => [day.contributionLevel, cell(day, i)]));
  const drawn = Object.entries(LEVELS).map(([level, colour]) => path(cells.filter(([l]) => l === level).map(([, d]) => d).join(''), colour)).join('');
  // A month is named at its first full week; the half week the year starts in stays unnamed.
  const months = weeks.map((days, i) => [monthName(days[0].date), i]).filter(([name, i]) => i > 0 && name !== monthName(weeks[i - 1][0].date));
  const labels = months.map(([name, i]) => {
    const [x, y] = point(inner + 7 * ring + 14, (i + 1.5) * step).split(' ').map(Number);
    return text(x, y + 5, 15, INK.brass, name, { font: 'italic', anchor: 'middle' });
  }).join('');
  const { active, best } = yearStats(weeks);
  const facts = [['Active days', String(active)], ...(best ? [['Busiest day', `${longDate(best.date)}, ${plural(best.contributionCount, 'contribution')}`]] : [])];
  const [tx, ty] = narrow ? [24, 456] : [506, 132];
  const scale = Object.values(LEVELS).map((colour, i) => circle(tx + 48 + i * 22, narrow ? ty + 79 : ty + 183, 7, colour, `stroke="${INK.line}"`)).join('');
  const legendY = narrow ? ty + 84 : ty + 188;
  return page({
    w, h, title: `${plural(total, 'contribution')} in the last year. ${facts.map((f) => f.join(': ')).join('. ')}.`,
    css: `.ink text{stroke:none}@keyframes orbit{to{transform:rotate(360deg)}}.orbit{animation:orbit 60s linear infinite;transform-origin:${cx}px ${cy}px}@keyframes breathe{50%{transform:scale(1.06)}}.breathe{animation:breathe 7s ease-in-out infinite;transform-origin:${cx}px ${cy}px}`,
    defs: SUN_DEFS,
    body: `${circle(cx, cy, core * 2.2, 'url(#corona)', 'class="breathe"')}${drawn}${circle(cx, cy, core, 'url(#sun)')}<g class="orbit">${circle(cx, cy - (core + inner) / 2, 5, '#7db8ff')}</g>
<g class="ink">${text(cx, cy + core * 0.24, core * 0.72, '#4a1604', total.toLocaleString('en-US'), { anchor: 'middle' })}</g>${labels}
${narrow ? text(cx, 418, 24, INK.ivory, 'Contributions in the last year', { anchor: 'middle' }) : text(tx, ty, 30, INK.ivory, 'One lap around the sun') + text(tx, ty + 30, 18, INK.brass, 'Contributions in the last year', { font: 'italic' })}
${facts.map(([label, value], i) => (narrow ? text(tx, ty + i * 28, 17, INK.brass, label, { font: 'italic' }) + text(376, ty + i * 28, 16, INK.ivory, value, { font: 'body', anchor: 'end' }) : text(tx, ty + 76 + i * 50, 17, INK.brass, label, { font: 'italic' }) + text(tx, ty + 98 + i * 50, 17, INK.ivory, value, { font: 'body' }))).join('')}
${text(tx, legendY, 14, INK.dim, 'Less', { font: 'body' })}${scale}${text(tx + 152, legendY, 14, INK.dim, 'More', { font: 'body' })}`,
  });
}
