// Yellow gate signs: one linked image per social profile.
import { INK, at, circle, page, path, rect, text } from '../svg.mjs';

const [W, H] = [270, 92];
const GUTTER = 8; // clear space below, for when signs wrap onto several rows
const line = (d) => path(d, 'none', `stroke="${INK.yellow}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`);
const ICONS = {
  globe: circle(0, 0, 13, 'none', `stroke="${INK.yellow}" stroke-width="3"`) + line('M-13 0H13M0 -13C-8 -5 -8 5 0 13M0 -13C8 -5 8 5 0 13'),
  people: circle(-6, -6, 5, INK.yellow) + circle(8, -4, 4, INK.yellow) + path('M-15 12C-15 1 3 1 3 12Z', INK.yellow) + path('M5 12C5 7 4 5 3 3C9 1 15 4 15 12Z', INK.yellow),
  mail: line('M-14 -9H14V10H-14ZM-14 -9L0 3L14 -9'),
};

const sign = (link, i) => page({
  w: W, h: H + GUTTER, fonts: ['cond', 'body'],
  title: `Gate ${link.gate}: ${link.name}, ${link.label}`,
  css: `@keyframes nudge{0%,70%,100%{transform:translateX(0)}80%{transform:translateX(6px)}}.go{animation:nudge 4s ${i * 0.5}s ease-in-out infinite}`,
  body: `${rect(0, 0, W, H, INK.yellow, 'rx="8"')}${rect(8, 8, 60, H - 16, INK.black, 'rx="5"')}
${at(38, 32, ICONS[link.icon] ?? ICONS.globe)}${text(38, 74, 22, INK.yellow, link.gate, { anchor: 'middle', spacing: 1 })}
${text(80, 45, 33, INK.black, link.name)}${text(80, 69, 14.5, INK.black, link.label, { font: 'body' })}
<g class="go">${path('M236 28H254M246 20L254 28L246 36', 'none', `stroke="${INK.black}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`)}</g>`,
});

export const signs = (profile) => Object.fromEntries(profile.links.map((link, i) => [`gate-${link.gate.toLowerCase()}`, sign(link, i)]));
