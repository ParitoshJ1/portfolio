"use client";

import * as React from "react";
import { Radio, AlertTriangle, ExternalLink, Sparkles } from "lucide-react";
import type { NasaApiResponse } from "@/app/api/nasa/route";

export function NasaLivePanel() {
  const [data, setData] = React.useState<NasaApiResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch("/api/nasa")
      .then((res) => res.json())
      .then((json: NasaApiResponse) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="nasa-live"
      className="border-b border-white/[0.08] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D4A373]">
              01 // LIVE NASA TELEMETRY
            </span>
            <h2
              className="mt-2 text-3xl font-semibold tracking-tight text-[#F1F5F9] sm:text-4xl"
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
            >
              Near-Earth Watch &amp; Daily Observatory
            </h2>
          </div>

          {data && (
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#080A10] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  data.apod.source === "live" || data.neos.source === "live"
                    ? "bg-emerald-400"
                    : "bg-[#D4A373]"
                }`}
              />
              <span>
                APOD: {data.apod.source.toUpperCase()} · NEOWS:{" "}
                {data.neos.source.toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Near-Earth Asteroids ("Passing Earth Today") Compact Ticker */}
        <div className="glass-panel mb-8 rounded-2xl p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-[#D4A373]">
              <Radio className="h-3.5 w-3.5" />
              <span>Passing Earth Today — NASA NeoWs Feed</span>
            </div>
            <span className="font-mono text-[11px] text-[#94A3B8]">
              {loading
                ? "Acquiring orbital ephemeris..."
                : `${data?.neos.count ?? 0} tracked close approaches (${data?.neos.date ?? "Today"})`}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-xl border border-white/5 bg-white/[0.03]"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {data?.neos.asteroids.map((neo) => (
                <div
                  key={neo.id}
                  className="rounded-xl border border-white/[0.08] bg-[#04060C]/90 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-[#F1F5F9]">
                      {neo.name}
                    </span>
                    {neo.hazardous ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-medium text-amber-300">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        PHA
                      </span>
                    ) : (
                      <span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-[#94A3B8]">
                        NOMINAL
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[10px]">
                    <div>
                      <span className="block text-[#94A3B8]">DIAMETER</span>
                      <span className="text-[#F1F5F9]">
                        {neo.diameterMinM}–{neo.diameterMaxM} m
                      </span>
                    </div>
                    <div>
                      <span className="block text-[#94A3B8]">VELOCITY</span>
                      <span className="text-[#F1F5F9]">{neo.velocityKms} km/s</span>
                    </div>
                    <div>
                      <span className="block text-[#94A3B8]">MISS DIST</span>
                      <span className="text-[#D4A373]">
                        {neo.missLunarDistances} LD
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* NASA Astronomy Picture of the Day (APOD) */}
        <div className="glass-panel overflow-hidden rounded-2xl">
          {loading || !data ? (
            <div className="h-80 animate-pulse bg-white/[0.02]" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* APOD Image */}
              <div className="relative min-h-[280px] overflow-hidden border-b border-white/[0.08] bg-[#04060C] lg:col-span-6 lg:border-b-0 lg:border-r">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    imgFailed
                      ? "https://images-assets.nasa.gov/image/webb_first_deep_field/webb_first_deep_field~medium.jpg"
                      : data.apod.imageUrl
                  }
                  alt={data.apod.title}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#020308]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F1F5F9] backdrop-blur-md">
                  <Sparkles className="h-3 w-3 text-[#D4A373]" />
                  <span>NASA APOD · {data.apod.date}</span>
                </div>
              </div>

              {/* APOD Astronomer Explanation */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#D4A373]">
                    ASTRONOMY PICTURE OF THE DAY
                  </span>
                  <h3
                    className="mt-2 text-2xl font-medium italic leading-snug text-[#F1F5F9] sm:text-3xl"
                    style={{ fontFamily: "var(--font-cormorant), serif" }}
                  >
                    {data.apod.title}
                  </h3>
                  <p className="mt-4 line-clamp-6 text-sm leading-relaxed text-[#94A3B8]">
                    {data.apod.explanation}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                  <span className="font-mono text-[11px] text-[#94A3B8]">
                    Credit: {data.apod.copyright?.trim() || "NASA / Public Domain"}
                  </span>
                  {data.apod.hdUrl && (
                    <a
                      href={data.apod.hdUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#04060C] px-3 py-1.5 font-mono text-xs text-[#F1F5F9] transition-colors hover:border-[#D4A373] hover:text-[#D4A373]"
                    >
                      <span>Open HD Preview</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
