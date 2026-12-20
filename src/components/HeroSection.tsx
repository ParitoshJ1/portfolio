"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  Download,
  Compass,
  Telescope,
  Github,
  Code2,
  Linkedin,
  ArrowUpRight,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";

export function HeroSection() {
  const { personal, socials } = portfolioData;
  const prefersReduced = useReducedMotion();

  const profileLinks = [
    { label: "GitHub", href: socials.github, icon: Github },
    { label: "LeetCode", href: socials.leetcode, icon: Code2 },
    { label: "LinkedIn", href: socials.linkedin, icon: Linkedin },
  ];

  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-white/[0.06]"
    >
      <div className="mx-auto max-w-5xl px-6 py-24 sm:py-32">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          {/* Centered Institution Eyebrow */}
          <div className="mb-7 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/[0.08] bg-[#080A10]/60 px-4 py-1.5 font-mono text-xs tracking-wider text-secondary backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{personal.institution}</span>
            <span className="text-white/20">/</span>
            <span>{personal.degree}</span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-primary sm:text-6xl">
            {personal.name}
          </h1>

          <p className="mt-6 max-w-[34ch] font-display text-xl font-medium leading-[1.45] text-accent sm:text-2xl">
            {personal.headline}
          </p>

          <p className="mt-6 max-w-[60ch] text-[17px] leading-[1.75] text-secondary">
            {personal.bio}
          </p>

          {/* Centered Primary CTAs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-[#020308] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:translate-y-0"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3.5 text-sm font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06] active:translate-y-0"
            >
              <Download className="h-4 w-4 text-accent transition-transform duration-200 group-hover:translate-y-0.5" />
              <span>Download Resume</span>
            </a>

            <Link
              href="/cosmos"
              className="group inline-flex items-center gap-2 rounded-xl border border-accent/35 bg-accent/10 px-5 py-3.5 font-mono text-xs font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/70 hover:bg-accent/20"
            >
              <Telescope className="h-3.5 w-3.5 text-accent" />
              <span>Cosmos Observatory ✦</span>
            </Link>
          </div>

          {/* Centered Clean Profile Pills (GitHub, LeetCode, LinkedIn) */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {profileLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#080A10]/60 px-4 py-1.5 font-mono text-xs text-secondary backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:text-primary"
              >
                <Icon className="h-3.5 w-3.5 text-accent/85 group-hover:text-accent" />
                <span>{label}</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>
            ))}
          </div>

          {/* Centered Telemetry Strip */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-white/[0.06] pt-6 font-mono text-xs text-secondary">
            <span className="inline-flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-accent" />
              {personal.coordinates}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
              {personal.availability}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
