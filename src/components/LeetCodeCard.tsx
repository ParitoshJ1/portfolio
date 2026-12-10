"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Code2, ArrowUpRight, Terminal } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import type { LeetCodeStatsResponse } from "@/app/api/leetcode/route";
import { SpotlightCard } from "./SpotlightCard";

type DifficultyKey = "easy" | "medium" | "hard";

function useCountUp(target: number, active: boolean, instant: boolean): number {
  const [value, setValue] = React.useState(instant ? target : 0);

  React.useEffect(() => {
    if (!active) return;
    if (instant) {
      setValue(target);
      return;
    }

    let frame = 0;
    const duration = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, instant]);

  return value;
}

export function LeetCodeCard() {
  const { leetcode } = portfolioData.mlAndCode;
  const [stats, setStats] = React.useState<LeetCodeStatsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [hoveredDiff, setHoveredDiff] = React.useState<DifficultyKey | null>(
    null
  );

  const cardRef = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.3 });
  const prefersReduced = useReducedMotion();

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/leetcode")
      .then((res) => res.json())
      .then((json: LeetCodeStatsResponse) => {
        if (mounted) {
          setStats(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setStats({
            available: false,
            username: leetcode.handle,
            profileUrl: leetcode.profileUrl,
          });
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [leetcode.handle, leetcode.profileUrl]);

  const totalSolved = stats?.available ? stats.totalSolved ?? 0 : 0;
  const animatedTotal = useCountUp(
    totalSolved,
    isInView && Boolean(stats?.available),
    Boolean(prefersReduced)
  );

  const easy = stats?.easy ?? 0;
  const medium = stats?.medium ?? 0;
  const hard = stats?.hard ?? 0;
  const denom = Math.max(easy + medium + hard, 1);

  const segments: Array<{
    key: DifficultyKey;
    label: string;
    count: number;
    pct: number;
    barClass: string;
    textClass: string;
  }> = [
    {
      key: "easy",
      label: "Easy",
      count: easy,
      pct: (easy / denom) * 100,
      barClass: "bg-emerald-400/80",
      textClass: "text-emerald-300",
    },
    {
      key: "medium",
      label: "Medium",
      count: medium,
      pct: (medium / denom) * 100,
      barClass: "bg-[#D4A373]",
      textClass: "text-[#D4A373]",
    },
    {
      key: "hard",
      label: "Hard",
      count: hard,
      pct: (hard / denom) * 100,
      barClass: "bg-rose-400/80",
      textClass: "text-rose-300",
    },
  ];

  const activeSegment = segments.find((s) => s.key === hoveredDiff) ?? null;

  return (
    <div ref={cardRef} className="h-full">
      <SpotlightCard className="flex h-full flex-col justify-between p-7 sm:p-8">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <Code2 className="h-5 w-5 text-accent" />
              <div>
                <h3 className="font-display text-xl font-semibold text-primary">
                  LeetCode &amp; DSA
                </h3>
                <p className="font-mono text-xs text-secondary">
                  @{leetcode.handle}
                </p>
              </div>
            </div>

            <a
              href={leetcode.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 font-mono text-xs text-secondary transition-colors hover:text-primary"
            >
              <span>Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          {/* Live Stats Body */}
          {loading ? (
            <div className="mt-7 space-y-4">
              <div className="h-11 w-28 animate-pulse rounded bg-white/[0.06]" />
              <div className="h-3 w-full animate-pulse rounded-full bg-white/[0.06]" />
              <div className="h-4 w-48 animate-pulse rounded bg-white/[0.04]" />
            </div>
          ) : !stats?.available ? (
            <div className="mt-7">
              <p className="text-sm leading-relaxed text-secondary">
                Live LeetCode stats are temporarily unavailable. View verified
                submissions and contest history directly on LeetCode.
              </p>
              <a
                href={leetcode.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:text-primary"
              >
                <span>Open @{leetcode.handle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          ) : (
            <div className="mt-7">
              {/* Animated Total Solved + Global Rank */}
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-5xl font-bold tracking-tight text-primary">
                    {animatedTotal}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-secondary">
                    Solved
                  </span>
                </div>

                {stats.ranking && (
                  <span className="font-mono text-xs text-secondary">
                    Rank{" "}
                    <strong className="text-primary">
                      #{stats.ranking.toLocaleString()}
                    </strong>
                  </span>
                )}
              </div>

              {/* Interactive Easy / Medium / Hard Stacked & Breakdown Bars */}
              <div
                className="mt-6"
                onMouseLeave={() => setHoveredDiff(null)}
              >
                <div className="mb-2.5 flex min-h-[20px] items-center justify-between font-mono text-xs">
                  {activeSegment ? (
                    <span className={activeSegment.textClass}>
                      {activeSegment.label} ·{" "}
                      <strong>{activeSegment.count}</strong> solved (
                      {activeSegment.pct.toFixed(1)}%)
                    </span>
                  ) : (
                    <span className="text-secondary">
                      Difficulty breakdown
                    </span>
                  )}
                  <span className="text-[10px] uppercase tracking-wider text-secondary/75">
                    Hover bar
                  </span>
                </div>

                {/* Segmented Interactive Bar */}
                <div className="flex h-3 w-full gap-1 overflow-hidden rounded-full bg-white/[0.05] p-0.5">
                  {segments.map((seg) => {
                    const isActive = hoveredDiff === seg.key;
                    const dimmed = hoveredDiff !== null && !isActive;
                    return (
                      <button
                        key={seg.key}
                        type="button"
                        onMouseEnter={() => setHoveredDiff(seg.key)}
                        onFocus={() => setHoveredDiff(seg.key)}
                        onClick={() =>
                          setHoveredDiff((prev) =>
                            prev === seg.key ? null : seg.key
                          )
                        }
                        style={{ width: `${Math.max(seg.pct, 3)}%` }}
                        aria-label={`${seg.label}: ${seg.count} solved (${seg.pct.toFixed(
                          1
                        )}%)`}
                        className={`h-full rounded-full transition-all duration-200 cursor-pointer ${
                          seg.barClass
                        } ${dimmed ? "opacity-35" : "opacity-100"} ${
                          isActive ? "brightness-125" : ""
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Clean Inline Legend */}
                <div className="mt-4 grid grid-cols-3 gap-3 font-mono text-xs">
                  {segments.map((seg) => {
                    const isActive = hoveredDiff === seg.key;
                    return (
                      <button
                        key={seg.key}
                        type="button"
                        onMouseEnter={() => setHoveredDiff(seg.key)}
                        onFocus={() => setHoveredDiff(seg.key)}
                        className={`rounded-lg px-2 py-1.5 text-left transition-colors cursor-pointer ${
                          isActive ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                        }`}
                      >
                        <span className={`block text-[10px] ${seg.textClass}`}>
                          {seg.label}
                        </span>
                        <span className="mt-0.5 block text-sm font-semibold text-primary">
                          {seg.count}
                          <span className="ml-1 text-[10px] font-normal text-secondary">
                            {Math.round(seg.pct)}%
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Active Languages */}
        <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-5">
          {leetcode.languages.map((lang) => (
            <span
              key={lang}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.02] px-3 py-1 font-mono text-xs text-secondary transition-colors hover:border-accent/40 hover:text-primary"
            >
              <Terminal className="h-3 w-3 text-accent" />
              {lang}
            </span>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
}
