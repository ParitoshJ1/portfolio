"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, Download, Compass, Sparkles } from "lucide-react";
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
      className="relative overflow-hidden border-b border-border"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: High-Contrast Observatory Bio & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:col-span-7"
        >
          {/* Institution & Coordinate Tag */}
          <div className="glass-panel mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-amber shadow-[0_0_10px_#F59E0B] animate-pulse" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-secondary">
              {personal.institution} · {personal.degree}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-primary drop-shadow-[0_2px_20px_rgba(3,5,10,0.85)] sm:text-5xl lg:text-6xl">
            {personal.name}
          </h1>

          <p className="mt-4 bg-gradient-to-r from-[#7DD3FC] via-[#C4B5FD] to-[#F8FAFC] bg-clip-text font-display text-xl font-medium leading-snug text-transparent sm:text-2xl">
            {personal.headline}
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
            {personal.bio}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-[#03050A] shadow-[0_0_24px_rgba(125,211,252,0.3)] transition-all hover:bg-accent-hover hover:shadow-[0_0_32px_rgba(125,211,252,0.45)]"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <a
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-medium text-primary transition-colors hover:border-accent/50 hover:text-accent"
            >
              <Download className="h-4 w-4 text-accent" />
              <span>Download Resume</span>
            </a>

            <Link
              href="/cosmos"
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet/35 bg-violet-soft px-4 py-3 font-mono text-xs font-medium text-primary transition-all hover:border-violet/70 hover:bg-violet/25"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber" />
              <span>Enter Cosmos ✦</span>
            </Link>
          </div>

          {/* Telemetry Footer Metadata */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 font-mono text-xs text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-accent" />
              {personal.coordinates}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber" />
              {personal.availability}
            </span>
          </div>
        </motion.div>

        {/* Right Column: Interactive 3D Gyroscope + Editorial Profile Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: "easeOut", delay: 0.1 }}
          className="relative lg:col-span-5"
        >
          <div className="glass-panel relative h-[340px] sm:h-[410px] w-full overflow-hidden rounded-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.85)]">
            {/* Subtle Instrument HUD Labels */}
            <div className="pointer-events-none absolute left-4 top-3.5 z-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-amber shadow-[0_0_8px_#F59E0B]" />
              <span>FIG 01 // ORBITAL GYRO</span>
            </div>
            <div className="pointer-events-none absolute right-4 top-3.5 z-10 font-mono text-[10px] uppercase tracking-widest text-accent/80">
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
