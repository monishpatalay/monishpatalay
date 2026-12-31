// Writes README.md: one <picture> per panel, plus the pull requests as real links.
import { esc } from './svg.mjs';
import { flights, longDate } from './flights.mjs';
import { slug } from './panels/passes.mjs';

const PHONE = '(max-width: 900px)'; // GitHub's README column is under 500px wide up to here
const DARK = '(prefers-color-scheme: dark)';
const alt = (svg) => svg.match(/<title>([\s\S]*?)<\/title>/)[1];
const source = (media, file) => `  <source media="${media}" srcset="dist/${file}.svg">`;
const markdown = (s) => s.replace(/[\\`*_{}[\]<>()#+.!|~$-]/g, '\\$&');

// When a visitor picks a theme on GitHub itself, its script rewrites every source that mentions
// a colour scheme and drops any width condition. So only one source may name a scheme, and
// phones get the night scene in both themes.
function themed(name, files) {
  return `<p>
<picture>
${source(PHONE, `${name}-phone`)}
${source(DARK, `${name}-night`)}
  <img src="dist/${name}-day.svg" width="100%" alt="${alt(files[`${name}-day`])}">
</picture>
</p>`;
}

const single = (name, files) => `<p>
<picture>
${source(PHONE, `${name}-phone`)}
  <img src="dist/${name}.svg" width="100%" alt="${alt(files[name])}">
</picture>
</p>`;

const image = (name, files, width) => `<img src="dist/${name}.svg" width="${width}" alt="${alt(files[name])}">`;
const link = (url, body) => `<a href="${esc(url)}">${body}</a>`;

export function readme(data, profile, files) {
  const rows = flights(data.prs.list, profile.login).map((pr) =>
    `| ${pr.state === 'MERGED' ? 'Merged' : 'Open'} | ${longDate(pr.mergedAt ?? pr.createdAt)} | ${markdown(pr.repository.nameWithOwner)} | [${markdown(pr.title)}](${pr.url}) |`);
  return `<!-- Built by src/build.mjs. Edit profile.json, not this file. -->
<div align="center">

${themed('hero', files)}

${profile.links.map((l) => link(l.url, image(`gate-${l.gate.toLowerCase()}`, files, 270))).join(' ')}

${image('passport-identity', files, 415)}${image('passport-stamps', files, 415)}

${single('trunk', files)}

${single('board', files)}

</div>

<details>
<summary>Open and merged pull requests, with links</summary>

| Status | Date | Repository | Pull request |
| --- | --- | --- | --- |
${rows.join('\n')}

</details>

<div align="center">

${data.pinned.map((pin) => link(pin.url, image(slug(pin), files, 415))).join(' ')}

${themed('window', files)}

</div>
`;
}
