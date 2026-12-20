import { NextResponse } from "next/server";

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ActiveRepoCommit {
  repoName: string;
  repoUrl: string;
  language: string | null;
  pushedAt: string | null;
  commitAvailable: boolean;
  commitMessage: string | null;
  commitSha: string | null;
  commitUrl: string | null;
  committedAt: string | null;
}

export interface GitHubActivityResponse {
  available: boolean;
  username: string;
  profileUrl: string;
  days: GitHubContributionDay[];
  totalLast30Days: number;
  activeDays: number;
  activeRepos: ActiveRepoCommit[];
  source?: "github-graphql" | "contributions-api";
  error?: string;
}

const USERNAME = "ParitoshJ1";
const PROFILE_URL = `https://github.com/${USERNAME}`;

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "paritosh-jain-portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

function countToLevel(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (maxCount <= 1) return 2;
  const ratio = count / maxCount;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function truncateFirstLine(message: string, maxLen = 96): string {
  const firstLine = message.split(/\r?\n/)[0]?.trim() || "";
  if (firstLine.length <= maxLen) return firstLine;
  return `${firstLine.slice(0, maxLen - 1).trimEnd()}…`;
}

async function fetchViaGraphQL(
  token: string
): Promise<GitHubContributionDay[] | null> {
  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - 29);

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "paritosh-jain-portfolio",
    },
    body: JSON.stringify({
      query,
      variables: {
        login: USERNAME,
        from: from.toISOString(),
        to: to.toISOString(),
      },
    }),
    next: { revalidate: 1800 },
  });

  if (!res.ok) return null;
  const json = await res.json();
  const weeks =
    json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!Array.isArray(weeks)) return null;

  const flat: Array<{ date: string; count: number }> = [];
  for (const week of weeks) {
    if (Array.isArray(week?.contributionDays)) {
      for (const d of week.contributionDays) {
        flat.push({
          date: String(d.date),
          count: Number(d.contributionCount ?? 0),
        });
      }
    }
  }

  const last30 = flat.slice(-30);
  if (last30.length === 0) return null;
  const maxCount = Math.max(...last30.map((d) => d.count), 1);

  return last30.map((d) => ({
    date: d.date,
    count: d.count,
    level: countToLevel(d.count, maxCount),
  }));
}

async function fetchViaPublicApi(): Promise<GitHubContributionDay[] | null> {
  const res = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(USERNAME)}?y=last`,
    {
      headers: {
        Accept: "application/json",
        "User-Agent": "paritosh-jain-portfolio",
      },
      next: { revalidate: 1800 },
    }
  );

  if (!res.ok) return null;
  const json = await res.json();
  const raw = json?.contributions;
  if (!Array.isArray(raw) || raw.length === 0) return null;

  const last30 = raw.slice(-30);
  return last30.map(
    (item: { date?: string; count?: number; level?: number }) => {
      const count = Math.max(0, Number(item.count ?? 0));
      const rawLevel = Number(item.level ?? 0);
      const level = Math.min(4, Math.max(0, Math.round(rawLevel))) as
        | 0
        | 1
        | 2
        | 3
        | 4;
      return {
        date: String(item.date ?? ""),
        count,
        level,
      };
    }
  );
}

interface RawGitHubRepo {
  name?: string;
  html_url?: string;
  language?: string | null;
  fork?: boolean;
  pushed_at?: string | null;
}

interface RawGitHubCommit {
  sha?: string;
  html_url?: string;
  commit?: {
    message?: string;
    author?: { date?: string };
    committer?: { date?: string };
  };
}

async function fetchTop2ActiveRepoCommits(): Promise<ActiveRepoCommit[]> {
  try {
    const reposRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(USERNAME)}/repos?sort=pushed&per_page=6`,
      {
        headers: githubHeaders(),
        next: { revalidate: 1800 },
      }
    );

    if (!reposRes.ok) return [];
    const reposJson = (await reposRes.json()) as RawGitHubRepo[];
    if (!Array.isArray(reposJson) || reposJson.length === 0) return [];

    const nonForks = reposJson.filter((r) => !r.fork && r.name);
    const chosen = (nonForks.length >= 2 ? nonForks : reposJson.filter((r) => r.name)).slice(
      0,
      2
    );

    const results = await Promise.all(
      chosen.map(async (repo): Promise<ActiveRepoCommit> => {
        const repoName = String(repo.name);
        const repoUrl = repo.html_url || `${PROFILE_URL}/${repoName}`;
        const base: ActiveRepoCommit = {
          repoName,
          repoUrl,
          language: repo.language ?? null,
          pushedAt: repo.pushed_at ?? null,
          commitAvailable: false,
          commitMessage: null,
          commitSha: null,
          commitUrl: null,
          committedAt: null,
        };

        try {
          const commitRes = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(USERNAME)}/${encodeURIComponent(repoName)}/commits?per_page=1`,
            {
              headers: githubHeaders(),
              next: { revalidate: 1800 },
            }
          );

          if (!commitRes.ok) return base;
          const commits = (await commitRes.json()) as RawGitHubCommit[];
          const latest = Array.isArray(commits) ? commits[0] : null;
          if (!latest || !latest.sha || !latest.commit?.message) return base;

          return {
            ...base,
            commitAvailable: true,
            commitMessage: truncateFirstLine(latest.commit.message),
            commitSha: latest.sha.slice(0, 7),
            commitUrl: latest.html_url || `${repoUrl}/commit/${latest.sha}`,
            committedAt:
              latest.commit.author?.date ||
              latest.commit.committer?.date ||
              repo.pushed_at ||
              null,
          };
        } catch {
          return base;
        }
      })
    );

    return results;
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const [daysResult, activeRepos] = await Promise.all([
      (async () => {
        let days: GitHubContributionDay[] | null = null;
        let source: "github-graphql" | "contributions-api" =
          "contributions-api";

        if (process.env.GITHUB_TOKEN) {
          days = await fetchViaGraphQL(process.env.GITHUB_TOKEN);
          if (days) source = "github-graphql";
        }
        if (!days) {
          days = await fetchViaPublicApi();
          source = "contributions-api";
        }
        return { days, source };
      })(),
      fetchTop2ActiveRepoCommits(),
    ]);

    const { days, source } = daysResult;

    if (!days || days.length === 0) {
      const unavailablePayload: GitHubActivityResponse = {
        available: false,
        username: USERNAME,
        profileUrl: PROFILE_URL,
        days: [],
        totalLast30Days: 0,
        activeDays: 0,
        activeRepos,
        error: "Live activity temporarily unavailable",
      };
      return NextResponse.json(unavailablePayload);
    }

    const totalLast30Days = days.reduce((sum, d) => sum + d.count, 0);
    const activeDays = days.filter((d) => d.count > 0).length;

    const payload: GitHubActivityResponse = {
      available: true,
      username: USERNAME,
      profileUrl: PROFILE_URL,
      days,
      totalLast30Days,
      activeDays,
      activeRepos,
      source,
    };

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
      },
    });
  } catch {
    const unavailablePayload: GitHubActivityResponse = {
      available: false,
      username: USERNAME,
      profileUrl: PROFILE_URL,
      days: [],
      totalLast30Days: 0,
      activeDays: 0,
      activeRepos: [],
      error: "Live activity temporarily unavailable",
    };
    return NextResponse.json(unavailablePayload);
  }
}
