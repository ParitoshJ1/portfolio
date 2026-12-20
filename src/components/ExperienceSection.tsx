"use client";

import * as React from "react";
import { MapPin, Calendar } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { Reveal } from "./MotionPrimitives";

export function ExperienceSection() {
  return (
    <section id="experience" className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-6">
        <Reveal>
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              03 // Campus &amp; Lab Experience
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Clubs &amp; Research
            </h2>
          </div>
        </Reveal>

        {/* Open, Unboxed Editorial Timeline Directly on Deep Space */}
        <div className="divide-y divide-white/[0.06]">
          {portfolioData.experience.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.08}>
              <article className="grid grid-cols-1 gap-6 py-10 first:pt-0 last:pb-0 lg:grid-cols-12 lg:gap-10">
                {/* Left Column: Period & Location */}
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-accent">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{item.period}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 font-mono text-xs text-secondary">
                    <MapPin className="h-3.5 w-3.5 text-secondary/70" />
                    <span>{item.location}</span>
                  </div>
                </div>

                {/* Right Column: Role, Summary & Highlights */}
                <div className="lg:col-span-8">
                  <h3 className="font-display text-2xl font-bold text-primary">
                    {item.organization}
                  </h3>
                  <p className="mt-1 text-base font-medium text-accent">
                    {item.role}
                  </p>

                  <p className="mt-4 max-w-[62ch] text-base leading-[1.7] text-secondary">
                    {item.summary}
                  </p>

                  <ul className="mt-5 space-y-3">
                    {item.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex max-w-[62ch] items-start gap-3 text-[15.5px] leading-[1.7] text-secondary"
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/80" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/[0.07] bg-white/[0.02] px-3 py-1 font-mono text-[11px] text-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
