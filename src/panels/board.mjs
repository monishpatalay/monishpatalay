// Pull requests as flights: merged ones have landed, open ones are boarding.
import { INK, at, circle, fit, flap, flapDeck, flapSize, page, path, rect, text } from '../svg.mjs';
import { flights, longDate } from '../flights.mjs';

const MAX_ROWS = 12;
const STATUS = { MERGED: { text: 'LANDED', fill: INK.green }, OPEN: { text: 'BOARDING', fill: INK.amber } };

const COLUMNS = {
  wide: [['DATE', 90, (pr) => day(pr)], ['DESTINATION', 262, (pr) => pr.repository.name], ['FLIGHT', 104, (pr) => `#${pr.number}`], ['ALTITUDE (STARS)', 146, (pr) => stars(pr)], ['REMARKS', 158, null]],
  phone: [['DATE', 76, (pr) => day(pr)], ['DESTINATION', 172, (pr) => pr.repository.name], ['REMARKS', 118, null]],
};
const GAP = 4;
const day = (pr) => longDate(pr.mergedAt ?? pr.createdAt).slice(0, 6);
const stars = (pr) => pr.repository.stargazerCount.toLocaleString('en-US');

function remark(pr, x, y, w, h) {
  const { text: label, fill } = STATUS[pr.state];
  const icon = pr.state === 'MERGED'
    ? path('M-6 0L-1.5 4.5L7 -5', 'none', `stroke="${fill}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`)
    : circle(0, 0, 5, fill, 'class="lamp"');
  return `${rect(x, y, w, h, INK.flap, 'rx="2"')}${rect(x, y, w, h / 2, '#fff', 'opacity=".05"')}${at(x + 17, y + h / 2, icon)}${text(x + 32, y + h / 2 + 7.5, 21, fill, label, { spacing: 0.6 })}`;
}

export function board(data, profile, narrow) {
  const columns = COLUMNS[narrow ? 'phone' : 'wide'];
  const all = flights(data.prs.list, profile.login);
  const rows = all.slice(0, MAX_ROWS);
  const [w, left, rowH] = narrow ? [400, 13, 33] : [840, 32, 33];
  const top = 78;
  const h = top + rows.length * (rowH + GAP) + (narrow ? 58 : 42);
  const deck = flapDeck('b', { seconds: 14, changes: [5, 5.2, 5.4] });
  const sizes = columns.map(([, width], i) => flapSize(`c${i}`, width, rowH));
  const xs = columns.map((_, i) => left + columns.slice(0, i).reduce((sum, [, width]) => sum + width + GAP, 0));
  const heads = columns.map(([label], i) => text(xs[i] + 2, top - 9, 13, INK.dim, label, { spacing: 1 })).join('');
  const body = rows.map((pr, j) => {
    const y = top + j * (rowH + GAP);
    return columns.map(([, width, value], i) => {
      if (!value) return remark(pr, xs[i], y, width, rowH);
      const faces = [0, 5, 3].map((step) => fit(value(rows[(j + step) % rows.length]).toUpperCase(), width - 14, 21));
      return flap(deck, sizes[i], xs[i], y, faces, { font: 21, align: 'start', delay: j * 0.13 + i * 0.05, fill: i === 1 ? INK.glyph : '#d6d3c8' });
    }).join('');
  }).join('');
  const note = [`${rows.length} of ${data.prs.raised} pull requests shown`, 'Landed = merged, boarding = in review'];
  return page({
    w, h, fonts: ['cond', 'body'],
    title: `Pull request board. ${rows.map((pr) => `${pr.repository.name} #${pr.number} ${pr.state === 'MERGED' ? 'merged' : 'open'}`).join(', ')}.`,
    css: `text{font-family:cond,"Arial Narrow",sans-serif}${deck.css}@keyframes lamp{0%,55%{opacity:1}65%,95%{opacity:.2}}.lamp{animation:lamp 1.6s infinite}`,
    defs: sizes.map((s) => s.defs).join(''),
    body: `${rect(0, 0, w, h, INK.black, 'rx="10"')}${path(`M0 40V10Q0 0 10 0H${w - 10}Q${w} 0 ${w} 10V40Z`, INK.yellow)}
${text(left, 28, 24, INK.black, 'PULL REQUESTS', { spacing: 1 })}${text(w - left, 28, narrow ? 16 : 19, INK.black, `${data.prs.merged} LANDED, ${data.prs.raised} RAISED`, { anchor: 'end', spacing: 0.6 })}
${heads}${body}${narrow ? note.map((l, i) => text(left, h - 30 + i * 17, 14, INK.dim, l)).join('') : text(left, h - 15, 15, INK.dim, note[0]) + text(w - left, h - 15, 15, INK.dim, note[1], { anchor: 'end' })}`,
  });
}
