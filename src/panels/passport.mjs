// About me, as an open passport: identity page on the left, entry stamps on the right.
import { readFileSync } from 'node:fs';
import { at, circle, esc, page, path, r, range, rect, text } from '../svg.mjs';
import { longDate } from '../flights.mjs';

const [W, H] = [415, 306];
const PAPER = { base: '#f1e7cf', deep: '#e2d3b1', ink: '#2a2536', soft: '#6d5f4c', guilloche: '#c98f6b', guilloche2: '#7d9fa5' };
const STAMP_INKS = ['#a8322c', '#23508c', '#2f7048', '#6b3a86'];
const PORTRAIT = JSON.parse(readFileSync(new URL('../portrait.json', import.meta.url), 'utf8'));

// ICAO 9303 check digit: weights 7, 3, 1 over 0-9, A=10 … Z=35 and "<"=0.
export function checkDigit(value) {
  const worth = (ch) => (ch === '<' ? 0 : parseInt(ch, 36));
  return [...value].reduce((sum, ch, i) => sum + worth(ch) * [7, 3, 1][i % 3], 0) % 10;
}

const MRZ_LENGTH = 44;
export function machineLines(data, profile) {
  const clean = (s) => s.toUpperCase().replace(/[^A-Z]+/g, '<');
  const number = String(data.id).padEnd(9, '<').slice(0, 9);
  const joined = data.since.slice(2, 10).replaceAll('-', '');
  return [
    `P<DEV${clean(profile.surname)}<<${clean(profile.given)}`,
    `${number}${checkDigit(number)}DEV${joined}${checkDigit(joined)}<GITHUB`,
  ].map((l) => l.padEnd(MRZ_LENGTH, '<').slice(0, MRZ_LENGTH));
}

const guilloche = (colour, phase, opacity) => range(13).map((i) => {
  const points = range(43).map((k) => `${k * 10} ${r(i * 25 + 11 * Math.sin(k * 0.42 + phase + i * 0.5))}`);
  return path(`M${points.join('L')}`, 'none', `stroke="${colour}" stroke-width=".7" opacity="${opacity}"`);
}).join('');

const paper = (side) => {
  const left = side === 'left';
  const outline = left ? `M12 0H${W}V${H}H12Q0 ${H} 0 ${H - 12}V12Q0 0 12 0Z` : `M0 0H${W - 12}Q${W} 0 ${W} 12V${H - 12}Q${W} ${H} ${W - 12} ${H}H0Z`;
  return { defs: `<clipPath id="leaf"><path d="${outline}"/></clipPath><linearGradient id="fold" x1="${left ? 1 : 0}" x2="${left ? 0 : 1}"><stop stop-color="#5b4630" stop-opacity=".42"/><stop offset=".09" stop-color="#5b4630" stop-opacity="0"/></linearGradient>`,
    body: `${rect(0, 0, W, H, PAPER.base)}${guilloche(PAPER.guilloche, 0, 0.42)}${guilloche(PAPER.guilloche2, 2, 0.4)}` };
};

function portrait(x, y, w) {
  const step = w / PORTRAIT[0].length;
  const dots = PORTRAIT.flatMap((row, j) => [...row].map((level, i) => {
    const size = (parseInt(level, 16) / 15) * step * 0.66;
    return size < 0.25 ? '' : `M${r(x + i * step + step / 2 - size)} ${r(y + j * step + step / 2)}a${r(size)} ${r(size)} 0 1 0 ${r(size * 2)} 0a${r(size)} ${r(size)} 0 1 0 ${r(-size * 2)} 0`;
  }));
  const h = PORTRAIT.length * step;
  return `${rect(x, y, w, h, '#e9dcc0')}${path(dots.join(''), PAPER.ink)}${rect(x, y, w, h, 'none', `stroke="${PAPER.ink}" stroke-width="1.2"`)}<clipPath id="photo">${rect(x, y, w, h, '#000')}</clipPath><g clip-path="url(#photo)"><rect class="glint" x="${x - 60}" y="${y - 10}" width="26" height="${h + 20}" fill="#fff" opacity=".35" transform="skewX(-14)"/></g>`;
}

const field = (x, y, label, value, size = 17) => text(x, y, 9.5, PAPER.soft, label, { font: 'body', spacing: 0.2 }) + text(x, y + size + 0.5, size, PAPER.ink, value, { spacing: 0.3 });

