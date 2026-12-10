"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import type {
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
      <div className="space-y-4">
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
    );
  }

  if (!data || !data.available || data.days.length === 0) {
    return (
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
    );
  }

  return (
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

        {/* Crisp Floating-Style Readout for Hovered/Tapped Day */}
        <div
          aria-live="polite"
          className="min-h-[24px] font-mono text-xs text-secondary"
        >
          {activeDay ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-primary">
              <strong className="text-accent">{activeDay.count}</strong>
              <span>
                {activeDay.count === 1 ? "contribution" : "contributions"} ·{" "}
                {formatShortDate(activeDay.date)}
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
                setActiveDay((prev) => (prev?.date === day.date ? null : day))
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
  );
}
