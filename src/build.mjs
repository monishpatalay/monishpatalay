// Fetches live GitHub data and rebuilds dist/ and README.md.
// Run: GITHUB_TOKEN=$(gh auth token) node src/build.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { load } from './github.mjs';
import { readme } from './readme.mjs';
import { orrery } from './panels/orrery.mjs';
import { signals } from './panels/signals.mjs';
import { about } from './panels/about.mjs';
import { constellations } from './panels/constellations.mjs';
import { projects } from './panels/projects.mjs';
import { comets } from './panels/comets.mjs';
import { year } from './panels/year.mjs';

export function render(data, profile) {
  const panels = Object.entries({ orrery, about, constellations, comets, year })
    .flatMap(([name, draw]) => [[name, draw(data, profile, false)], [`${name}-phone`, draw(data, profile, true)]]);
  const files = { ...Object.fromEntries(panels), ...signals(data, profile), ...projects(data, profile) };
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