function identity(data, profile) {
  const { defs, body } = paper('left');
  const number = String(data.id);
  return page({
    w: W, h: H, fonts: ['cond', 'body', 'mono'],
    title: `Passport of ${profile.given} ${profile.surname}. ${profile.about.occupation}. ${profile.about.education}, ${profile.about.school}. ${profile.location}.`,
    css: '@keyframes glint{0%,60%{transform:translateX(0) skewX(-14deg)}85%,100%{transform:translateX(260px) skewX(-14deg)}}.glint{animation:glint 7s ease-in-out infinite}',
    defs,
    body: `<g clip-path="url(#leaf)">${body}${rect(0, 0, W, 34, '#1f2a4a')}${text(18, 24, 19, '#e8c873', 'PASSPORT', { spacing: 3 })}${text(W - 18, 23, 14, '#e8c873', `No. ${number}`, { anchor: 'end', spacing: 1 })}
${portrait(18, 48, 134)}
${field(168, 56, 'Surname', profile.surname.toUpperCase(), 21)}${field(290, 56, 'Given name', profile.given.toUpperCase(), 21)}
${field(168, 95, 'Occupation', profile.about.occupation)}
${field(168, 131, 'Education', profile.about.education)}
${field(168, 167, 'School', profile.about.school)}${field(290, 167, 'Based in', profile.location)}
${field(168, 203, 'On GitHub since', longDate(data.since))}
${rect(0, H - 60, W, 60, '#f8f1df', 'opacity=".9"')}${machineLines(data, profile).map((l, i) => `<text class="mono" x="17" y="${H - 35 + i * 20}" font-size="14.4" fill="${PAPER.ink}" textLength="${W - 34}" xml:space="preserve">${esc(l)}</text>`).join('')}
${rect(0, 0, W, H, 'url(#fold)')}</g>`,
  });
}

const STAMP_SHAPES = [
  (c) => `${circle(0, 0, 47, 'none', `stroke="${c}" stroke-width="3"`)}${circle(0, 0, 41, 'none', `stroke="${c}" stroke-width="1.2"`)}`,
  (c) => `${rect(-62, -34, 124, 68, 'none', `rx="7" stroke="${c}" stroke-width="3"`)}${rect(-57, -29, 114, 58, 'none', `rx="4" stroke="${c}" stroke-width="1"`)}`,
  (c) => path('M-34 -40H34L60 0L34 40H-34L-60 0Z', 'none', `stroke="${c}" stroke-width="3"`),
];
const STAMP_SPOTS = [[84, 190, -11], [222, 158, 6], [328, 236, -6], [186, 252, 4], [350, 120, 9]];

function stamp({ repo, count, date }, i) {
  const c = STAMP_INKS[i % STAMP_INKS.length];
  const [x, y, turn] = STAMP_SPOTS[i];
  const size = Math.min(22, 150 / repo.length);
  const body = `${STAMP_SHAPES[i % STAMP_SHAPES.length](c)}${text(0, -15, 11, c, 'MERGED', { anchor: 'middle', spacing: 2 })}${text(0, 7, size, c, repo.toUpperCase(), { anchor: 'middle', spacing: 0.5 })}${text(0, 23, 11, c, count > 1 ? `×${count}  ${date}` : date, { anchor: 'middle', spacing: 0.6 })}`;
  return at(x, y, `<g class="stamp" style="animation-delay:${r(0.4 + i * 0.5)}s"><g filter="url(#ink)">${body}</g></g>`, ` rotate(${turn}) scale(1.16)`);
}

// One stamp per repository that merged a pull request, newest first; other people's repos only.
export function stampsFrom(list, login) {
  const merged = list.filter((pr) => pr.state === 'MERGED' && !pr.repository.nameWithOwner.startsWith(`${login}/`))
    .toSorted((a, b) => b.mergedAt.localeCompare(a.mergedAt));
  const byRepo = Map.groupBy(merged, (pr) => pr.repository.nameWithOwner);
  return [...byRepo.values()].slice(0, STAMP_SPOTS.length).map((prs) => ({ repo: prs[0].repository.name, count: prs.length, date: longDate(prs[0].mergedAt) }));
}

function visas(data, profile) {
  const { defs, body } = paper('right');
  const stamps = stampsFrom(data.prs.list, profile.login);
  return page({
    w: W, h: H, fonts: ['cond', 'body'],
    title: `${profile.about.statement.join(' ')} Entry stamps for merged pull requests: ${stamps.map((s) => s.repo).join(', ')}.`,
    css: '@keyframes stamp{0%{transform:scale(1.7);opacity:0}100%{transform:scale(1);opacity:1}}.stamp{animation:stamp .35s cubic-bezier(.2,.9,.3,1.2) backwards}',
    defs: `${defs}<filter id="ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 4" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`,
    body: `<g clip-path="url(#leaf)">${body}${text(26, 30, 10.5, PAPER.soft, 'Observations', { font: 'body', spacing: 0.3 })}
${profile.about.statement.map((l, i) => text(26, 59 + i * 28, 27, PAPER.ink, l)).join('')}
${stamps.map(stamp).join('')}
${rect(0, 0, W, H, 'url(#fold)')}</g>`,
  });
}

export const passport = (data, profile) => ({ 'passport-identity': identity(data, profile), 'passport-stamps': visas(data, profile) });
