// Contact links, drawn as three beacons in orbit.
import { INK, at, circle, line, page, path, shrink, text } from '../svg.mjs';

const [W, H] = [270, 92];
const ICONS = {
  globe: circle(0, 0, 12, 'none', `stroke="${INK.brass}" stroke-width="2"`) + line('M-12 0H12M0 -12C-7 -5 -7 5 0 12M0 -12C7 -5 7 5 0 12', INK.brass, 2),
  people: circle(-5, -5, 4.5, INK.brass) + circle(8, -3, 3.6, INK.brass) + path('M-14 11C-14 1 4 1 4 11ZM6 11C6 7 5 5 4 3C9 1 15 4 15 11Z', INK.brass),
  mail: line('M-13 -9H13V9H-13ZM-13 -9L0 3L13 -9', INK.brass, 2),
};

export const signalName = (link) => `signal-${link.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

const signal = (link) => page({
  w: W, h: H, gap: 8, title: `${link.name}: ${link.label}`,
  css: '@keyframes orbit{to{transform:rotate(360deg)}}.orbit{animation:orbit 9s linear infinite}',
  body: `${at(48, 46, `${circle(0, 0, 29, 'none', `stroke="${INK.brass}" stroke-opacity=".5" stroke-dasharray="2 5"`)}${ICONS[link.icon] ?? ICONS.globe}<g class="orbit">${circle(29, 0, 4, INK.ivory)}</g>`)}
${text(92, 43, 27, INK.ivory, link.name)}${text(92, 66, shrink(link.label, 14, W - 114), INK.dim, link.label, { font: 'body' })}`,
});

export const signals = (_, profile) => Object.fromEntries(profile.links.map((link) => [signalName(link), signal(link)]));
