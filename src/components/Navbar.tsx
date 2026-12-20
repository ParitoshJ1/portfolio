"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { FileText, Menu, X, Compass } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

const navLinks = [
  { id: "about", label: "About", href: "#about" },
  { id: "control-lab", label: "Control Lab", href: "#control-lab" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "ml-code", label: "ML & Code", href: "#ml-code" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string>("about");
  const prefersReduced = useReducedMotion();

  React.useEffect(() => {
    const sections = navLinks
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#020308]/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        {/* Brand Mark */}
        <a
          href="#about"
          className="group flex items-center gap-0.5 font-display text-xl font-bold tracking-tight text-primary"
        >
          <span>PJ</span>
          <span className="text-accent transition-transform duration-200 group-hover:scale-125">
            .
          </span>
        </a>

        {/* Desktop Nav with Active Sliding Pill */}
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Primary"
        >
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveId(link.id)}
                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-primary"
                    : "text-secondary hover:text-primary"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                    className="absolute inset-0 rounded-full border border-white/[0.08] bg-white/[0.05]"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/cosmos"
            className="cosmos-pill-glow group inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-3.5 py-1.5 font-mono text-xs font-medium tracking-wide text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/75 hover:bg-accent/15"
          >
            <span>Cosmos</span>
            <span className="text-accent transition-transform duration-300 group-hover:rotate-45">
              ✦
            </span>
          </Link>

          <a
            href={portfolioData.personal.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 font-mono text-xs font-medium tracking-wide text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06]"
          >
            <FileText className="h-3.5 w-3.5 text-accent" />
            <span>Resume</span>
          </a>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-primary md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.06] bg-[#04060D]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveId(link.id);
                  setMobileOpen(false);
                }}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  activeId === link.id
                    ? "bg-white/[0.06] text-primary"
                    : "text-secondary hover:bg-white/[0.03] hover:text-primary"
                }`}
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/cosmos"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg border border-accent/35 bg-accent/10 px-4 py-2.5 font-mono text-xs font-medium text-primary"
            >
              <Compass className="h-3.5 w-3.5 text-accent" />
              <span>Enter Cosmos Observatory ✦</span>
            </Link>
            <a
              href={portfolioData.personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 font-mono text-xs font-medium text-primary"
            >
              <FileText className="h-3.5 w-3.5 text-accent" />
              <span>Download Resume</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
