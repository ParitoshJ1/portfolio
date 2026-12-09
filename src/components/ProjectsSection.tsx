"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, ArrowUpRight, FileText } from "lucide-react";
import { portfolioData, type Project } from "@/data/portfolio";
import { ProjectPlaceholderSVG } from "./ProjectPlaceholderSVG";
import { TiltCard } from "./TiltCard";
import { TechnicalBriefDrawer } from "./TechnicalBriefDrawer";

function ProjectCover({ project }: { project: Project }) {
  const [imgError, setImgError] = React.useState(false);
  const hasImage = Boolean(project.image && project.image.trim() !== "" && !imgError);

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
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);

  const filteredProjects =
    activeCategory === "All"
      ? portfolioData.projects
      : portfolioData.projects.filter((p) => p.category === activeCategory);

  return (
    <section id="projects" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              01 // SELECTED ENGINEERING WORK
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Featured Projects
            </h2>
          </div>

          {/* Animated Filter Pill Tabs */}
          <div
            className="glass-panel inline-flex flex-wrap gap-1.5 rounded-xl p-1.5"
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
                  className={`relative rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium cursor-pointer transition-colors ${
                    isActive
                      ? "font-semibold text-[#020308]"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeProjectTab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-primary"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Cards Grid */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const hasGithub = Boolean(project.githubUrl && project.githubUrl.trim() !== "");

              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28 }}
                >
                  <TiltCard className="glass-panel group flex h-full flex-col overflow-hidden rounded-2xl">
                    {/* Cover Visual / Blueprint SVG Fallback */}
                    <div className="relative h-48 w-full overflow-hidden border-b border-border">
                      <ProjectCover project={project} />

                      {/* Status Pill Overlay */}
                      <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-border bg-[#020308]/85 px-2.5 py-1 font-mono text-[10px] font-medium text-primary backdrop-blur-md">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            project.status === "Active"
                              ? "bg-emerald-400"
                              : project.status === "In Progress"
                              ? "bg-accent"
                              : "bg-slate-400"
                          }`}
                        />
                        <span>{project.status}</span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="relative z-20 flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent">
                          {project.category}
                        </span>
                        <span className="truncate font-mono text-[11px] text-secondary">
                          {project.metrics[0]?.value}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-primary transition-colors group-hover:text-accent">
                        {project.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] text-secondary">
                        {project.affiliation}
                      </p>

                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-secondary">
                        {project.summary}
                      </p>

                      {/* Tech Stack Pills */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-border bg-[#04060C]/90 px-2 py-0.5 font-mono text-[11px] text-secondary"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Strict Conditional Actions: Omit GitHub when no githubUrl */}
                      <div className="mt-6 flex items-center gap-2.5 border-t border-border pt-4">
                        {hasGithub && project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-[#04060C]/90 px-3.5 py-2 text-xs font-medium text-primary transition-colors hover:border-white/25"
                          >
                            <Github className="h-3.5 w-3.5" />
                            <span>GitHub</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            hasGithub
                              ? "bg-primary text-[#020308] hover:bg-white"
                              : "border border-accent/40 bg-accent-soft text-primary hover:border-accent/80 hover:bg-accent/20"
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5 text-current" />
                          <span>Technical Brief</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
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
