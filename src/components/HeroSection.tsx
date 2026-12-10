"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, Download, Compass, Telescope } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { ProfileFrame } from "./ProfileFrame";

const OrbitalGyroscope3D = dynamic(() => import("./OrbitalGyroscope3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-40 w-40 animate-spin rounded-full border border-dashed border-white/15 [animation-duration:22s]" />
    </div>
  ),
});

export function HeroSection() {
  const { personal } = portfolioData;
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-white/[0.06]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Column: Open, Breathable Editorial Bio Directly on Deep Space */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          {/* Open Eyebrow Telemetry (no surrounding box) */}
          <div className="mb-7 flex flex-wrap items-center gap-2.5 font-mono text-xs tracking-wider text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{personal.institution}</span>
            <span className="text-white/20">/</span>
            <span>{personal.degree}</span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-6xl">
            {personal.name}
          </h1>

          <p className="mt-6 max-w-[34ch] font-display text-xl font-medium leading-[1.45] text-accent sm:text-2xl">
            {personal.headline}
          </p>

          <p className="mt-6 max-w-[62ch] text-[17px] leading-[1.72] text-secondary">
            {personal.bio}
          </p>

          {/* Tactile CTAs with Arrow Slide */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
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
              className="group inline-flex items-center gap-2 px-3 py-3 font-mono text-xs font-medium text-accent transition-colors hover:text-primary"
            >
              <Telescope className="h-3.5 w-3.5" />
              <span>Cosmos Observatory ✦</span>
            </Link>
          </div>

          {/* Open Telemetry Metadata */}
          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/[0.06] pt-6 font-mono text-xs text-secondary">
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

        {/* Right Column: Floating 3D Instrument Viewport */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          className="relative lg:col-span-5"
        >
          <div className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-white/[0.06] bg-[#080A10]/45 backdrop-blur-sm sm:h-[420px]">
            <div className="pointer-events-none absolute left-5 top-4 z-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-secondary/80">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>ORBITAL ATTITUDE</span>
            </div>

            <OrbitalGyroscope3D />

            <div className="pointer-events-none absolute bottom-4 left-5 z-10 font-mono text-[10px] text-secondary/70">
              Move cursor to tilt axis
            </div>
          </div>

          {/* Docked Editorial Profile Frame */}
          <div className="absolute -bottom-5 right-4 z-20 sm:right-5">
            <ProfileFrame />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
