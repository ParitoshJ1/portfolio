"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Github, Sparkles, ArrowUpRight, GitBranch } from "lucide-react";
import { portfolioData, type GitHubRepoSummary } from "@/data/portfolio";
import { SpotlightCard } from "./SpotlightCard";
import { GitHubHeatmap30d } from "./GitHubHeatmap30d";
import { LeetCodeCard } from "./LeetCodeCard";
import { Reveal } from "./MotionPrimitives";

interface MlAndCodeSectionProps {
  repos: GitHubRepoSummary[];
  repoSource: "live" | "fallback";
}

export function MlAndCodeSection({ repos, repoSource }: MlAndCodeSectionProps) {
  const { github, hundredDaysOfMl } = portfolioData.mlAndCode;
  const prefersReduced = useReducedMotion();
  const mlPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round((hundredDaysOfMl.currentDay / hundredDaysOfMl.totalDays) * 100)
    )
  );

  return (
    <section
      id="ml-code"
      className="border-y border-white/[0.06] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Open Section Heading Directly on Deep Space */}
        <Reveal>
          <div className="mb-14">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              02 // Live Engineering &amp; Coding
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              ML &amp; Code
            </h2>
            <p className="mt-4 max-w-[62ch] text-base leading-[1.7] text-secondary">
              Live contribution telemetry from GitHub, verified algorithmic
              problem solving from LeetCode, and my public machine learning log.
            </p>
          </div>
        </Reveal>

        {/* Primary 2-Column Live Widgets (Breathable gap-8/10, zero nested boxes) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* GitHub Live 30-Day Heatmap + Real Repos (7 cols) */}
          <Reveal className="lg:col-span-7">
            <SpotlightCard className="flex h-full flex-col justify-between p-7 sm:p-8">
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Github className="h-5 w-5 text-primary" />
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-display text-xl font-semibold text-primary">
                          GitHub Activity
                        </h3>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                          {repoSource === "live" ? "● Live" : "● Cached"}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-secondary">
                        @{github.username}
                      </p>
                    </div>
                  </div>

                  <a
                    href={github.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1 font-mono text-xs text-secondary transition-colors hover:text-primary"
                  >
                    <span>Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>

                {/* Real Last-30-Days Contribution Heatmap */}
                <div className="mt-7">
                  <GitHubHeatmap30d />
                </div>

                {/* Clean Open List of Real Public Repos (no boxes-inside-boxes) */}
                <div className="mt-8 border-t border-white/[0.06] pt-6">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-secondary">
                    Recent Public Repositories
                  </span>
                  <div className="mt-3 divide-y divide-white/[0.05]">
                    {repos.map((repo) => (
                      <a
                        key={repo.name}
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 py-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <GitBranch className="h-3.5 w-3.5 shrink-0 text-accent" />
                            <span className="truncate font-mono text-xs font-medium text-primary transition-colors group-hover:text-accent">
                              {repo.name}
                            </span>
                            {repo.isFork && (
                              <span className="font-mono text-[9px] uppercase text-secondary/70">
                                fork
                              </span>
                            )}
                          </div>
                          <p className="mt-1 truncate text-sm text-secondary">
                            {repo.description}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-secondary/80 transition-colors group-hover:text-primary">
                          {repo.language}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Live LeetCode Card (5 cols) */}
          <Reveal delay={0.08} className="lg:col-span-5">
            <LeetCodeCard />
          </Reveal>
        </div>

        {/* Unboxed Open 100 Days of ML Progress Strip Directly on Deep Space */}
        <Reveal delay={0.12}>
          <div className="mt-14 border-t border-white/[0.06] pt-10">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-[62ch]">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest text-accent">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>100 Days of ML · Public Engineering Log</span>
                </div>
                <p className="mt-3 text-base leading-[1.7] text-primary">
                  Current focus:{" "}
                  <span className="text-secondary">
                    {hundredDaysOfMl.currentTopic}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="font-mono text-right">
                  <span className="text-2xl font-bold text-primary">
                    Day {hundredDaysOfMl.currentDay}
                  </span>
                  <span className="text-sm text-secondary">
                    {" "}
                    / {hundredDaysOfMl.totalDays}
                  </span>
                </div>

                <a
                  href={hundredDaysOfMl.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 font-mono text-xs font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent"
                >
                  <span>ml-astro-workspace</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>

            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                initial={prefersReduced ? { width: `${mlPercent}%` } : { width: 0 }}
                whileInView={{ width: `${mlPercent}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#94A3B8] via-[#D4A373] to-[#F1F5F9]"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
