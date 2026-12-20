"use client";

import * as React from "react";
import { Github, ArrowUpRight, GitBranch, Code2 } from "lucide-react";
import { portfolioData, type GitHubRepoSummary } from "@/data/portfolio";
import { SpotlightCard } from "./SpotlightCard";
import { GitHubHeatmap30d } from "./GitHubHeatmap30d";
import { Reveal } from "./MotionPrimitives";
import { MlProgressEditorialStrip } from "./MlProgressLive";

interface MlAndCodeSectionProps {
  repos: GitHubRepoSummary[];
  repoSource: "live" | "fallback";
}

export function MlAndCodeSection({ repos, repoSource }: MlAndCodeSectionProps) {
  const { github } = portfolioData.mlAndCode;
  const { socials } = portfolioData;

  return (
    <section
      id="ml-code"
      className="border-y border-white/[0.06] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-5xl px-6">
        {/* Centered Open Section Heading Directly on Deep Space */}
        <Reveal>
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              02 // Live Engineering &amp; Coding
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              ML &amp; Code
            </h2>
            <p className="mx-auto mt-4 max-w-[58ch] text-base leading-[1.7] text-secondary">
              Live 30-day contribution activity, latest commits across my most
              active repositories, and my public machine learning log.
            </p>
          </div>
        </Reveal>

        {/* Expanded Centerpiece GitHub Activity Card */}
        <Reveal>
          <SpotlightCard className="p-7 sm:p-9">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-6">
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

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={socials.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 py-1.5 font-mono text-xs text-secondary transition-colors hover:border-accent/50 hover:text-primary"
                >
                  <Code2 className="h-3.5 w-3.5 text-accent" />
                  <span>LeetCode</span>
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={github.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-primary transition-colors hover:border-white/25"
                >
                  <span>GitHub Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>

            {/* Two-Column Interior: 30-Day Heatmap (Left) + Top 2 Active Repo Commits (Right) */}
            <div className="mt-7">
              <GitHubHeatmap30d />
            </div>

            {/* Clean Open Strip of Recent Public Repositories */}
            <div className="mt-8 border-t border-white/[0.06] pt-6">
              <span className="font-mono text-[10px] uppercase tracking-widest text-secondary">
                Public Repositories
              </span>
              <div className="mt-3 grid grid-cols-1 gap-x-8 divide-y divide-white/[0.05] sm:grid-cols-2 sm:divide-y-0">
                {repos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 border-b border-white/[0.05] py-3 transition-colors"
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
          </SpotlightCard>
        </Reveal>

        {/* Live Latest Lab Note Strip Directly on Deep Space (ml-astro-workspace/PROGRESS_LOG.md) */}
        <Reveal delay={0.12}>
          <MlProgressEditorialStrip />
        </Reveal>
      </div>
    </section>
  );
}
