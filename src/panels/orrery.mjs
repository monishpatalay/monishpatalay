// The hero: Monish is the sun, pinned projects are planets, merged pull requests are comets.
import { readFileSync } from 'node:fs';
import { INK, SUN_DEFS, at, circle, page, path, r, rect, sunRays, text } from '../svg.mjs';
import { PLANET_DEFS, planet } from '../planet.mjs';
import { mergedElsewhere } from '../pulls.mjs';
import { pretty } from './projects.mjs';

const WIDE = { w: 840, h: 640, cy: 338, tilt: 0.42, sun: 60, orbits: [128, 174, 222, 268, 314, 360], sizes: [13, 17, 13, 19, 15, 18], name: [70, 60, 30, 22], stats: [560, 46, 17], comets: [[694, 160], [100, 176], [86, 478]] };
const PHONE = { w: 400, h: 640, cy: 318, tilt: 0.74, sun: 44, orbits: [76, 98, 120, 142, 163, 184], sizes: [9, 11, 8, 12, 10, 12], name: [62, 47, 26, 19], stats: [534, 38, 16], comets: [[290, 134], [54, 156], [52, 462]] };
const START = [28, 205, 318, 118, 236, 350]; // degrees: where each planet sits before it moves
const YEAR = [48, 66, 86, 108, 132, 160]; // seconds per lap, slower further out
const PORTRAIT = JSON.parse(readFileSync(new URL('../portrait.json', import.meta.url), 'utf8'));
const FACE = { x: 24, y: 23.5, radius: 22 }; // the part of the portrait grid that fits the sun

function sun(radius) {
  const step = radius / (FACE.radius + 1.2);
  const dots = PORTRAIT.flatMap((row, j) => [...row].map((level, i) => {
    const [dx, dy] = [i + 0.5 - FACE.x, j + 0.5 - FACE.y];
    const size = (parseInt(level, 16) / 15) * step * 0.64;
    return Math.hypot(dx, dy) > FACE.radius || size < 0.22 ? '' : `M${r(dx * step - size)} ${r(dy * step)}a${r(size)} ${r(size)} 0 1 0 ${r(size * 2)} 0a${r(size)} ${r(size)} 0 1 0 ${r(-size * 2)} 0`;
  }));
  return `${circle(0, 0, radius * 2.9, 'url(#corona)', 'class="breathe"')}<g class="rays">${sunRays(radius, 48, 26)}</g>${circle(0, 0, radius + 4, '#ffb648')}${circle(0, 0, radius, 'url(#sun)')}${path(dots.join(''), '#5a1b06')}`;
}

// Squash and turn the orbit, then undo both on the planet, so it travels an ellipse but stays
// round and upright. With motion off it rests at its start angle.
function orbiting(i, radius, tilt, body) {
  const lap = `style="animation-duration:${YEAR[i]}s"`;
  return `<g transform="scale(1 ${tilt}) rotate(${START[i]})"><g class="orbit" ${lap}><g transform="translate(${radius})"><g class="counter" ${lap}><g transform="rotate(${-START[i]}) scale(1 ${r(1 / tilt)})">${body}</g></g></g></g></g>`;
}

const comet = (name, i, [x, y]) => at(x, y, `<g class="comet" style="animation-delay:${-i * 5}s">${path('M0 0L92 -29L96 -17Z', 'url(#tail)')}${circle(0, 0, 7, '#bfe6ff', 'opacity=".35"')}${circle(0, 0, 3.4, '#fff')}${text(0, 23, 16, INK.dim, name, { font: 'italic', anchor: 'middle' })}</g>`);

function figures(data, { w, stats: [y, size, small] }, narrow) {
  const cells = [[data.allTime, 'contributions', 'all time'], [data.prs.raised, 'pull requests', 'raised'], [data.prs.merged, 'pull requests', 'merged']];
  return cells.map(([value, what, when], i) => {
    const x = (w / 3) * (i + 0.5);
    const lines = narrow ? [what, when] : [`${what} ${when}`];
    return text(x, y, size, INK.ivory, value.toLocaleString('en-US'), { anchor: 'middle' }) + lines.map((l, k) => text(x, y + 22 + k * 18, small, INK.brass, l, { font: 'italic', anchor: 'middle' })).join('');
  }).join('');
}

export function orrery(data, profile, narrow) {
  const layout = narrow ? PHONE : WIDE;
  const { w, h, cy, tilt, orbits, sizes, name: [nameY, nameSize, roleGap, roleSize] } = layout;
  const cx = w / 2;
  const role = profile.about.occupation;
  const pins = data.pinned.slice(0, orbits.length);
  // Phones have no room for names here; the project cards show the same planets with names.
  const label = (pin, i) => (narrow ? '' : text(0, sizes[i] + 18, 16, INK.ivory, pretty(pin.name), { anchor: 'middle' }));
  const worlds = pins.map((pin, i) => orbiting(i, orbits[i], tilt, planet(i, sizes[i]) + label(pin, i))).join('');
  const rings = pins.map((_, i) => `<ellipse cx="${cx}" cy="${cy}" rx="${orbits[i]}" ry="${r(orbits[i] * tilt)}" fill="none" stroke="${INK.brass}" stroke-opacity=".34" ${i % 2 ? 'stroke-dasharray="2 6"' : ''}/>`).join('');
  const comets = mergedElsewhere(data.prs.list, profile.login).slice(0, 3).map((repo, i) => comet(repo, i, layout.comets[i])).join('');
  // Every planet is drawn twice, clipped to the far and near side, so it really passes behind the sun.
  const side = (id) => `<g clip-path="url(#${id})">${at(cx, cy, worlds)}</g>`;
  return page({
    w, h,
    title: `${profile.given} ${profile.surname}, ${role}, drawn as a sun with ${pins.length} pinned projects in orbit. ${data.allTime} contributions, ${data.prs.raised} pull requests raised, ${data.prs.merged} merged.`,
    css: `@keyframes orbit{to{transform:rotate(360deg)}}@keyframes counter{to{transform:rotate(-360deg)}}.orbit{animation:orbit linear infinite}.counter{animation:counter linear infinite}
.rays{animation:orbit 120s linear infinite}@keyframes breathe{50%{transform:scale(1.07)}}.breathe{animation:breathe 7s ease-in-out infinite}
@keyframes comet{0%{transform:translate(150px,-47px);opacity:0}12%{opacity:1}40%{transform:none;opacity:1}80%{transform:none;opacity:1}100%{transform:translate(-90px,28px);opacity:0}}.comet{animation:comet 15s linear infinite}`,
    defs: `${PLANET_DEFS}${SUN_DEFS}<linearGradient id="tail"><stop stop-color="#dff3ff" stop-opacity=".95"/><stop offset="1" stop-color="#8fc7ff" stop-opacity="0"/></linearGradient>
<clipPath id="far">${rect(0, 0, w, cy + 0.4, '#000')}</clipPath><clipPath id="near">${rect(0, cy - 0.4, w, h, '#000')}</clipPath>`,
    body: `${rings}${comets}${side('far')}${at(cx, cy, sun(layout.sun))}${side('near')}
${text(cx, nameY, nameSize, INK.ivory, `${profile.given} ${profile.surname}`, { anchor: 'middle' })}${text(cx, nameY + roleGap, roleSize, INK.brass, role, { font: 'italic', anchor: 'middle' })}
${figures(data, layout, narrow)}${text(cx, h - 20, 14, INK.dim, narrow ? 'Planets: pinned projects. Comets: merged work.' : 'The planets are pinned projects. The comets are projects that merged a pull request.', { font: 'body', anchor: 'middle' })}`,
  });
}
