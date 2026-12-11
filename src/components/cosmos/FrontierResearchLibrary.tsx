"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  RESEARCH_DOMAINS,
  COSMOS_RESEARCH_DOSSIERS,
  type ResearchDomain,
} from "@/data/cosmos-research";

export function FrontierResearchLibrary() {
  const [activeDomain, setActiveDomain] = React.useState<ResearchDomain>(
    "Frontiers of Astro-ML & AI in Space"
  );
  const [expandedId, setExpandedId] = React.useState<string | null>(
    "astro-foundation-models"
  );

  const visibleDossiers = COSMOS_RESEARCH_DOSSIERS.filter(
    (d) => d.domain === activeDomain
  );

  // Auto-open the first dossier when switching domains so readers immediately see deep content
  const handleSelectDomain = (domain: ResearchDomain) => {
    setActiveDomain(domain);
    const first = COSMOS_RESEARCH_DOSSIERS.find((d) => d.domain === domain);
    setExpandedId(first?.id ?? null);
  };

  return (
    <section id="frontier-research" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Open Editorial Journal Heading */}
        <div className="border-b border-white/10 pb-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#D4A373]">
            III · Technical Knowledge &amp; 2026 Frontier Research Hub
          </span>
          <h2
            className="mt-3 text-4xl font-light italic tracking-wide text-[#F1F5F9] sm:text-5xl"
            style={{ fontFamily: "var(--font-cosmos-serif)" }}
          >
            Deep-Space Study Dossiers
          </h2>
          <p className="mt-4 max-w-[64ch] text-[15.5px] leading-[1.78] text-[#94A3B8]">
            A living technical monograph spanning Astro-ML, 2026 frontier
            missions, relativistic geometry, cosmological tensions, and
            astrodynamics—complete with governing equations, open problems, and
            primary literature.
          </p>
        </div>

        {/* Minimal Horizontal Domain Filter Bar (No Boxy Container) */}
        <div
          className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-b border-white/10 pb-5"
          role="tablist"
          aria-label="Filter frontier research domains"
        >
          {RESEARCH_DOMAINS.map((domain, idx) => {
            const isActive = activeDomain === domain;
            return (
              <button
                key={domain}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectDomain(domain)}
                className={`relative pb-1.5 text-left font-mono text-xs transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#F1F5F9]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                <span className="mr-1.5 text-[10px] text-[#D4A373]">
                  0{idx + 1}
                </span>
                <span>{domain}</span>
                {isActive && (
                  <motion.span
                    layoutId="activeResearchDomainUnderline"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#D4A373]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Open Hairline-Separated Expandable Dossiers */}
        <div className="mt-4 divide-y divide-white/10">
          {visibleDossiers.map((dossier) => {
            const isOpen = expandedId === dossier.id;
            return (
              <article key={dossier.id} className="py-7">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId((prev) =>
                      prev === dossier.id ? null : dossier.id
                    )
                  }
                  aria-expanded={isOpen}
                  className="group flex w-full items-start justify-between gap-6 text-left cursor-pointer"
                >
                  <div>
                    <h3
                      className="text-2xl font-light italic text-[#F1F5F9] transition-colors group-hover:text-[#D4A373] sm:text-3xl"
                      style={{ fontFamily: "var(--font-cosmos-serif)" }}
                    >
                      {dossier.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#94A3B8]">
                      {dossier.subtitle}
                    </p>
                  </div>

                  <span
                    className={`mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#94A3B8] transition-all duration-200 group-hover:border-[#D4A373] group-hover:text-[#D4A373] ${
                      isOpen ? "rotate-180 border-[#D4A373]/60 text-[#D4A373]" : ""
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-7 grid grid-cols-1 gap-10 pb-2 lg:grid-cols-12">
                        {/* Left Column: Core Idea & Governing Equations */}
                        <div className="space-y-6 lg:col-span-6">
                          <div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4A373]">
                              Core Idea
                            </span>
                            <p className="mt-2.5 max-w-[60ch] text-[15.5px] leading-[1.78] text-[#CBD5E1]">
                              {dossier.coreIdea}
                            </p>
                          </div>

                          {dossier.equations.map((eq) => (
                            <div
                              key={eq.label}
                              className="border-l-2 border-[#D4A373]/60 bg-white/[0.02] py-3 pl-4 pr-3"
                            >
                              <span className="block font-mono text-[9.5px] uppercase tracking-widest text-[#94A3B8]">
                                {eq.label}
                              </span>
                              <code className="mt-1.5 block overflow-x-auto font-mono text-xs text-[#F1F5F9] sm:text-sm">
                                {eq.expression}
                              </code>
                            </div>
                          ))}
                        </div>

                        {/* Right Column: Frontier Open Problems, Solutions & References */}
                        <div className="space-y-6 lg:col-span-6">
                          <div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4A373]">
                              Current Frontier &amp; Open Problems
                            </span>
                            <ul className="mt-2.5 space-y-2.5">
                              {dossier.frontierAndOpenProblems.map((p, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2.5 text-sm leading-[1.75] text-[#94A3B8]"
                                >
                                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#D4A373]" />
                                  <span>{p}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4A373]">
                              New Solutions Being Explored
                            </span>
                            <ul className="mt-2.5 space-y-2.5">
                              {dossier.newSolutionsExplored.map((s, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2.5 text-sm leading-[1.75] text-[#CBD5E1]"
                                >
                                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#93C5FD]" />
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-4">
                            {dossier.references.map((ref) => (
                              <a
                                key={ref.url}
                                href={ref.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-1.5 font-mono text-xs text-[#D4A373] transition-colors hover:text-[#F1F5F9]"
                              >
                                <span>{ref.title}</span>
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
