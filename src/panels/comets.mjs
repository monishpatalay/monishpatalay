// The pull request log: a bright comet for each merged one, a faint one for each still open.
import { INK, at, circle, fit, line, page, path, plural, text } from '../svg.mjs';
import { listed, longDate } from '../pulls.mjs';

const MAX_ROWS = 15; // the README table underneath always has the full list
const glyph = (merged) => (merged
  ? path('M0 0L30 -10L32 -4Z', 'url(#tail)') + circle(0, 0, 5.5, '#ffe9b0')
  : path('M0 0L22 -7L23 -4Z', 'url(#tail)', 'opacity=".35"') + circle(0, 0, 4.5, '#0f1639', `stroke="${INK.dim}" stroke-width="1.6"`));

export function comets(data, profile, narrow) {
  const rows = listed(data.prs.list, profile.login).slice(0, MAX_ROWS);
  const [w, top, rowH] = narrow ? [400, 104, 58] : [840, 92, 38];
  const h = top + rows.length * rowH + 14;
  const row = (pr, i) => {
    const merged = pr.state === 'MERGED';
    const when = `${merged ? 'Merged' : 'Open since'} ${longDate(pr.mergedAt ?? pr.createdAt)}`;
    const name = pr.repository.name;
    const tone = merged ? INK.ivory : INK.dim;
    const cells = narrow
      ? `${at(26, 22, glyph(merged))}${text(68, 24, 20, tone, fit(name, 16))}${text(378, 23, 15, merged ? INK.brass : INK.dim, when, { font: 'italic', anchor: 'end' })}${text(68, 43, 13.5, INK.dim, fit(pr.title, 46), { font: 'body' })}`
      : `${at(36, 21, glyph(merged))}${text(84, 26, 21, tone, fit(name, 18))}${text(262, 25, 14.5, INK.dim, fit(pr.title, 56), { font: 'body' })}${text(806, 25, 16, merged ? INK.brass : INK.dim, when, { font: 'italic', anchor: 'end' })}`;
    return at(0, top + i * rowH, `${line(`M24 0H${w - 24}`, INK.line)}${cells}`);
  };
  const summary = `${plural(data.prs.raised, 'pull request')} raised, ${data.prs.merged} merged`;
  return page({
    w, h, title: `${summary}. ${rows.map((pr) => `${pr.repository.name}: ${pr.state === 'MERGED' ? 'merged' : 'open'}`).join(', ')}.`,
    defs: '<linearGradient id="tail"><stop stop-color="#ffe9b0"/><stop offset="1" stop-color="#ffc861" stop-opacity="0"/></linearGradient>',
    body: `${text(24, 48, 32, INK.ivory, 'Comets')}${narrow ? text(24, 76, 17, INK.brass, summary, { font: 'italic' }) : text(806, 46, 19, INK.brass, summary, { font: 'italic', anchor: 'end' })}
${rows.map(row).join('')}`,
  });
}
