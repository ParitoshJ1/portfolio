"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Github, ArrowUpRight, FileText, Lock } from "lucide-react";
import { portfolioData, type Project } from "@/data/portfolio";
import { ProjectPlaceholderSVG } from "./ProjectPlaceholderSVG";
import { TiltCard } from "./TiltCard";
import { TechnicalBriefDrawer } from "./TechnicalBriefDrawer";
import { Reveal } from "./MotionPrimitives";

function ProjectCover({ project }: { project: Project }) {
  const [imgError, setImgError] = React.useState(false);
  const hasImage = Boolean(
    project.image && project.image.trim() !== "" && !imgError
  );

  if (hasImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={project.image}
        alt={project.title}
        onError={() => setImgError(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  return <ProjectPlaceholderSVG type={project.placeholderType} />;
}

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = React.useState<string>("All");
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(
    null
  );
  const [hoveredTech, setHoveredTech] = React.useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const filteredProjects =
    activeCategory === "All"
      ? portfolioData.projects
      : portfolioData.projects.filter((p) => p.category === activeCategory);

  return (
    <section id="projects" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Unboxed Open Section Header */}
        <Reveal>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                01 // Selected Engineering Work
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                Featured Projects
              </h2>
              <p className="mt-4 max-w-[62ch] text-base leading-[1.7] text-secondary">
                Hardware builds, experimental fluid mechanics, and machine
                learning pipelines—hover any stack tag to highlight matching
                work.
              </p>
            </div>

            {/* Clean Filter Pill Tabs */}
            <div
              className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/[0.06] bg-[#080A10]/60 p-1.5 backdrop-blur-md"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {portfolioData.projectCategories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono text-xs font-medium cursor-pointer transition-colors ${
                      isActive
                        ? "font-semibold text-[#020308]"
                        : "text-secondary hover:text-primary"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeProjectTab"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-full bg-primary"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Breathable 2-Column Project Grid */}
        <motion.div
          layout={!prefersReduced}
          className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => {
              const hasGithub = Boolean(
                project.githubUrl && project.githubUrl.trim() !== ""
              );
              const matchesHoveredTech =
                !hoveredTech ||
                project.techStack.some(
                  (t) => t.toLowerCase() === hoveredTech.toLowerCase()
                );

              return (
                <motion.div
                  key={project.id}
                  layout={!prefersReduced}
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{
                    duration: 0.38,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`transition-opacity duration-250 ${
                    matchesHoveredTech ? "opacity-100" : "opacity-40"
                  }`}
                >
                  <TiltCard
                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-[#080A10]/60 backdrop-blur-md transition-colors duration-300 ${
                      hoveredTech && matchesHoveredTech
                        ? "border-accent/45"
                        : "border-white/[0.06]"
                    }`}
                  >
                    {/* Cover Visual / Blueprint SVG Fallback */}
                    <div className="relative h-52 w-full overflow-hidden border-b border-white/[0.06]">
                      <ProjectCover project={project} />

                      {/* Minimal Status Indicator */}
                      <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#020308]/80 px-3 py-1 font-mono text-[10px] font-medium text-primary backdrop-blur-md">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            project.status === "Active" ||
                            project.status === "Simulation Complete"
                              ? "bg-emerald-400"
                              : project.status === "In Progress"
                              ? "bg-accent"
                              : "bg-slate-400"
                          }`}
                        />
                        <span>{project.status}</span>
                      </div>
                    </div>

                    {/* Generous Card Body */}
                    <div className="relative z-20 flex flex-1 flex-col p-7 sm:p-8">
                      <div className="flex items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-accent">{project.category}</span>
                        <span className="truncate text-secondary">
                          {project.metrics[0]?.value}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-primary transition-colors group-hover:text-accent">
                        {project.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-secondary/85">
                        {project.affiliation}
                      </p>

                      <p className="mt-4 max-w-[62ch] text-[15.5px] leading-[1.7] text-secondary">
                        {project.summary}
                      </p>

                      {/* Interactive Skill / Stack Pills */}
                      <div className="mt-6 flex flex-wrap gap-2">
                        {project.techStack.map((tech) => {
                          const isTechActive =
                            hoveredTech?.toLowerCase() === tech.toLowerCase();
                          return (
                            <button
                              key={tech}
                              type="button"
                              onMouseEnter={() => setHoveredTech(tech)}
                              onMouseLeave={() => setHoveredTech(null)}
                              onFocus={() => setHoveredTech(tech)}
                              onBlur={() => setHoveredTech(null)}
                              onClick={() =>
                                setHoveredTech((prev) =>
                                  prev === tech ? null : tech
                                )
                              }
                              className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-all duration-200 cursor-pointer ${
                                isTechActive
                                  ? "-translate-y-0.5 border-accent/60 bg-accent/15 text-primary shadow-[0_0_14px_rgba(212,163,115,0.22)]"
                                  : "border-white/[0.07] bg-white/[0.02] text-secondary hover:-translate-y-0.5 hover:border-accent/40 hover:text-primary"
                              }`}
                            >
                              {tech}
                            </button>
                          );
                        })}
                      </div>

                      {/* Tactile Conditional Actions */}
                      <div className="mt-8 flex items-center gap-3 border-t border-white/[0.06] pt-6">
                        {hasGithub && project.githubUrl && (
                          <div className="group/repo relative flex-1">
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={project.githubTooltip}
                              className="group/btn inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5 text-xs font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.05]"
                            >
                              {project.githubPrivate ? (
                                <Lock className="h-3.5 w-3.5 shrink-0 text-accent" />
                              ) : (
                                <Github className="h-3.5 w-3.5 shrink-0" />
                              )}
                              <span className="truncate">
                                {project.githubLabel || "GitHub"}
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                            </a>

                            {project.githubPrivate && project.githubTooltip && (
                              <div
                                role="tooltip"
                                className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2.5 w-64 -translate-x-1/2 rounded-xl border border-white/10 bg-[#04060C]/95 p-3 font-mono text-[10px] leading-relaxed text-secondary opacity-0 shadow-2xl backdrop-blur-md transition-opacity duration-200 group-hover/repo:opacity-100 group-focus-within/repo:opacity-100"
                              >
                                {project.githubTooltip}
                              </div>
                            )}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className={`group/btn inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                            hasGithub
                              ? "bg-primary text-[#020308] hover:bg-white"
                              : "border border-accent/40 bg-accent/10 text-primary hover:border-accent/75 hover:bg-accent/20"
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5 text-current" />
                          <span>Technical Brief</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                        </button>
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Slide-Over Technical Brief Drawer */}
      <TechnicalBriefDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
