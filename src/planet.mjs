// Six planets, one per pinned project. Drawn 200 units wide, then scaled.
import { circle, path, r, random, range } from './svg.mjs';

const waves = (size) => range(8).map((i) => `q25 ${i % 2 ? size : -size} 50 0`).join('');
const bands = (rows) => (dark, light) => rows.map(([y, h, wave], i) =>
  path(`M-200 ${y}${waves(wave)}v${h}H-200z`, i % 2 ? light : dark, 'opacity=".5"')).join('');
function craters(dark, light) {
  const rnd = random('craters');
  return range(13).map((i) => {
    const [x, y, size] = [rnd() * 200 - 100, rnd() * 180 - 90, 7 + rnd() * 15];
    return [x, x + 200, x - 200].map((cx) => circle(cx, y, size, dark, 'opacity=".45"') + circle(cx - size * 0.16, y - size * 0.16, size * 0.74, i % 3 ? dark : light, 'opacity=".35"')).join('');
  }).join('');
}
const LAND = 'M-90 -30q20 -34 52 -24q14 18 -6 30q8 22 -14 40q-22 -4 -20 -22q-18 -4 -12 -24zM6 -52q30 -20 54 -2q10 22 -16 26q-30 8 -38 -24zM20 8q34 -14 46 12q-4 34 -30 44q-22 -14 -16 -56zM-52 56q22 -10 34 4q-10 16 -34 10z';
const ICE = 'M-100 -76q50 10 100 0t100 0v-40h-200zM-100 84q50 -8 100 0t100 0v40h-200z';
const continents = () => [0, 200, -200].map((dx) => `<g transform="translate(${dx})">${path(LAND, '#69c08a', 'opacity=".85"')}${path(ICE, '#fff', 'opacity=".75"')}</g>`).join('');

const KINDS = [
  { tones: ['#ffb084', '#e0492f', '#7c1a1c'], surface: bands([[-70, 20, 8], [-34, 14, 12], [-4, 26, 10], [40, 12, 9], [66, 20, 6]]) },
  { tones: ['#b6f5e3', '#2fae9d', '#0c4a55'], surface: bands([[-78, 24, 4], [-40, 12, 5], [-16, 30, 5], [30, 10, 6], [54, 24, 4]]) },
  { tones: ['#fff0c2', '#e0ab4a', '#75491a'], surface: bands([[-66, 16, 3], [-36, 22, 3], [2, 12, 3], [28, 26, 3], [68, 12, 3]]), ring: '#f3d9a0' },
  { tones: ['#a8d8ff', '#2f78dc', '#0e2a68'], surface: continents },
  { tones: ['#f7c6ff', '#a653cc', '#431766'], surface: bands([[-80, 18, 12], [-46, 24, 14], [-6, 16, 12], [26, 28, 14], [70, 14, 10]]) },
  { tones: ['#dcefb2', '#74a653', '#24491f'], surface: craters },
];

export const PLANET_DEFS = `${KINDS.map(({ tones: [light, mid, dark] }, i) => `<radialGradient id="p${i}" cx=".34" cy=".3" r=".8"><stop stop-color="${light}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`).join('')}
<radialGradient id="shade" cx=".33" cy=".28" r=".78"><stop offset=".45" stop-color="#050818" stop-opacity="0"/><stop offset="1" stop-color="#050818" stop-opacity=".82"/></radialGradient><clipPath id="disc"><circle r="100"/></clipPath>
<clipPath id="back"><path d="M-240 -120H240V0H-240Z"/></clipPath><clipPath id="front"><path d="M-240 0H240V120H-240Z"/></clipPath>`;
export const accent = (i) => KINDS[i % KINDS.length].tones[0];
export const hasRing = (i) => Boolean(KINDS[i % KINDS.length].ring);

// The surface pattern repeats every 200 units, so sliding a `.turn` group by 200 spins the planet.
export function planet(i, radius) {
  const k = i % KINDS.length;
  const { tones, surface, ring } = KINDS[k];
  const hoop = (side) => (ring ? `<g transform="rotate(-16)"><g clip-path="url(#${side})"><ellipse rx="172" ry="44" fill="none" stroke="${ring}" stroke-width="20" opacity=".75"/><ellipse rx="142" ry="35" fill="none" stroke="${ring}" stroke-width="7" opacity=".45"/></g></g>` : '');
  const skin = surface(tones[2], tones[0]);
  return `<g transform="scale(${r(radius / 100)})">${hoop('back')}${circle(0, 0, 100, `url(#p${k})`)}<g clip-path="url(#disc)"><g transform="rotate(-14)"><g class="turn">${skin}</g></g></g>${circle(0, 0, 100.5, 'url(#shade)')}${hoop('front')}</g>`;
}
