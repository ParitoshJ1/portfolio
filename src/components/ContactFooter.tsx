"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Copy,
  Check,
  Github,
  Linkedin,
  Code2,
  Instagram,
  Telescope,
  ArrowUpRight,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { Reveal } from "./MotionPrimitives";

export function ContactFooter() {
  const { personal, socials } = portfolioData;
  const [copied, setCopied] = React.useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      const input = document.createElement("input");
      input.value = personal.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const socialItems = [
    {
      label: "Email",
      href: `mailto:${personal.email}`,
      icon: Mail,
      external: false,
    },
    {
      label: "GitHub",
      href: socials.github,
      icon: Github,
      external: true,
    },
    {
      label: "LinkedIn",
      href: socials.linkedin,
      icon: Linkedin,
      external: true,
    },
    {
      label: "LeetCode",
      href: socials.leetcode,
      icon: Code2,
      external: true,
    },
    {
      label: "Instagram",
      href: socials.instagram,
      icon: Instagram,
      external: true,
    },
  ];

  return (
    <footer
      id="contact"
      className="border-t border-white/[0.06] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div className="max-w-[62ch]">
              <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                04 // Transmission &amp; Contact
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                Let&apos;s build something rigorous.
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-secondary">
                Open to research collaborations, aerospace &amp; robotics
                projects, and Summer 2026 engineering or ML internships.
              </p>
            </div>

            {/* One-Click Tactile Copy Email */}
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/cosmos"
                  className="group inline-flex items-center gap-2 rounded-xl border border-accent/35 bg-accent/10 px-4 py-3 font-mono text-xs font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/75 hover:bg-accent/20"
                >
                  <Telescope className="h-3.5 w-3.5 text-accent" />
                  <span>Open /cosmos ✦</span>
                </Link>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-w-[148px] items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-[#020308] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:translate-y-0 cursor-pointer"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copied ? (
                      <motion.span
                        key="copied"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check className="h-4 w-4" />
                        <span>Copied ✓</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Copy className="h-4 w-4" />
                        <span>Copy Email</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
              <span className="font-mono text-xs text-secondary">
                {personal.email}
              </span>
            </div>
          </div>

          {/* Open Social Links Row */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-white/[0.06] pt-8">
            <div className="flex flex-wrap items-center gap-5">
              {socialItems.map(({ label, href, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="group inline-flex items-center gap-2 text-sm font-medium text-secondary transition-colors hover:text-primary"
                >
                  <Icon className="h-4 w-4 text-accent/80 transition-colors group-hover:text-accent" />
                  <span>{label}</span>
                  {external && (
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  )}
                </a>
              ))}
            </div>

            <p className="font-mono text-xs text-secondary">
              © {new Date().getFullYear()} {personal.name} · IIT (BHU)
            </p>
          </div>
        </Reveal>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="glass-panel-strong fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-accent/50 px-4 py-3 font-mono text-xs font-medium text-primary shadow-2xl"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[#020308]">
              <Check className="h-3 w-3" />
            </span>
            <span>Copied {personal.email}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
