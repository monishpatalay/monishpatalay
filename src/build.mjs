// Fetches live GitHub data and rebuilds dist/ and README.md.
// Run: GITHUB_TOKEN=$(gh auth token) node src/build.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { load } from './github.mjs';
import { readme } from './readme.mjs';
import { hero } from './panels/hero.mjs';
import { signs } from './panels/signs.mjs';
import { passport } from './panels/passport.mjs';
import { trunk } from './panels/trunk.mjs';
import { board } from './panels/board.mjs';
import { passes } from './panels/passes.mjs';
import { window } from './panels/window.mjs';

const themed = (name, draw) => ({
  [`${name}-day`]: draw('day', false),
  [`${name}-night`]: draw('night', false),
  [`${name}-phone`]: draw('night', true),
});
const single = (name, draw) => ({ [name]: draw(false), [`${name}-phone`]: draw(true) });

export function render(data, profile) {
  const files = {
    ...themed('hero', (theme, narrow) => hero(data, profile, theme, narrow)),
    ...signs(profile),
    ...passport(data, profile),
    ...single('trunk', (narrow) => trunk(profile, narrow)),
    ...single('board', (narrow) => board(data, profile, narrow)),
    ...passes(data, profile),
    ...themed('window', (theme, narrow) => window(data, theme, narrow)),
  };
  return { files, readme: readme(data, profile, files) };
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Set GITHUB_TOKEN first');
  const root = new URL('../', import.meta.url);
  const profile = JSON.parse(readFileSync(new URL('profile.json', root), 'utf8'));
  // Render everything before touching disk, so a failed run leaves the last good page in place.
  const { files, readme: page } = render(await load(token, profile.login), profile);
  const dist = new URL('dist/', root);
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist);
  for (const [name, svg] of Object.entries(files)) writeFileSync(new URL(`${name}.svg`, dist), svg);
  writeFileSync(new URL('README.md', root), page);
  console.log(`Built ${Object.keys(files).length} images`);
}

if (import.meta.main) await main();
