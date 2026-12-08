"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowDownRight, Download, Compass } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { ProfileFrame } from "./ProfileFrame";

const OrbitalGyroscope3D = dynamic(() => import("./OrbitalGyroscope3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-40 w-40 animate-spin rounded-full border border-dashed border-accent/40 [animation-duration:18s]" />
    </div>
  ),
});

export function HeroSection() {
  const { personal } = portfolioData;

  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-border editorial-grid"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: Editorial Bio & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:col-span-7"
        >
          {/* Institution & Coordinate Tag */}
          <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-border bg-surface px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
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
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-[#FAF6F0] shadow-sm hover:bg-accent-hover"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <a
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-3 text-sm font-medium text-primary hover:border-accent hover:text-accent"
            >
              <Download className="h-4 w-4" />
              <span>Download Resume</span>
            </a>
          </div>

          {/* Telemetry Footer Metadata */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 font-mono text-xs text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-accent" />
              {personal.coordinates}
            </span>
            <span>{personal.availability}</span>
          </div>
        </motion.div>

        {/* Right Column: Interactive 3D Gyroscope + Editorial Profile Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: "easeOut", delay: 0.1 }}
          className="relative lg:col-span-5"
        >
          <div className="relative h-[340px] sm:h-[410px] w-full overflow-hidden rounded-2xl border border-border bg-surface/75 shadow-sm">
            {/* Subtle Instrument HUD Labels */}
            <div className="pointer-events-none absolute left-4 top-3.5 z-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>FIG 01 // ORBITAL GYRO</span>
            </div>
            <div className="pointer-events-none absolute right-4 top-3.5 z-10 font-mono text-[10px] uppercase tracking-widest text-secondary">
              INTERACTIVE 3D
            </div>

            {/* 3D Canvas */}
            <OrbitalGyroscope3D />

            {/* Bottom-left Technical Caption */}
            <div className="pointer-events-none absolute bottom-3.5 left-4 z-10 font-mono text-[10px] text-secondary">
              MOVE CURSOR TO TILT AXIS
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
