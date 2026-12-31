import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { render } from './build.mjs';
import { listed, mergedElsewhere } from './pulls.mjs';
import { pack } from './panels/constellations.mjs';
import { wrap } from './panels/projects.mjs';
import { yearStats } from './panels/year.mjs';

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

test('log lists other projects first, merged before open, and drops closed pull requests', () => {
  assert.deepEqual(listed(list, profile.login).map((p) => p.number), [4, 3, 1, 2]);
});

test('comets name each outside repository once, even when two share a name', () => {
  assert.deepEqual(mergedElsewhere(list, profile.login), ['merged-small']);
  assert.deepEqual(mergedElsewhere([...list, pr('z/merged-small', 'MERGED', 1, 6)], profile.login), ['merged-small', 'merged-small']);
});

test('layout helpers keep every item and stay in bounds', () => {
  const groups = [4, 6, 8, 12, 1].map((n, i) => [`g${i}`, Array(n).fill('x')]);
  assert.deepEqual(pack(groups, 10).map((row) => row.map(([name]) => name)), [['g0', 'g1'], ['g2'], ['g3'], ['g4']]);
  assert.deepEqual(wrap('one two three four', 8, 2), ['one two', 'three…']);
  assert.deepEqual(wrap('abcdefghijkl', 8, 2), ['abcdefg…']);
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
