"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, Download, Compass, Telescope } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { ProfileFrame } from "./ProfileFrame";

const OrbitalGyroscope3D = dynamic(() => import("./OrbitalGyroscope3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-40 w-40 animate-spin rounded-full border border-dashed border-white/20 [animation-duration:22s]" />
    </div>
  ),
});

export function HeroSection() {
  const { personal } = portfolioData;

  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-border"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: Mission-Telemetry Editorial Bio */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:col-span-7"
        >
          {/* Institution & Coordinate Tag */}
          <div className="glass-panel mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-secondary">
              {personal.institution} · {personal.degree}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-6xl">
            {personal.name}
          </h1>

          <p className="mt-4 font-display text-xl font-medium leading-snug text-accent sm:text-2xl">
            {personal.headline}
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
            {personal.bio}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-[#020308] transition-colors hover:bg-white"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <a
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-medium text-primary transition-colors hover:border-white/25"
            >
              <Download className="h-4 w-4 text-accent" />
              <span>Download Resume</span>
            </a>

            <Link
              href="/cosmos"
              className="inline-flex items-center gap-1.5 rounded-lg border border-accent/35 bg-accent-soft px-4 py-3 font-mono text-xs font-medium text-primary transition-colors hover:border-accent/70 hover:bg-accent/20"
            >
              <Telescope className="h-3.5 w-3.5 text-accent" />
              <span>Cosmos Observatory ✦</span>
            </Link>
          </div>

          {/* Telemetry Footer Metadata */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 font-mono text-xs text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-accent" />
              {personal.coordinates}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
              {personal.availability}
            </span>
          </div>
        </motion.div>

        {/* Right Column: Restrained 3D Instrument Viewport + Editorial Profile Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: "easeOut", delay: 0.1 }}
          className="relative lg:col-span-5"
        >
          <div className="glass-panel relative h-[340px] w-full overflow-hidden rounded-2xl shadow-[0_24px_64px_-24px_rgba(0,0,0,0.9)] sm:h-[410px]">
            {/* Telemetry HUD Corners */}
            <div className="pointer-events-none absolute left-4 top-3.5 z-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>FIG 01 // ORBITAL ATTITUDE</span>
            </div>
            <div className="pointer-events-none absolute right-4 top-3.5 z-10 font-mono text-[10px] uppercase tracking-widest text-secondary/80">
              3-AXIS GYRO
            </div>

            <OrbitalGyroscope3D />

            <div className="pointer-events-none absolute bottom-3.5 left-4 z-10 font-mono text-[10px] text-secondary/80">
              MOVE CURSOR TO ADJUST AXIS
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
