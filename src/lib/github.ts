import { portfolioData, type GitHubRepoSummary } from "@/data/portfolio";

interface GitHubApiRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  fork: boolean;
}

const FALLBACK_DESCRIPTIONS: Record<string, string> = {
  "ml-astro-workspace":
    "Astronomy & tabular ML pipelines, evaluation metrics, and reproducible experiments.",
  "Autonomous-Drones-SoC":
    "Autonomous UAV, OpenCV perception, and ROS 2 / Gazebo simulation modules.",
  portfolio:
    "Deep-Field Observatory portfolio & live-data /cosmos 3D astronomy sandbox.",
  "space-ml-journey":
    "Python and space tech data models, learning ML.",
};

export async function fetchGitHubRepos(
  username = portfolioData.mlAndCode.github.username
): Promise<{ repos: GitHubRepoSummary[]; source: "live" | "fallback" }> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "paritosh-jain-portfolio",
        },
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) {
      return {
        repos: portfolioData.mlAndCode.github.fallbackRepos,
        source: "fallback",
      };
    }

    const raw: unknown = await res.json();
    if (!Array.isArray(raw) || raw.length === 0) {
      return {
        repos: portfolioData.mlAndCode.github.fallbackRepos,
        source: "fallback",
      };
    }

    const repos: GitHubRepoSummary[] = (raw as GitHubApiRepo[])
      .slice(0, 4)
      .map((r) => ({
        name: r.name,
        htmlUrl: r.html_url,
        description:
          r.description?.trim() ||
          FALLBACK_DESCRIPTIONS[r.name] ||
          "Public engineering & code repository.",
        language: r.language || (r.fork ? "ROS 2 / UAV" : "Code"),
        stars: r.stargazers_count ?? 0,
        updatedAt: r.updated_at,
        isFork: r.fork,
      }));

    return { repos, source: "live" };
  } catch {
    return {
      repos: portfolioData.mlAndCode.github.fallbackRepos,
      source: "fallback",
    };
  }
}
