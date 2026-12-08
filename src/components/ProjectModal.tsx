"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Github, CheckCircle2, ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/portfolio";
import { ProjectPlaceholderSVG } from "./ProjectPlaceholderSVG";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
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

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050A]/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl shadow-2xl shadow-black/70"
          >
            {/* Header Cover */}
            <div className="relative h-52 w-full overflow-hidden border-b border-border">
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

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-[#03050A]/80 text-primary backdrop-blur-md hover:border-accent hover:text-accent cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-medium text-accent">
                  {project.category}
                </span>
                <span className="rounded-md border border-border bg-[#050A16]/80 px-2.5 py-1 font-mono text-[11px] text-amber">
                  {project.status}
                </span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-3 font-display text-2xl font-bold text-primary"
              >
                {project.title}
              </h3>
              <p className="mt-1 font-mono text-xs text-secondary">
                {project.affiliation}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-secondary">
                {project.summary}
              </p>

              {/* Key Engineering Highlights */}
              <div className="mt-6">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                  Engineering Highlights
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {project.highlights.map((item, idx) => (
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

              {/* Tech Stack */}
              <div className="mt-6 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-border bg-[#050A16]/80 px-2.5 py-1 font-mono text-xs text-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Footer Actions */}
              <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-border bg-[#050A16]/80 px-4 py-2 text-xs font-medium text-secondary hover:text-primary cursor-pointer"
                >
                  Close
                </button>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-[#03050A] hover:bg-accent-hover"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>View on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
