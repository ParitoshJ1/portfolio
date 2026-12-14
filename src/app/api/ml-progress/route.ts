import { NextResponse } from "next/server";

const OWNER = "ParitoshJ1";
const REPO = "ml-astro-workspace";
const REPO_URL = `https://github.com/${OWNER}/${REPO}`;

export interface MlProgressNotebook {
  label: string;
  url: string;
}

export interface MlProgressResponse {
  source: "progress_log" | "latest_commit" | "unavailable";
  milestone: string | null;
  date: string | null;
  topic: string | null;
  takeaway: string | null;
  notebooks: MlProgressNotebook[];
  totalEntries: number;
  latestCommitMessage: string | null;
  latestCommitDate: string | null;
  latestCommitUrl: string | null;
  repoUrl: string;
  logUrl: string;
}

function cleanMarkdownText(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractNotebooks(cell: string, branch: string): MlProgressNotebook[] {
  const results: MlProgressNotebook[] = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(cell)) !== null) {
    const label = match[1].trim();
    const target = match[2].trim();
    const url = target.startsWith("http")
      ? target
      : `${REPO_URL}/blob/${branch}/${target.replace(/^\/+/, "")}`;
    results.push({ label, url });
  }
  return results;
}

function parseTableProgressLog(
  markdown: string,
  branch: string
): {
  milestone: string;
  date: string;
  topic: string;
  takeaway: string;
  notebooks: MlProgressNotebook[];
  totalEntries: number;
} | null {
  const lines = markdown.split(/\r?\n/);
  const rows: {
    milestone: string;
    date: string;
    topic: string;
    takeaway: string;
    notebooks: MlProgressNotebook[];
    index: number;
  }[] = [];

  let headerIdx = -1;
  let colMap = {
    milestone: 0,
    date: 1,
    topic: 2,
    notebooks: 3,
    takeaway: 4,
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith("|") || !line.endsWith("|")) continue;
    const cells = line
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim());

    if (headerIdx === -1) {
      const lower = cells.map((c) => c.toLowerCase());
      if (lower.some((c) => c.includes("date") || c.includes("topic") || c.includes("day"))) {
        headerIdx = i;
        const mIdx = lower.findIndex((c) => c.includes("milestone") || c.includes("day"));
        const dIdx = lower.findIndex((c) => c.includes("date"));
        const tIdx = lower.findIndex((c) => c.includes("topic") || c.includes("focus"));
        const nIdx = lower.findIndex((c) => c.includes("notebook") || c.includes("link"));
        const kIdx = lower.findIndex(
          (c) => c.includes("takeaway") || c.includes("notes") || c.includes("summary")
        );
        colMap = {
          milestone: mIdx >= 0 ? mIdx : 0,
          date: dIdx >= 0 ? dIdx : 1,
          topic: tIdx >= 0 ? tIdx : 2,
          notebooks: nIdx >= 0 ? nIdx : 3,
          takeaway: kIdx >= 0 ? kIdx : 4,
        };
      }
      continue;
    }

    // Skip separator row like | :--- | :--- |
    if (cells.every((c) => /^:?-+:?$/.test(c.replace(/\s+/g, "")))) {
      continue;
    }

    const milestone = cleanMarkdownText(cells[colMap.milestone] || "");
    const date = cleanMarkdownText(cells[colMap.date] || "");
    const topic = cleanMarkdownText(cells[colMap.topic] || "");
    const rawTakeaway = cleanMarkdownText(cells[colMap.takeaway] || "");
    const notebooks = extractNotebooks(cells[colMap.notebooks] || "", branch);

    if (!milestone && !topic) continue;

    rows.push({
      milestone,
      date,
      topic,
      takeaway: rawTakeaway.startsWith("TODO") ? "" : rawTakeaway,
      notebooks,
      index: rows.length,
    });
  }

  if (rows.length === 0) return null;

  // Pick the latest dated row; break ties by later row in the file
  const sorted = [...rows].sort((a, b) => {
    const da = Date.parse(a.date);
    const db = Date.parse(b.date);
    const validA = !Number.isNaN(da);
    const validB = !Number.isNaN(db);
    if (validA && validB && da !== db) return db - da;
    return b.index - a.index;
  });

  const latest = sorted[0];
  return {
    milestone: latest.milestone,
    date: latest.date,
    topic: latest.topic,
    takeaway: latest.takeaway,
    notebooks: latest.notebooks,
    totalEntries: rows.length,
  };
}

