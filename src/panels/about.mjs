// About me, lit by the edge of the sun.
import { INK, SUN_DEFS, at, circle, page, sunRays, text } from '../svg.mjs';
import { longDate } from '../pulls.mjs';

const WIDE = { w: 840, h: 236, sun: [960, 118, 240], statement: [40, 88, 36, 42], facts: [[40, 186], [282, 186], [474, 186]] };
const PHONE = { w: 400, h: 452, sun: [200, 700, 320], statement: [24, 84, 29, 35], facts: [[24, 176], [24, 238], [24, 300]] };

export function about(data, profile, narrow) {
  const { w, h, sun: [cx, cy, radius], statement: [x, y, size, leading], facts } = narrow ? PHONE : WIDE;
  const { education, school, statement } = profile.about;
  const rows = [[school, education], ['Based in', profile.location], ['On GitHub since', longDate(data.since)]];
  return page({
    w, h, title: `About ${profile.given}. ${statement.join(' ')} ${rows.map((row) => row.join(': ')).join('. ')}.`,
    css: `@keyframes breathe{50%{transform:scale(1.04)}}.breathe{animation:breathe 7s ease-in-out infinite;transform-origin:${cx}px ${cy}px}@keyframes orbit{to{transform:rotate(360deg)}}.rays{animation:orbit 240s linear infinite}`,
    defs: `${SUN_DEFS}<radialGradient id="rim"><stop offset=".72" stop-color="#ffb443" stop-opacity=".6"/><stop offset="1" stop-color="#f2762e" stop-opacity="0"/></radialGradient>`,
    body: `${circle(cx, cy, radius * 1.32, 'url(#rim)', 'class="breathe"')}${at(cx, cy, `<g class="rays">${sunRays(radius, 120, 34)}</g>${circle(0, 0, radius + 5, '#ffb648')}${circle(0, 0, radius, 'url(#sun)')}`)}
${text(x, y - size - 6, 18, INK.brass, 'The sun of this system', { font: 'italic' })}${statement.map((l, i) => text(x, y + i * leading, size, INK.ivory, l)).join('')}
${rows.map(([label, value], i) => text(facts[i][0], facts[i][1], 16, INK.brass, label, { font: 'italic' }) + text(facts[i][0], facts[i][1] + 22, 16, INK.ivory, value, { font: 'body' })).join('')}`,
  });
}
