// Pull requests in the order the page lists them, and the date style used across panels.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthName = (iso) => MONTHS[new Date(iso).getUTCMonth()];
export const longDate = (iso) => { const d = new Date(iso); return `${d.getUTCDate()} ${monthName(iso)} ${d.getUTCFullYear()}`; };

const isOwn = (pr, login) => pr.repository.nameWithOwner.startsWith(`${login}/`);

// Other people's projects first, merged before open, biggest project on top. Closed ones are left out.
export function listed(list, login) {
  return list.filter((pr) => pr.state !== 'CLOSED').toSorted((a, b) =>
    isOwn(a, login) - isOwn(b, login) || a.state.localeCompare(b.state) || b.repository.stargazerCount - a.repository.stargazerCount || b.number - a.number);
}

// Names of other people's repositories that merged a pull request, newest merge first.
export function mergedElsewhere(list, login) {
  const merged = list.filter((pr) => pr.state === 'MERGED' && !isOwn(pr, login)).toSorted((a, b) => b.mergedAt.localeCompare(a.mergedAt));
  return [...Map.groupBy(merged, (pr) => pr.repository.nameWithOwner).values()].map(([pr]) => pr.repository.name);
}
