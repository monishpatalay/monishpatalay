// Pull requests in the order the board shows them, and the date style used across panels.
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export const longDate = (iso) => { const d = new Date(iso); return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };

// Other people's projects first, landed before boarding, biggest project on top. Closed ones are left out.
export function flights(list, login) {
  const own = (pr) => Number(pr.repository.nameWithOwner.startsWith(`${login}/`));
  return list.filter((pr) => pr.state !== 'CLOSED').toSorted((a, b) =>
    own(a) - own(b) || a.state.localeCompare(b.state) || b.repository.stargazerCount - a.repository.stargazerCount || b.number - a.number);
}
