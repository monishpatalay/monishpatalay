// One card per pinned repository, showing the planet it has in the hero.
import { INK, at, circle, page, shrink, text } from '../svg.mjs';
import { PLANET_DEFS, accent, hasRing, planet } from '../planet.mjs';

const [W, H] = [415, 176];
const ORDER = ['one', 'two', 'three', 'four', 'five', 'six']; // GitHub allows six pins

export const slug = (pin) => `planet-${pin.nameWithOwner.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
export const pretty = (name) => (name.replace(/-App$/i, '').split('-').filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1)).join(' ') || name);
const host = (url) => { try { return new URL(url).host; } catch { return ''; } };

export function wrap(value, max, lines) {
  const words = value.split(/\s+/).map((word) => (word.length > max ? `${word.slice(0, max - 1)}…` : word));
  const out = words.slice(1).reduce((acc, word) => {
    const next = `${acc.at(-1)} ${word}`;
    return next.length <= max ? [...acc.slice(0, -1), next] : [...acc, word];
  }, [words[0]]);
  return out.length <= lines ? out : [...out.slice(0, lines - 1), `${out[lines - 1].slice(0, max - 1)}…`];
}

function card(pin, i, profile) {
  const name = pretty(pin.name);
  const blurb = profile.projects[pin.name] ?? pin.description ?? '';
  const guest = pin.owner.login !== profile.login;
  const facts = [pin.primaryLanguage?.name, host(pin.homepageUrl ?? '')].filter(Boolean).join('  ·  ');
  return page({
    w: W, h: H, gap: 8,
    title: `${name}${guest ? `, contributed to ${pin.nameWithOwner}` : ''}. ${blurb}. ${facts}`,
    css: '@keyframes turn{to{transform:translateX(-200px)}}.turn{animation:turn 40s linear infinite}',
    defs: `${PLANET_DEFS}<radialGradient id="glow"><stop offset=".35" stop-color="${accent(i)}" stop-opacity=".28"/><stop offset="1" stop-color="${accent(i)}" stop-opacity="0"/></radialGradient>`,
    body: `${circle(W - 66, 82, 130, 'url(#glow)')}${at(W - 66, 82, planet(i, hasRing(i) ? 36 : 54))}
${text(22, 34, 17, accent(i), guest ? 'Visiting contributor' : `Planet ${ORDER[i]}`, { font: 'italic' })}
${text(22, 66, shrink(name, 29, 262), INK.ivory, name)}
${wrap(blurb, 37, 3).map((l, k) => text(22, 90 + k * 18, 14.2, INK.dim, l, { font: 'body' })).join('')}
${text(22, 158, shrink(facts, 14, W - 44), INK.ivory, facts, { font: 'body' })}`,
  });
}

export const projects = (data, profile) => Object.fromEntries(data.pinned.map((pin, i) => [slug(pin), card(pin, i, profile)]));
