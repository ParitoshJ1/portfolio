"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Telescope, BookOpen, Cpu, Sparkles } from "lucide-react";
import { cosmosFieldNotes } from "@/data/cosmos";

interface FieldNotesDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function FieldNotesDrawer({ open, onClose }: FieldNotesDrawerProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Subtle Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#03050A]/50 backdrop-blur-[2px]"
          />

          {/* Slide-Over Glass Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            aria-label="Field Notes and Cosmic Obsessions"
            className="glass-panel-strong fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border shadow-2xl shadow-black/80"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber">
                  <Sparkles className="h-3 w-3" />
                  <span>OBSERVATORY LOGBOOK</span>
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-primary">
                  Field Notes &amp; Cosmic Obsessions
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Field Notes"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-[#050A16]/80 text-secondary transition-colors hover:border-accent/60 hover:text-primary cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
              <p className="text-sm leading-relaxed text-secondary">
                {cosmosFieldNotes.intro}
              </p>

              {/* Favorite Celestial Objects */}
              <section>
                <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  <Telescope className="h-3.5 w-3.5" />
                  <span>Favorite Celestial Objects</span>
                </div>
                <div className="space-y-2.5">
                  {cosmosFieldNotes.favoriteObjects.map((obj) => (
                    <div
                      key={obj.name}
                      className="rounded-xl border border-border bg-[#050A16]/70 p-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-primary">
                          {obj.name}
                        </h3>
                        <span className="font-mono text-[10px] text-amber">
                          {obj.type}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                        {obj.note}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Books & Topics */}
              <section>
                <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-violet">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Books &amp; Study Topics</span>
                </div>
                <div className="space-y-2">
                  {cosmosFieldNotes.booksAndTopics.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start justify-between gap-3 rounded-xl border border-border bg-[#050A16]/70 px-3.5 py-3"
                    >
                      <div>
                        <p className="text-xs font-medium text-primary">
                          {item.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-secondary">
                          {item.author}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-violet-soft px-2 py-0.5 font-mono text-[10px] text-violet">
                        {item.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* ML in Astronomy Ideas */}
              <section>
                <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>ML-in-Astronomy Ideas</span>
                </div>
                <div className="space-y-2.5">
                  {cosmosFieldNotes.mlInAstronomyIdeas.map((idea) => (
                    <div
                      key={idea.title}
                      className="rounded-xl border border-border bg-[#050A16]/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-primary">
                          {idea.title}
                        </h3>
                        <span className="shrink-0 rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent">
                          {idea.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                        {idea.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Footer Note */}
            <div className="border-t border-border px-6 py-3.5 font-mono text-[10px] text-secondary">
              Editable via <span className="text-accent">src/data/cosmos.ts</span>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
