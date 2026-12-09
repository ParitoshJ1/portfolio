"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Github,
  Code2,
  Sparkles,
  ArrowUpRight,
  GitBranch,
  Terminal,
} from "lucide-react";
import { portfolioData, type GitHubRepoSummary } from "@/data/portfolio";

// Deterministic muted telemetry matrix (5 rows x 16 cols)
const ACTIVITY_LEVELS = [
  1, 2, 0, 3, 2, 1, 0, 2, 3, 2, 1, 2, 3, 1, 2, 3,
  0, 1, 2, 2, 3, 1, 1, 0, 2, 3, 3, 2, 1, 2, 2, 1,
  2, 3, 1, 0, 2, 2, 3, 2, 1, 0, 2, 3, 2, 3, 1, 2,
  1, 0, 2, 3, 1, 2, 2, 3, 2, 1, 2, 1, 0, 2, 3, 2,
  2, 2, 3, 1, 0, 1, 2, 1, 3, 2, 3, 2, 2, 1, 0, 3,
];

function levelClass(level: number) {
  switch (level) {
    case 3:
      return "bg-accent";
    case 2:
      return "bg-accent/55";
    case 1:
      return "bg-white/20";
    default:
      return "bg-white/[0.04]";
  }
}

interface MlAndCodeSectionProps {
  repos: GitHubRepoSummary[];
  repoSource: "live" | "fallback";
}

export function MlAndCodeSection({ repos, repoSource }: MlAndCodeSectionProps) {
  const { github, leetcode, hundredDaysOfMl } = portfolioData.mlAndCode;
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
      className="border-y border-border bg-[#03050B]/55 py-20 backdrop-blur-[2px] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            02 // LIVE ENGINEERING &amp; CODING
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            ML &amp; Code
          </h2>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* GitHub Card (7 cols) — Real Auto-Fetched Public Repos */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="glass-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-7"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-[#04060C] text-primary">
                    <Github className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-primary">
                        GitHub Repositories
                      </h3>
                      <span className="rounded border border-border bg-[#04060C] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-accent">
                        {repoSource === "live" ? "LIVE API" : "CACHED"}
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
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-[#04060C] px-3 py-1.5 font-mono text-xs text-primary transition-colors hover:border-white/25"
                >
                  <span>Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Restrained Activity Matrix */}
              <div className="mt-5 rounded-xl border border-border bg-[#04060C]/90 p-4">
                <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-secondary">
                  <span>COMMIT TELEMETRY</span>
                  <span className="text-accent">{repos.length} PUBLIC REPOS</span>
                </div>
                <div className="grid grid-cols-16 gap-1.5" aria-hidden="true">
                  {ACTIVITY_LEVELS.map((lvl, idx) => (
                    <span
                      key={idx}
                      className={`aspect-square rounded-[2px] ${levelClass(lvl)}`}
                    />
                  ))}
                </div>
              </div>

              {/* Auto-Fetched Public Repos */}
              <div className="mt-5 space-y-2.5">
                {repos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-[#04060C]/85 px-3.5 py-2.5 transition-colors hover:border-accent/45"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-3.5 w-3.5 shrink-0 text-accent" />
                        <span className="truncate font-mono text-xs font-medium text-primary group-hover:text-accent">
                          {repo.name}
                        </span>
                        {repo.isFork && (
                          <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-secondary">
                            FORK
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-secondary">
                        {repo.description}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-secondary">
                      {repo.language}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column Stack (5 cols): LeetCode + 100 Days of ML */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* LeetCode / DSA Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="glass-panel flex flex-1 flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-[#04060C] text-accent">
                      <Code2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-primary">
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
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-[#04060C] px-3 py-1.5 font-mono text-xs text-primary transition-colors hover:border-white/25"
                  >
                    <span>Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Counter */}
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold tracking-tight text-primary">
                    {leetcode.problemsSolved}+
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-secondary">
                    Problems Solved
                  </span>
                </div>

                {/* Active Languages */}
                <div className="mt-4">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-secondary">
                    Active Languages
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {leetcode.languages.map((lang) => (
                      <span
                        key={lang}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-[#04060C] px-2.5 py-1 font-mono text-xs font-medium text-primary"
                      >
                        <Terminal className="h-3 w-3 text-accent" />
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 100 Days of ML Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.14 }}
              className="glass-panel flex flex-1 flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-[#04060C] text-accent">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-primary">
                        100 Days of ML
                      </h3>
                      <p className="font-mono text-xs text-secondary">
                        Public Engineering Log
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-accent-soft px-2.5 py-1 font-mono text-xs font-semibold text-accent">
                    Day {hundredDaysOfMl.currentDay}/{hundredDaysOfMl.totalDays}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-secondary">
                    <span>PROGRESS</span>
                    <span className="font-medium text-primary">{mlPercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full border border-border bg-[#04060C]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${mlPercent}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-[#94A3B8] via-[#D4A373] to-[#F1F5F9]"
                    />
                  </div>
                </div>

                {/* Current Topic */}
                <div className="mt-4 rounded-xl border border-border bg-[#04060C]/85 p-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-secondary">
                    Current Topic
                  </span>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-primary">
                    {hundredDaysOfMl.currentTopic}
                  </p>
                </div>
              </div>

              <a
                href={hundredDaysOfMl.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-[#020308] transition-colors hover:bg-white"
              >
                <span>Open ml-astro-workspace</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
