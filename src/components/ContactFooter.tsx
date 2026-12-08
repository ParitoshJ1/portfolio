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
  Sparkles,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";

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
      className="border-t border-border bg-[#03050A]/60 py-16 backdrop-blur-sm sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-2xl p-8 sm:p-10">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                04 // TRANSMISSION &amp; CONTACT
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                Let&apos;s build something rigorous.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
                Open to research collaborations, aerospace/robotics projects, and
                Summer 2026 engineering or ML internships.
              </p>
            </div>

            {/* One-Click Copy Email */}
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/cosmos"
                  className="inline-flex items-center gap-2 rounded-xl border border-violet/40 bg-violet-soft px-4 py-3 font-mono text-xs font-medium text-primary transition-all hover:border-violet/80 hover:bg-violet/25"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber" />
                  <span>Visit /cosmos ✦</span>
                </Link>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-[#03050A] shadow-[0_0_24px_rgba(125,211,252,0.28)] transition-all hover:bg-accent-hover cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
              <span className="font-mono text-xs text-secondary">
                {personal.email}
              </span>
            </div>
          </div>

          {/* Social Links Row */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <div className="flex flex-wrap items-center gap-2.5">
              {socialItems.map(({ label, href, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-[#050A16]/80 px-3.5 py-2 text-xs font-medium text-primary transition-colors hover:border-accent/60 hover:text-accent"
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </a>
              ))}
            </div>

            <p className="font-mono text-xs text-secondary">
              © {new Date().getFullYear()} {personal.name} · IIT (BHU)
            </p>
          </div>
        </div>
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
            className="glass-panel-strong fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-accent/60 px-4 py-3 font-mono text-xs font-medium text-primary shadow-2xl"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[#03050A]">
              <Check className="h-3 w-3" />
            </span>
            <span>Copied {personal.email} to clipboard</span>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