function parseHeadingProgressLog(
  markdown: string,
  branch: string
): {
  milestone: string;
  date: string;
  topic: string;
  takeaway: string;
  notebooks: MlProgressNotebook[];
  totalEntries: number;
} | null {
  const sections = markdown.split(/\n(?=##\s+)/).filter((s) => s.trim().startsWith("## "));
  if (sections.length === 0) return null;

  const parsed = sections.map((section, idx) => {
    const lines = section.trim().split(/\r?\n/);
    const heading = cleanMarkdownText(lines[0].replace(/^##+\s*/, ""));
    const dateMatch = heading.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    const date = dateMatch ? dateMatch[1] : "";
    const bodyLines = lines
      .slice(1)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    const bullets = bodyLines
      .map((l) => cleanMarkdownText(l.replace(/^[-*]\s+/, "")))
      .filter(Boolean);
    return {
      milestone: heading,
      date,
      topic: heading.replace(date, "").replace(/^[\s—–:-]+/, "").trim() || heading,
      takeaway: bullets.slice(0, 2).join(" "),
      notebooks: extractNotebooks(section, branch),
      index: idx,
    };
  });

  parsed.sort((a, b) => {
    const da = Date.parse(a.date);
    const db = Date.parse(b.date);
    if (!Number.isNaN(da) && !Number.isNaN(db) && da !== db) return db - da;
    return b.index - a.index;
  });

  const latest = parsed[0];
  return {
    milestone: latest.milestone,
    date: latest.date,
    topic: latest.topic,
    takeaway: latest.takeaway,
    notebooks: latest.notebooks,
    totalEntries: parsed.length,
  };
}

export async function GET() {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "paritoshj-portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let latestCommitMessage: string | null = null;
  let latestCommitDate: string | null = null;
  let latestCommitUrl: string | null = null;

  // Fetch latest commit metadata (secondary signal & real fallback)
  try {
    const commitRes = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/commits?per_page=1`,
      { headers, next: { revalidate: 1800 } }
    );
    if (commitRes.ok) {
      const commits = (await commitRes.json()) as Array<{
        html_url?: string;
        commit?: {
          message?: string;
          author?: { date?: string };
        };
      }>;
      if (Array.isArray(commits) && commits.length > 0) {
        const first = commits[0];
        latestCommitMessage = first.commit?.message?.split("\n")[0]?.trim() || null;
        latestCommitDate = first.commit?.author?.date || null;
        latestCommitUrl = first.html_url || null;
      }
    }
  } catch {
    // Non-fatal: continue to PROGRESS_LOG.md fetch
  }

  // Fetch PROGRESS_LOG.md (try main, then master)
  let rawMarkdown: string | null = null;
  let branchUsed = "main";

  for (const branch of ["main", "master"]) {
    try {
      const rawUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${branch}/PROGRESS_LOG.md`;
      const res = await fetch(rawUrl, {
        headers: { "User-Agent": "paritoshj-portfolio" },
        next: { revalidate: 1800 },
      });
      if (res.ok) {
        rawMarkdown = await res.text();
        branchUsed = branch;
        break;
      }
    } catch {
      // Try next branch
    }
  }

  const logUrl = `${REPO_URL}/blob/${branchUsed}/PROGRESS_LOG.md`;

  if (rawMarkdown) {
    const parsed =
      parseTableProgressLog(rawMarkdown, branchUsed) ||
      parseHeadingProgressLog(rawMarkdown, branchUsed);

    if (parsed) {
      const payload: MlProgressResponse = {
        source: "progress_log",
        milestone: parsed.milestone,
        date: parsed.date || null,
        topic: parsed.topic,
        takeaway: parsed.takeaway || null,
        notebooks: parsed.notebooks,
        totalEntries: parsed.totalEntries,
        latestCommitMessage,
        latestCommitDate,
        latestCommitUrl,
        repoUrl: REPO_URL,
        logUrl,
      };
      return NextResponse.json(payload);
    }
  }

  // Clean fallback to latest real commit if PROGRESS_LOG.md is missing/unparseable
  if (latestCommitMessage) {
    const payload: MlProgressResponse = {
      source: "latest_commit",
      milestone: "Latest Commit",
      date: latestCommitDate ? latestCommitDate.slice(0, 10) : null,
      topic: latestCommitMessage,
      takeaway: null,
      notebooks: [],
      totalEntries: 0,
      latestCommitMessage,
      latestCommitDate,
      latestCommitUrl,
      repoUrl: REPO_URL,
      logUrl,
    };
    return NextResponse.json(payload);
  }

  // Never invent fake logs
  const unavailable: MlProgressResponse = {
    source: "unavailable",
    milestone: null,
    date: null,
    topic: null,
    takeaway: null,
    notebooks: [],
    totalEntries: 0,
    latestCommitMessage: null,
    latestCommitDate: null,
    latestCommitUrl: null,
    repoUrl: REPO_URL,
    logUrl,
  };
  return NextResponse.json(unavailable);
}
