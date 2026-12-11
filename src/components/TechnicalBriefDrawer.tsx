"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Github,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  ImageIcon,
  ExternalLink,
  Lock,
} from "lucide-react";
import type { Project } from "@/data/portfolio";
import { ProjectPlaceholderSVG } from "./ProjectPlaceholderSVG";

interface TechnicalBriefDrawerProps {
  project: Project | null;
  onClose: () => void;
}

export function TechnicalBriefDrawer({
  project,
  onClose,
}: TechnicalBriefDrawerProps) {
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [project?.id]);

  React.useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  const brief = project?.technicalBrief;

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
            className="fixed inset-0 z-50 bg-[#020308]/75 backdrop-blur-sm"
          />

          {/* Slide-Over Obsidian Technical Brief Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="brief-drawer-title"
            className="glass-panel-strong fixed right-0 top-0 z-50 flex h-full w-full max-w-2xl flex-col border-l border-border shadow-2xl shadow-black/90"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-accent">
                <FileText className="h-3.5 w-3.5" />
                <span>ENGINEERING TECHNICAL BRIEF</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close technical brief"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-[#04060C] text-secondary transition-colors hover:border-white/25 hover:text-primary cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
              {/* Cover Visual */}
              <div className="relative h-48 w-full overflow-hidden border-b border-border">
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

              <div className="space-y-7 p-6 sm:p-8">
                {/* Title & Badges */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-medium text-accent">
                      {project.category}
                    </span>
                    <span className="rounded-md border border-border bg-[#04060C] px-2.5 py-1 font-mono text-[11px] text-secondary">
                      {project.status}
                    </span>
                  </div>

                  <h3
                    id="brief-drawer-title"
                    className="mt-3 font-display text-2xl font-bold text-primary sm:text-3xl"
                  >
                    {project.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-secondary">
                    {project.affiliation}
                  </p>
                </div>

                {/* Overview */}
                <div>
                  <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                    01 // Overview
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                    {brief?.overview || project.summary}
                  </p>
                </div>

                {/* Engineering Specifications Table */}
                {brief?.specs && brief.specs.length > 0 && (
                  <div>
                    <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                      02 // Key Specifications
                    </h4>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {brief.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="rounded-xl border border-border bg-[#04060C]/90 px-3.5 py-2.5"
                        >
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-secondary">
                            {spec.label}
                          </span>
                          <span className="mt-0.5 block text-xs font-medium text-primary">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Methodology */}
                {brief?.methodology && brief.methodology.length > 0 && (
                  <div>
                    <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                      03 // Engineering Methodology
                    </h4>
                    <ol className="mt-3 space-y-2.5">
                      {brief.methodology.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-relaxed text-secondary"
                        >
                          <span className="mt-0.5 font-mono text-xs font-semibold text-accent">
                            0{idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Outcomes */}
                {brief?.outcomes && brief.outcomes.length > 0 && (
                  <div>
                    <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                      04 // Outcomes &amp; Validation
                    </h4>
                    <ul className="mt-3 space-y-2.5">
                      {brief.outcomes.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-secondary"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Future Photo Gallery Slot */}
                <div>
                  <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                    05 // Hardware &amp; Lab Documentation
                  </h4>
                  {brief?.gallery && brief.gallery.length > 0 ? (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {brief.gallery.map((photo) => (
                        <figure
                          key={photo.src}
                          className="overflow-hidden rounded-xl border border-border bg-[#04060C]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.src}
                            alt={photo.caption}
                            className="h-36 w-full object-cover"
                          />
                          <figcaption className="px-3 py-2 font-mono text-[10px] text-secondary">
                            {photo.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#04060C]/70 px-6 py-7 text-center editorial-grid">
                      <ImageIcon className="h-5 w-5 text-accent/70" />
                      <p className="mt-2 font-mono text-xs text-primary">
                        Photo Gallery Slot Ready
                      </p>
                      <p className="mt-1 max-w-xs font-mono text-[10px] leading-relaxed text-secondary">
                        Drop build photos or test plots into{" "}
                        <span className="text-accent">public/images/</span> and list them
                        under <span className="text-primary">technicalBrief.gallery</span>{" "}
                        in <span className="text-accent">src/data/portfolio.ts</span>.
                      </p>
                    </div>
                  )}
                </div>

                {/* Tech Stack */}
                <div className="flex flex-wrap gap-2 border-t border-border pt-5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-border bg-[#04060C] px-2.5 py-1 font-mono text-xs text-secondary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-[#04060C]/90 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border bg-surface px-4 py-2 font-mono text-xs text-secondary transition-colors hover:text-primary cursor-pointer"
              >
                Close Brief
              </button>

              <div className="flex items-center gap-2.5">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-primary hover:border-white/25"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-accent" />
                    <span>Live Demo</span>
                  </a>
                )}

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={project.githubTooltip}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-[#020308] transition-colors hover:bg-white"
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
