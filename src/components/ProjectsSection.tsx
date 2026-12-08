"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, ArrowUpRight, Layers } from "lucide-react";
import { portfolioData, type Project } from "@/data/portfolio";
import { ProjectPlaceholderSVG } from "./ProjectPlaceholderSVG";
import { TiltCard } from "./TiltCard";
import { ProjectModal } from "./ProjectModal";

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
                      ? "text-[#03050A] font-semibold"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeProjectTab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-accent shadow-[0_0_16px_rgba(125,211,252,0.35)]"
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
            {filteredProjects.map((project) => (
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
                    <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-border bg-[#03050A]/80 px-2.5 py-1 font-mono text-[10px] font-medium text-primary backdrop-blur-md">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          project.status === "Active"
                            ? "bg-emerald-400 shadow-[0_0_8px_#34D399]"
                            : project.status === "In Progress"
                            ? "bg-amber shadow-[0_0_8px_#F59E0B]"
                            : "bg-accent"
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
                      <span className="truncate font-mono text-[11px] text-amber">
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
                          className="rounded-md border border-border bg-[#050A16]/75 px-2 py-0.5 font-mono text-[11px] text-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="mt-6 flex items-center gap-2.5 border-t border-border pt-4">
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-[#050A16]/75 px-3.5 py-2 text-xs font-medium text-primary transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-[#03050A] transition-colors hover:bg-accent-hover cursor-pointer"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Technical Details Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
