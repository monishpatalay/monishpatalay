// Writes README.md: one <picture> per panel, plus the pull requests as real links.
import { esc } from './svg.mjs';
import { listed, longDate } from './pulls.mjs';
import { slug } from './panels/projects.mjs';
import { signalName } from './panels/signals.mjs';

const PHONE = '(max-width: 900px)'; // GitHub's README column is under 500px wide up to here
const alt = (svg) => svg.match(/<title>([\s\S]*?)<\/title>/)[1];
const markdown = (s) => s.replace(/[\\`*_{}[\]<>()#+.!|~$-]/g, '\\$&');

const panel = (name, files) => `<p>
<picture>
  <source media="${PHONE}" srcset="dist/${name}-phone.svg">
  <img src="dist/${name}.svg" width="100%" alt="${alt(files[name])}">
</picture>
</p>`;

const image = (name, files, width) => `<img src="dist/${name}.svg" width="${width}" alt="${alt(files[name])}">`;
const link = (url, body) => `<a href="${esc(url)}">${body}</a>`;

export function readme(data, profile, files) {
  const rows = listed(data.prs.list, profile.login).map((pr) =>
    `| ${pr.state === 'MERGED' ? 'Merged' : 'Open'} | ${longDate(pr.mergedAt ?? pr.createdAt)} | ${markdown(pr.repository.nameWithOwner)} | [${markdown(pr.title)}](${pr.url}) |`);
  return `<!-- Built by src/build.mjs. Edit profile.json, not this file. -->
<div align="center">

${panel('orrery', files)}

${profile.links.map((l) => link(l.url, image(signalName(l), files, 270))).join(' ')}

${panel('about', files)}

${panel('constellations', files)}

${data.pinned.map((pin) => link(pin.url, image(slug(pin), files, 415))).join(' ')}

${panel('comets', files)}

</div>

<details>
<summary>Open and merged pull requests, with links</summary>

| Status | Date | Repository | Pull request |
| --- | --- | --- | --- |
${rows.join('\n')}

</details>

<div align="center">

${panel('year', files)}

</div>
`;
}
