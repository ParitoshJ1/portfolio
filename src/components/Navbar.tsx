"use client";

import * as React from "react";
import Link from "next/link";
import { FileText, Menu, X, Sparkles } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "ML & Code", href: "#ml-code" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-[#03050A]/65 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Mark */}
        <a
          href="#about"
          className="group flex items-center gap-1 font-display text-xl font-bold tracking-tight text-primary"
        >
          <span>PJ</span>
          <span className="text-accent transition-transform duration-200 group-hover:scale-125">
            .
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-secondary transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {/* Glowing Cosmos Pill Link */}
          <Link
            href="/cosmos"
            className="cosmos-pill-glow group inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-gradient-to-r from-[#7DD3FC]/15 via-[#A78BFA]/20 to-[#F59E0B]/15 px-3.5 py-1.5 font-mono text-xs font-medium tracking-wide text-primary transition-all hover:border-accent/80 hover:from-[#7DD3FC]/25 hover:to-[#A78BFA]/30"
          >
            <span>Cosmos</span>
            <span className="text-amber transition-transform duration-300 group-hover:rotate-45">
              ✦
            </span>
          </Link>

          <a
            href={portfolioData.personal.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3.5 py-2 font-mono text-xs font-medium tracking-wide text-primary transition-colors hover:border-accent/60 hover:text-accent"
          >
            <FileText className="h-3.5 w-3.5 text-accent" />
            <span>Resume</span>
          </a>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-primary md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-[#050914]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-2.5" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:bg-surface hover:text-primary"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/cosmos"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/15 px-4 py-2.5 font-mono text-xs font-medium text-primary"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber" />
              <span>Explore Cosmos ✦</span>
            </Link>
            <a
              href={portfolioData.personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 font-mono text-xs font-medium text-primary"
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
