"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { MapPin, Calendar } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

export function ExperienceSection() {
  return (
    <section id="experience" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-amber">
            03 // CAMPUS &amp; LAB EXPERIENCE
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Clubs &amp; Research
          </h2>
        </div>

        <div className="relative space-y-6 before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-px before:bg-gradient-to-b before:from-accent/60 before:via-violet/50 before:to-transparent sm:before:left-[19px]">
          {portfolioData.experience.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="relative pl-10 sm:pl-14"
            >
              {/* Timeline Node */}
              <span className="absolute left-2 top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-accent bg-[#03050A] shadow-[0_0_12px_rgba(125,211,252,0.5)] sm:left-3">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" />
              </span>

              <div className="glass-panel rounded-2xl p-6 transition-colors hover:border-accent/45 sm:p-7">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-xl font-bold text-primary">
                      {item.organization}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-accent">
                      {item.role}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-secondary">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#050A16]/75 px-2.5 py-1">
                      <Calendar className="h-3 w-3 text-amber" />
                      {item.period}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-accent" />
                      {item.location}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-secondary">
                  {item.summary}
                </p>

                <ul className="mt-4 space-y-2">
                  {item.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-secondary"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-[#050A16]/75 px-2.5 py-0.5 font-mono text-[11px] text-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
