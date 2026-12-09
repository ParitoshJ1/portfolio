"use client";

import * as React from "react";
import { portfolioData } from "@/data/portfolio";

export function ProfileFrame() {
  const { profileImage, name, degree } = portfolioData.personal;
  const [imgError, setImgError] = React.useState(false);

  const showRealImage = Boolean(profileImage && profileImage.trim() !== "" && !imgError);

  return (
    <div className="glass-panel-strong relative overflow-hidden rounded-xl p-2.5 shadow-2xl shadow-black/70">
      <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center overflow-hidden rounded-lg border border-border bg-[#04060C]">
        {showRealImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profileImage}
            alt={name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center editorial-grid">
            <span className="absolute left-1.5 top-1.5 h-2 w-2 border-l border-t border-accent/70" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 border-r border-t border-accent/70" />
            <span className="absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-white/30" />
            <span className="absolute bottom-1.5 right-1.5 h-2 w-2 border-b border-r border-white/30" />

            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-accent/45 bg-accent-soft">
              <span className="font-display text-xl font-bold tracking-tight text-primary">
                PJ
              </span>
            </div>
            <span className="mt-1.5 font-mono text-[9px] uppercase tracking-widest text-secondary">
              IIT · BHU
            </span>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between px-0.5">
        <span className="max-w-[96px] truncate font-mono text-[10px] uppercase tracking-wider text-secondary sm:max-w-[112px]">
          {degree.replace("B.Tech · ", "")}
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      </div>
    </div>
  );
}
