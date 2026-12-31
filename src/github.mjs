// Reads everything the panels need from GitHub's GraphQL API.
const API = 'https://api.github.com/graphql';
const MAX_PRS = 100; // ponytail: newest 100 PRs feed the board; the totals come from issueCount, so they stay exact

const PR_FIELDS = `... on PullRequest {
  title url number state createdAt mergedAt
  repository { name nameWithOwner stargazerCount }
}`;

async function query(token, text, variables) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-readme' },
    body: JSON.stringify({ query: text, variables }),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status} ${res.statusText}`);
  const json = await res.json();
  if (json.errors) throw new Error(`GitHub query failed: ${json.errors.map((e) => e.message).join('; ')}`);
  return json.data;
}

const fetchProfile = (token, login) => query(token, `query($login: String!, $all: String!, $merged: String!) {
  user(login: $login) {
    databaseId createdAt
    contributionsCollection { contributionCalendar {
      totalContributions
      weeks { contributionDays { date weekday contributionCount contributionLevel } }
    } }
    pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository {
      name nameWithOwner description url homepageUrl stargazerCount
      owner { login } primaryLanguage { name }
    } } }
  }
  prs: search(query: $all, type: ISSUE, first: ${MAX_PRS}) { issueCount nodes { ${PR_FIELDS} } }
  merged: search(query: $merged, type: ISSUE) { issueCount }
}`, {
  login,
  all: `author:${login} is:pr is:public sort:created-desc`,
  merged: `author:${login} is:pr is:public is:merged`,
});

// The API only sums contributions over one year at a time.
async function fetchAllTime(token, login, createdAt, now) {
  const first = new Date(createdAt).getUTCFullYear();
  const years = Array.from({ length: now.getUTCFullYear() - first + 1 }, (_, i) => first + i);
  const parts = years.map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
    contributionCalendar { totalContributions } }`);
  const { user } = await query(token, `query($login: String!) { user(login: $login) { ${parts.join('\n')} } }`, { login });
  return Object.values(user).reduce((sum, y) => sum + y.contributionCalendar.totalContributions, 0);
}

export async function load(token, login, now = new Date()) {
  const { user, prs, merged } = await fetchProfile(token, login);
  if (!user) throw new Error(`No GitHub user called ${login}`);
  const { totalContributions, weeks } = user.contributionsCollection.contributionCalendar;
  return {
    id: user.databaseId,
    since: user.createdAt,
    allTime: await fetchAllTime(token, login, user.createdAt, now),
    year: { total: totalContributions, weeks: weeks.map((w) => w.contributionDays) },
    prs: { raised: prs.issueCount, merged: merged.issueCount, list: prs.nodes },
    pinned: user.pinnedItems.nodes,
  };
}
