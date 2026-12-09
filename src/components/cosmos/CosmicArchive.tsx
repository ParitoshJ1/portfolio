"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, BookOpen } from "lucide-react";
import {
  cosmicArchiveCategories,
  cosmicArchiveEntries,
  type CosmicArchiveCategory,
} from "@/data/cosmos";

export function CosmicArchive() {
  const [activeCategory, setActiveCategory] =
    React.useState<CosmicArchiveCategory>("Black Holes & General Relativity");

  const visibleEntries = cosmicArchiveEntries.filter(
    (entry) => entry.category === activeCategory
  );

  return (
    <section id="cosmic-archive" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D4A373]">
            03 // THE COSMIC ARCHIVE
          </span>
          <h2
            className="mt-2 text-3xl font-semibold tracking-tight text-[#F1F5F9] sm:text-4xl"
            style={{ fontFamily: "var(--font-syne), sans-serif" }}
          >
            Equations, Field Notes &amp; Landmark Papers
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#94A3B8]">
            Curated study notes across four core pillars of astrophysics,
            observational ML, and orbital mechanics—editable directly in{" "}
            <span className="font-mono text-xs text-[#D4A373]">
              src/data/cosmos.ts
            </span>
            .
          </p>
        </div>

        {/* Exact 4 Filterable Category Pills */}
        <div
          className="glass-panel mb-8 inline-flex flex-wrap gap-1.5 rounded-xl p-1.5"
          role="tablist"
          aria-label="Filter Cosmic Archive topics"
        >
          {cosmicArchiveCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-lg px-3.5 py-2 font-mono text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "font-semibold text-[#020308]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeArchiveTopic"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#D4A373]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Archive Cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {visibleEntries.map((entry) => (
              <article
                key={entry.id}
                className="glass-panel flex flex-col justify-between rounded-2xl p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#D4A373]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{entry.category}</span>
                  </div>

                  <h3
                    className="mt-3 text-2xl font-medium italic leading-snug text-[#F1F5F9] sm:text-3xl"
                    style={{ fontFamily: "var(--font-cormorant), serif" }}
                  >
                    {entry.title}
                  </h3>

                  {/* Key Equation Box */}
                  <div className="mt-4 rounded-xl border border-[#D4A373]/25 bg-[#04060C] px-4 py-3">
                    <span className="block font-mono text-[9px] uppercase tracking-widest text-[#94A3B8]">
                      {entry.equationLabel}
                    </span>
                    <code className="mt-1 block overflow-x-auto font-mono text-sm font-medium text-[#F1F5F9]">
                      {entry.equation}
                    </code>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
                    {entry.summary}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {entry.keyTakeaways.map((note, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[#CBD5E1]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A373]" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-white/[0.08] pt-4">
                  <a
                    href={entry.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4A373] transition-colors hover:text-[#F1F5F9]"
                  >
                    <span>{entry.sourceName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
