// Everything the cards show comes from here: public GitHub data, nothing typed in by hand.
// REST for profile/repos/languages/latest commits, GraphQL (needs a token) or the public
// contributions page for the calendar.

const API = 'https://api.github.com';

export async function fetchAll({ user, token, featured }) {
  const headers = {
    'User-Agent': 'profile-cards',
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const get = async (path) => {
    const res = await fetch(API + path, { headers });
    if (!res.ok) throw new Error(`GET ${path} -> ${res.status} ${await res.text().then((t) => t.slice(0, 120))}`);
    return res.json();
  };

  const [profile, repoList] = await Promise.all([
    get(`/users/${user}`),
    get(`/users/${user}/repos?per_page=100&type=owner&sort=pushed`),
  ]);
  const repos = repoList
    .filter((r) => !r.fork && !r.archived)
    .map((r) => ({
      name: r.name,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      description: r.description,
      homepage: r.homepage || null,
      createdAt: r.created_at,
      pushedAt: r.pushed_at,
    }));

  const languages = {};
  await Promise.all(
    repos.map(async (r) => {
      const l = await get(`/repos/${user}/${r.name}/languages`);
      for (const [k, v] of Object.entries(l)) languages[k] = (languages[k] || 0) + v;
    }),
  );

  // latest commit per repo for the git log, and commit times for the clock
  const heads = {};
  const commitTimes = [];
  await Promise.all(
    featured.map(async (name) => {
      const list = await get(`/repos/${user}/${name}/commits?per_page=100`);
      if (list[0]) heads[name] = { sha: list[0].sha.slice(0, 7), date: list[0].commit.committer.date };
      // only my own commits count: teammates and shared authors are skipped, and commits whose
      // email isn't linked to an account are matched by author name
      for (const c of list) {
        const login = c.author?.login === 'invalid-email-address' ? null : c.author?.login;
        const mine = login ? login === user : /^muhamm+ad[- ]ahmed/i.test(c.commit.author.name);
        if (mine) commitTimes.push(c.commit.author.date);
      }
    }),
  );
  commitTimes.sort();

  let calendar;
  if (token) {
    try {
      calendar = await calendarGraphQL(user, headers);
    } catch (e) {
      console.warn(`graphql calendar failed (${e.message}), falling back to the public page`);
    }
  }
  calendar ||= await calendarPage(user);

  return {
    fetchedAt: new Date().toISOString(),
    user: { login: profile.login, name: profile.name, followers: profile.followers, publicRepos: profile.public_repos },
    repos,
    languages,
    heads,
    commitTimes,
    calendar,
  };
}

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

async function calendarGraphQL(user, headers) {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
    weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
  const res = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: user } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || res.status).slice(0, 200));
  const days = json.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount, level: LEVEL[d.contributionLevel] ?? 0 }));
  return { source: 'graphql', days };
}

// github.com/users/<user>/contributions: the same calendar the profile page shows
async function calendarPage(user) {
  const res = await fetch(`https://github.com/users/${user}/contributions`, {
    headers: { 'User-Agent': 'profile-cards', Accept: 'text/html' },
  });
  if (!res.ok) throw new Error(`contributions page -> ${res.status}`);
  return { source: 'page', days: parseContributions(await res.text()) };
}

export function parseContributions(html) {
  const tips = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tips.set(m[1], m[2]);
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    const date = tag.match(/data-date="([\d-]+)"/)?.[1];
    if (!date) continue;
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const level = +(tag.match(/data-level="(\d)"/)?.[1] ?? 0);
    const count = +((tips.get(id) || '').match(/^(\d+) contribution/)?.[1] ?? 0);
    days.push({ date, count, level });
  }
  if (days.length < 300) throw new Error(`contributions page: parsed only ${days.length} days`);
  days.sort((a, b) => a.date.localeCompare(b.date));
  return days;
}
