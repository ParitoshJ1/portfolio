"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface WormholeTransitOverlayProps {
  active: boolean;
  destinationLabel: string;
}

export function WormholeTransitOverlay({
  active,
  destinationLabel,
}: WormholeTransitOverlayProps) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#020308]"
          aria-live="assertive"
        >
          {/* Relativistic Einstein-Rosen Tunnel Rings */}
          <motion.div
            initial={{ scale: 0.35, opacity: 0.3, rotate: 0 }}
            animate={{ scale: 2.6, opacity: [0.3, 0.95, 0.2], rotate: 45 }}
            transition={{ duration: 1.35, ease: "easeInOut" }}
            className="absolute h-[75vmin] w-[75vmin] rounded-full border border-[#D4A373]/40 shadow-[0_0_120px_rgba(212,163,115,0.28),inset_0_0_90px_rgba(147,197,253,0.22)]"
            style={{
              background:
                "repeating-radial-gradient(circle at center, rgba(2,3,8,0.9) 0px, rgba(212,163,115,0.12) 18px, rgba(147,197,253,0.16) 36px, rgba(2,3,8,0.95) 58px)",
            }}
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.08, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 text-center"
          >
            <span className="block font-mono text-[10px] uppercase tracking-[0.35em] text-[#D4A373]">
              TRAVERSING EINSTEIN–ROSEN METRIC
            </span>
            <p
              className="mt-2 text-3xl font-light italic tracking-wide text-[#F1F5F9] sm:text-5xl"
              style={{ fontFamily: "var(--font-cormorant), serif" }}
            >
              {destinationLabel}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
