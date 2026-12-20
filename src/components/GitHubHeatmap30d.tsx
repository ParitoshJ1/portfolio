"use client";

import * as React from "react";
import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";
import type {
  ActiveRepoCommit,
  GitHubActivityResponse,
  GitHubContributionDay,
} from "@/app/api/github-activity/route";

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatRelativeTime(isoDate: string | null): string {
  if (!isoDate) return "";
  const ms = Date.parse(isoDate);
  if (Number.isNaN(ms)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}mo ago`;
}

function languageDotColor(language: string | null): string {
  switch ((language || "").toLowerCase()) {
    case "typescript":
      return "bg-sky-400";
    case "javascript":
      return "bg-amber-300";
    case "python":
      return "bg-emerald-400";
    case "jupyter notebook":
      return "bg-orange-400";
    case "c++":
      return "bg-rose-400";
    case "java":
      return "bg-amber-500";
    default:
      return "bg-accent";
  }
}

function cellLevelClass(level: GitHubContributionDay["level"]): string {
  switch (level) {
    case 4:
      return "bg-[#D4A373] border-[#E2B88C]/50";
    case 3:
      return "bg-[#D4A373]/75 border-[#D4A373]/40";
    case 2:
      return "bg-[#D4A373]/45 border-[#D4A373]/25";
    case 1:
      return "bg-[#D4A373]/22 border-white/10";
    default:
      return "bg-white/[0.04] border-white/[0.05]";
  }
}

function ActiveRepoCommitCard({ item }: { item: ActiveRepoCommit }) {
  const relTime = formatRelativeTime(item.committedAt || item.pushedAt);

  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 transition-colors hover:border-white/[0.14]">
      <div className="flex items-center justify-between gap-2">
        <a
          href={item.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-w-0 items-center gap-2 font-mono text-xs font-semibold text-primary transition-colors hover:text-accent"
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${languageDotColor(
              item.language
            )}`}
          />
          <span className="truncate">{item.repoName}</span>
        </a>
        {item.language && (
          <span className="shrink-0 font-mono text-[10px] text-secondary/80">
            {item.language}
          </span>
        )}
      </div>

      {item.commitAvailable && item.commitMessage && item.commitSha ? (
        <a
          href={item.commitUrl || item.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-3 block"
        >
          <p className="text-sm leading-snug text-primary/90 transition-colors group-hover:text-white line-clamp-2">
            {item.commitMessage}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[10.5px] text-secondary">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#04060C] px-2 py-0.5 text-accent">
              <GitCommitHorizontal className="h-3 w-3" />
              <span>{item.commitSha}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-secondary/80 group-hover:text-primary">
              <span>{relTime || "latest"}</span>
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </a>
      ) : (
        <a
          href={`${item.repoUrl}/commits`}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:text-primary"
        >
          <span>View latest commits on GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      )}
    </div>
  );
}

