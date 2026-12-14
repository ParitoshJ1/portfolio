"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  X,
  Github,
  ArrowUpRight,
  CheckCircle2,
  ImageIcon,
  ExternalLink,
  Lock,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import type { BriefSectionContent, Project } from "@/data/portfolio";
import { ProjectPlaceholderSVG } from "./ProjectPlaceholderSVG";
import { MlProgressEditorialStrip } from "./MlProgressLive";

interface TechnicalBriefDrawerProps {
  project: Project | null;
  initialTrackId?: string | null;
  onClose: () => void;
}

export function TechnicalBriefDrawer({
  project,
  initialTrackId,
  onClose,
}: TechnicalBriefDrawerProps) {
  const [imgError, setImgError] = React.useState(false);
  const [activeTrackId, setActiveTrackId] = React.useState<string | null>(null);
  const [activeStageIdx, setActiveStageIdx] = React.useState<number>(0);
  const [scrollProgress, setScrollProgress] = React.useState<number>(0);
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  React.useEffect(() => {
    setImgError(false);
    setScrollProgress(0);
    setActiveStageIdx(0);
    if (project?.technicalBrief?.tracks && project.technicalBrief.tracks.length > 0) {
      const requested =
        initialTrackId &&
        project.technicalBrief.tracks.some((t) => t.id === initialTrackId)
          ? initialTrackId
          : project.technicalBrief.tracks[0].id;
      setActiveTrackId(requested);
    } else {
      setActiveTrackId(null);
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [project?.id, initialTrackId, project?.technicalBrief?.tracks]);

  React.useEffect(() => {
    setActiveStageIdx(0);
  }, [activeTrackId]);

  React.useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  const handleScroll = React.useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      return;
    }
    setScrollProgress(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));
  }, []);

  const brief = project?.technicalBrief;
  const tracks = brief?.tracks;
  const activeTrack =
    tracks && tracks.length > 0
      ? tracks.find((t) => t.id === activeTrackId) || tracks[0]
      : null;

  const content: BriefSectionContent | undefined = activeTrack || brief;
  const pipeline = content?.pipeline || [];
  const selectedStage = pipeline[activeStageIdx] || pipeline[0];
  const isInternalLive = Boolean(project?.liveUrl?.startsWith("/"));

  return (
    <AnimatePresence>
      {project && (
        <>
          {/* Dimmed Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#020308]/80 backdrop-blur-md"
          />

          {/* Spacious Editorial Dossier Sheet */}
          <motion.aside
            initial={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="brief-drawer-title"
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-4xl md:w-[860px] flex-col border-l border-white/10 bg-[#060810]/95 backdrop-blur-xl shadow-2xl shadow-black/95"
          >
            {/* Top Scroll Progress Bar */}
            <div className="relative h-[2px] w-full bg-white/[0.06]">
              <div
                className="h-full bg-gradient-to-r from-[#94A3B8] via-[#D4A373] to-[#F1F5F9] transition-[width] duration-100 ease-out"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>

            {/* Minimal Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 sm:px-10 py-4">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                <span>ENGINEERING DOSSIER</span>
                <span className="text-white/20">/</span>
                <span className="text-secondary">{project.category}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close engineering dossier"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-secondary transition-colors hover:border-white/25 hover:text-primary cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Editorial Body */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto"
            >
              {/* Cover Schematic / Photo */}
              <div className="relative h-56 sm:h-64 w-full overflow-hidden border-b border-white/10">
                {project.image && project.image.trim() !== "" && !imgError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.image}
                    alt={project.title}
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ProjectPlaceholderSVG type={project.placeholderType} />
                )}
              </div>

              <div className="px-6 sm:px-12 py-10 space-y-12">
                {/* Header & Lead Hook */}
                <header>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                    <span className="inline-flex items-center gap-1.5 text-primary">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          project.status === "Active" ||
                          project.status === "Simulation Complete" ||
                          project.status === "Dual-Track · Active"
                            ? "bg-emerald-400"
                            : project.status === "In Progress"
                            ? "bg-accent"
                            : "bg-slate-400"
                        }`}
                      />
                      <span>{project.status}</span>
                    </span>
                    <span className="text-white/20">·</span>
                    <span className="text-secondary">{project.affiliation}</span>
                  </div>

                  <h3
                    id="brief-drawer-title"
                    className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight text-primary leading-[1.15]"
                  >
                    {project.title}
                  </h3>

                  <p className="mt-4 max-w-[65ch] text-[16.5px] leading-[1.8] text-secondary">
                    {project.summary}
                  </p>

                  {/* Segmented Multi-Track Switcher (e.g. NIDAR RescueSwarm / AirMouse / Shared Stack) */}
                  {tracks && tracks.length > 0 && (
                    <div className="mt-8 border-t border-white/10 pt-7">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-secondary">
                        Select Engineering Track
                      </span>
                      <div
                        role="tablist"
                        aria-label="Project engineering tracks"
                        className="mt-3 flex flex-wrap gap-2"
                      >
                        {tracks.map((track) => {
                          const isActive = activeTrack?.id === track.id;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => setActiveTrackId(track.id)}
                              className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs transition-all cursor-pointer ${
                                isActive
                                  ? "border-accent/60 bg-accent/15 text-primary font-semibold"
                                  : "border-white/10 bg-white/[0.02] text-secondary hover:border-white/25 hover:text-primary"
                              }`}
                            >
                              <span>{track.label}</span>
                              {track.statusBadge && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                    track.statusBadge === "Simulation Complete"
                                      ? "bg-emerald-400/15 text-emerald-300"
                                      : "bg-white/10 text-secondary"
                                  }`}
                                >
                                  {track.statusBadge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {activeTrack && (
                        <p className="mt-4 max-w-[65ch] text-sm leading-relaxed text-accent/90">
                          {activeTrack.subtitle}
                        </p>
                      )}
                    </div>
                  )}
                </header>

                {content && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTrack?.id || project.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-12"
                    >
                      {/* Large Typographic Callout Metrics (Open, Unboxed) */}
                      {content.callouts && content.callouts.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-white/10 py-7">
                          {content.callouts.map((c) => (
                            <div key={c.label}>
                              <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary">
                                {c.value}
                              </div>
                              <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-secondary">
                                {c.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Beat 01 // The Hard Problem */}
                      <section>
                        <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                          01 // The Hard Problem
                        </h4>
                        <p className="mt-4 max-w-[65ch] text-[16.5px] leading-[1.8] text-primary/90">
                          {content.hardProblem}
                        </p>
                      </section>

                      {/* Beat 02 // How It Works (Interactive Architecture Strip) */}
                      {pipeline.length > 0 && (
                        <section className="border-t border-white/10 pt-10">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                              02 // How It Works
                            </h4>
                            <span className="font-mono text-[11px] text-secondary">
                              Click any stage to inspect the engineering decision
                            </span>
                          </div>

                          {/* Clickable Horizontal Pipeline Strip */}
                          <div className="mt-5 flex flex-wrap items-center gap-2">
                            {pipeline.map((item, idx) => {
                              const isSelected = idx === activeStageIdx;
                              return (
                                <React.Fragment key={item.stage}>
                                  <button
                                    type="button"
                                    onClick={() => setActiveStageIdx(idx)}
                                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-xs transition-all cursor-pointer ${
                                      isSelected
                                        ? "border-accent bg-accent/15 text-primary font-semibold shadow-[0_0_20px_rgba(212,163,115,0.16)]"
                                        : "border-white/10 bg-white/[0.02] text-secondary hover:border-white/25 hover:text-primary"
                                    }`}
                                  >
                                    <span className="text-[10px] text-accent">
                                      0{idx + 1}
                                    </span>
                                    <span>{item.stage}</span>
                                  </button>
                                  {idx < pipeline.length - 1 && (
                                    <ChevronRight className="h-3.5 w-3.5 text-white/25" />
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </div>

                          {/* Selected Stage Decision Readout */}
                          {selectedStage && (
                            <motion.div
                              key={selectedStage.stage}
                              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.18 }}
                              className="mt-6 border-l-2 border-accent pl-5 py-1"
                            >
                              <div className="flex flex-wrap items-baseline gap-2.5">
                                <span className="font-display text-lg font-semibold text-primary">
                                  {selectedStage.stage}
                                </span>
                                <span className="font-mono text-xs text-accent">
                                  — {selectedStage.summary}
                                </span>
                              </div>
                              <p className="mt-2.5 max-w-[65ch] text-[15.5px] leading-[1.8] text-secondary">
                                {selectedStage.decision}
                              </p>
                            </motion.div>
                          )}
                        </section>
                      )}

                      {/* Beat 03 // Engineering Specs & Tradeoffs (Open Hairline Table) */}
                      {content.specs && content.specs.length > 0 && (
                        <section className="border-t border-white/10 pt-10">
                          <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                            03 // Key Engineering Specs &amp; Tradeoffs
                          </h4>
                          <dl className="mt-5 divide-y divide-white/10 border-y border-white/10">
                            {content.specs.map((spec) => (
                              <div
                                key={spec.label}
                                className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-6"
                              >
                                <dt className="font-mono text-xs uppercase tracking-wider text-secondary sm:col-span-4">
                                  {spec.label}
                                </dt>
                                <dd className="sm:col-span-8">
                                  <div className="text-[15.5px] font-medium text-primary">
                                    {spec.value}
                                  </div>
                                  {spec.note && (
                                    <p className="mt-1 text-sm leading-relaxed text-secondary">
                                      {spec.note}
                                    </p>
                                  )}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </section>
                      )}

                      {/* Beat 04 // Status & Proof */}
                      <section className="border-t border-white/10 pt-10">
                        <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                          04 // Status &amp; Proof
                        </h4>

                        {content.outcomes && content.outcomes.length > 0 && (
                          <ul className="mt-5 space-y-3.5 max-w-[65ch]">
                            {content.outcomes.map((item, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-3 text-[16px] leading-[1.75] text-secondary"
                              >
                                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* Live PROGRESS_LOG.md Feed for ml-astro-workspace */}
                        {project.liveProgressFeed && (
                          <div className="mt-8 border-t border-white/10 pt-7">
                            <MlProgressEditorialStrip compact />
                          </div>
                        )}
                      </section>
                    </motion.div>
                  </AnimatePresence>
                )}

                {/* Hardware & Lab Documentation / Photo Gallery Slot */}
                <section className="border-t border-white/10 pt-10">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                    Field Photos &amp; Visual Documentation
                  </h4>
                  {brief?.gallery && brief.gallery.length > 0 ? (
                    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      {brief.gallery.map((photo) => (
                        <figure
                          key={photo.src}
                          className="overflow-hidden rounded-xl border border-white/10 bg-[#04060C]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.src}
                            alt={photo.caption}
                            className="h-44 w-full object-cover"
                          />
                          <figcaption className="px-3.5 py-2.5 font-mono text-[11px] text-secondary">
                            {photo.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-dashed border-white/15 rounded-xl px-6 py-5 bg-white/[0.015]">
                      <div className="flex items-center gap-3.5">
                        <ImageIcon className="h-5 w-5 shrink-0 text-accent/70" />
                        <div>
                          <p className="font-mono text-xs text-primary">
                            Documentation Gallery Slot Ready
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-secondary">
                            Drop build photos or test plots into{" "}
                            <span className="text-accent">public/images/</span>{" "}
                            and add them to{" "}
                            <span className="text-primary">
                              technicalBrief.gallery
                            </span>
                            .
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                {/* Tech Stack */}
                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-7">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 font-mono text-xs text-secondary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Clean Footer Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#04060C]/95 px-6 sm:px-10 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 font-mono text-xs text-secondary transition-colors hover:border-white/25 hover:text-primary cursor-pointer"
              >
                Close Dossier
              </button>

              <div className="flex flex-wrap items-center gap-3">
                {project.liveUrl &&
                  (isInternalLive ? (
                    <Link
                      href={project.liveUrl}
                      onClick={onClose}
                      className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent/15 px-5 py-2 text-xs font-semibold text-primary transition-all hover:bg-accent/25"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-accent" />
                      <span>{project.liveLabel || "Explore Live"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-primary hover:border-white/30"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-accent" />
                      <span>{project.liveLabel || "Live Demo"}</span>
                    </a>
                  ))}

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={project.githubTooltip}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-[#020308] transition-colors hover:bg-white"
                  >
                    {project.githubPrivate ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Github className="h-3.5 w-3.5" />
                    )}
                    <span>{project.githubLabel || "View Repository"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
