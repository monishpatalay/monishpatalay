import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { render } from './build.mjs';
import { flights } from './flights.mjs';
import { checkDigit, machineLines, stampsFrom } from './panels/passport.mjs';
import { wrap } from './panels/passes.mjs';
import { flow } from './panels/trunk.mjs';
import { yearStats } from './panels/window.mjs';

const profile = JSON.parse(readFileSync(new URL('../profile.json', import.meta.url), 'utf8'));
const pr = (name, state, stars, number, title = 'fix: a bug') => ({
  title, number, state, url: `https://github.com/${name}/pull/${number}`,
  createdAt: '2026-01-02T00:00:00Z', mergedAt: state === 'MERGED' ? '2026-02-03T00:00:00Z' : null,
  repository: { name: name.split('/')[1], nameWithOwner: name, stargazerCount: stars },
});
const day = (date, weekday, count) => ({ date, weekday, contributionCount: count, contributionLevel: count ? 'FOURTH_QUARTILE' : 'NONE' });
const list = [
  pr('a/open-big', 'OPEN', 900, 1), pr(`${profile.login}/mine`, 'MERGED', 9999, 2), pr('b/merged-small', 'MERGED', 5, 3),
  pr('b/merged-small', 'MERGED', 5, 4, 'x | [y](z) <script>alert("1")</script> & more'), pr('c/closed', 'CLOSED', 50, 5),
];
const data = {
  id: 42, since: '2022-06-05T06:23:14Z', allTime: 7, prs: { raised: 5, merged: 3, list },
  year: { total: 1, weeks: [[day('2026-01-04', 0, 0), day('2026-01-05', 1, 1)], [day('2026-01-11', 0, 0)]] },
  // Names that need escaping, reduce to nothing once tidied, or repeat under two owners.
  pinned: ['x/a<b>', 'x/app', 'y/app', 'x/-', 'x/a--b'].map((nameWithOwner) => {
    const [login, name] = nameWithOwner.split('/');
    return { name, nameWithOwner, url: `https://github.com/${login}/a`, homepageUrl: null, description: null, owner: { login }, primaryLanguage: null };
  }),
};

test('passport check digits follow the ICAO 9303 sample document', () => {
  assert.equal(checkDigit('L898902C3'), 6);
  assert.equal(checkDigit('740812'), 2);
  assert.deepEqual(machineLines(data, profile).map((l) => l.length), [44, 44]);
});

test('board lists other projects first, landed before boarding, and drops closed pull requests', () => {
  assert.deepEqual(flights(list, profile.login).map((p) => p.number), [4, 3, 1, 2]);
});

test('stamps count merges per outside repository', () => {
  const stamp = { repo: 'merged-small', date: '03 FEB 2026' };
  assert.deepEqual(stampsFrom(list, profile.login), [{ ...stamp, count: 2 }]);
  assert.deepEqual(stampsFrom([...list, pr('z/merged-small', 'MERGED', 1, 6)], profile.login), [{ ...stamp, count: 2 }, { ...stamp, count: 1 }]);
});

test('layout helpers keep every item and stay in bounds', () => {
  const rows = flow([60, 50, 40, 90].map((width) => ({ width })), 120, 5);
  assert.deepEqual(rows.map((row) => row.length), [2, 1, 1]);
  assert.ok(rows.flat().every((it) => it.x - it.width / 2 >= 0 && it.x + it.width / 2 <= 120));
  assert.deepEqual(wrap('one two three four', 8, 2), ['one two', 'three…']);
  assert.deepEqual(wrap('abcdefghijkl', 8, 2).at(-1), 'abcdefg…');
});

test('year stats count active days and find the busiest one', () => {
  const { active, best } = yearStats(data.year.weeks);
  assert.deepEqual([active, best.date], [1, '2026-01-05']);
});

test('render is repeatable, escapes GitHub text and links only to files it wrote', () => {
  const { files, readme } = render(data, profile);
  assert.deepEqual(render(data, profile), { files, readme });
  const drawn = Object.values(files).map((svg) => svg.replace(/base64,[\w+/=]+/g, '')); // font data can spell anything
  assert.ok(!readme.includes('<script>'));
  for (const svg of drawn) assert.doesNotMatch(svg, /<script|<b>|undefined|NaN/);
  const used = [...readme.matchAll(/dist\/([\w-]+)\.svg/g)].map((m) => m[1]);
  assert.deepEqual(new Set(used), new Set(Object.keys(files)));
});