export function GitHubHeatmap30d() {
  const [data, setData] = React.useState<GitHubActivityResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [activeDay, setActiveDay] = React.useState<GitHubContributionDay | null>(
    null
  );

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/github-activity")
      .then((res) => res.json())
      .then((json: GitHubActivityResponse) => {
        if (mounted) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setData({
            available: false,
            username: "ParitoshJ1",
            profileUrl: "https://github.com/ParitoshJ1",
            days: [],
            totalLast30Days: 0,
            activeDays: 0,
            activeRepos: [],
          });
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="h-4 w-36 animate-pulse rounded bg-white/[0.06]" />
            <div className="h-4 w-24 animate-pulse rounded bg-white/[0.06]" />
          </div>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
            {Array.from({ length: 30 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-square animate-pulse rounded-md bg-white/[0.04]"
              />
            ))}
          </div>
        </div>
        <div className="space-y-3 lg:col-span-5">
          <div className="h-4 w-44 animate-pulse rounded bg-white/[0.06]" />
          <div className="h-24 animate-pulse rounded-xl bg-white/[0.04]" />
          <div className="h-24 animate-pulse rounded-xl bg-white/[0.04]" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left Column: Breathable 30-Day Heatmap */}
      <div className="lg:col-span-7">
        {!data || !data.available || data.days.length === 0 ? (
          <div className="py-4">
            <p className="text-sm text-secondary">
              Live activity temporarily unavailable.
            </p>
            <a
              href="https://github.com/ParitoshJ1"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:text-primary"
            >
              <span>View @ParitoshJ1 on GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        ) : (
          <div>
            {/* Live Summary Metrics & Interactive Tooltip Readout */}
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-baseline gap-7">
                <div>
                  <span className="font-display text-3xl font-bold tracking-tight text-primary">
                    {data.totalLast30Days}
                  </span>
                  <span className="ml-2 font-mono text-[11px] uppercase tracking-wider text-secondary">
                    contributions (30d)
                  </span>
                </div>
                <div>
                  <span className="font-display text-2xl font-semibold tracking-tight text-accent">
                    {data.activeDays}
                  </span>
                  <span className="ml-1.5 font-mono text-[11px] uppercase tracking-wider text-secondary">
                    active days
                  </span>
                </div>
              </div>

              <div
                aria-live="polite"
                className="min-h-[24px] font-mono text-xs text-secondary"
              >
                {activeDay ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-primary">
                    <strong className="text-accent">{activeDay.count}</strong>
                    <span>
                      {activeDay.count === 1 ? "contribution" : "contributions"}{" "}
                      · {formatShortDate(activeDay.date)}
                    </span>
                  </span>
                ) : (
                  <span className="text-[11px] text-secondary/75">
                    Hover or tap a day
                  </span>
                )}
              </div>
            </div>

            {/* Breathable 10x3 (Desktop) / 6x5 (Mobile) Last-30-Days Grid */}
            <div
              className="grid grid-cols-6 gap-2 sm:grid-cols-10"
              onMouseLeave={() => setActiveDay(null)}
              role="group"
              aria-label="Last 30 days GitHub contribution heatmap"
            >
              {data.days.map((day) => {
                const isSelected = activeDay?.date === day.date;
                const label = `${day.count} ${
                  day.count === 1 ? "contribution" : "contributions"
                } · ${formatShortDate(day.date)}`;

                return (
                  <button
                    key={day.date}
                    type="button"
                    onMouseEnter={() => setActiveDay(day)}
                    onFocus={() => setActiveDay(day)}
                    onClick={() =>
                      setActiveDay((prev) =>
                        prev?.date === day.date ? null : day
                      )
                    }
                    aria-label={label}
                    title={label}
                    className={`aspect-square w-full rounded-md border transition-all duration-150 cursor-pointer ${cellLevelClass(
                      day.level
                    )} ${
                      isSelected
                        ? "scale-110 ring-2 ring-accent/70 ring-offset-1 ring-offset-[#080A10]"
                        : "hover:scale-105 hover:border-white/30"
                    }`}
                  />
                );
              })}
            </div>

            {/* Date Range & Legend */}
            <div className="mt-3.5 flex items-center justify-between font-mono text-[10px] text-secondary/80">
              <span>
                {formatShortDate(data.days[0].date)} —{" "}
                {formatShortDate(data.days[data.days.length - 1].date)}
              </span>
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span
                    key={lvl}
                    className={`h-2.5 w-2.5 rounded-[3px] border ${cellLevelClass(
                      lvl as GitHubContributionDay["level"]
                    )}`}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Top 2 Active Repos' Latest Commits */}
      <div className="flex flex-col justify-between border-t border-white/[0.06] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-widest text-accent">
            Latest Commits · Active Repos
          </span>

          {data?.activeRepos && data.activeRepos.length > 0 ? (
            <div className="mt-4 space-y-3.5">
              {data.activeRepos.map((item) => (
                <ActiveRepoCommitCard key={item.repoName} item={item} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <p className="text-sm text-secondary">
                Recent commit feed temporarily rate-limited.
              </p>
              <a
                href="https://github.com/ParitoshJ1?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-2.5 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:text-primary"
              >
                <span>View latest commits on GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
