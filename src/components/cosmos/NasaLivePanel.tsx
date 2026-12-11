"use client";

import * as React from "react";
import { Radio, AlertTriangle, ExternalLink } from "lucide-react";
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
      className="border-b border-white/10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Open Editorial Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#D4A373]">
              I · Live Deep-Space Dispatches
            </span>
            <h2
              className="mt-3 text-4xl font-light italic tracking-wide text-[#F1F5F9] sm:text-5xl"
              style={{ fontFamily: "var(--font-cosmos-serif)" }}
            >
              Near-Earth Watch &amp; Daily Exposure
            </h2>
          </div>

          {data && (
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#94A3B8]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  data.apod.source === "live" || data.neos.source === "live"
                    ? "bg-emerald-400"
                    : "bg-[#D4A373]"
                }`}
              />
              <span>
                APOD {data.apod.source.toUpperCase()} · NEOWS{" "}
                {data.neos.source.toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Open Horizontal Near-Earth Asteroid Telemetry Ledger (No Boxy Cards) */}
        <div className="py-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#D4A373]">
              <Radio className="h-3.5 w-3.5" />
              <span>Passing Earth Today · NASA NeoWs</span>
            </div>
            <span className="font-mono text-xs text-[#94A3B8]">
              {loading
                ? "Acquiring JPL ephemeris..."
                : `${data?.neos.count ?? 0} tracked close approaches (${data?.neos.date ?? "Today"})`}
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse border-b border-white/[0.06] bg-white/[0.02]"
                />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {data?.neos.asteroids.map((neo) => (
                <div
                  key={neo.id}
                  className="grid grid-cols-2 items-center gap-4 py-4 font-mono text-xs sm:grid-cols-12"
                >
                  <div className="col-span-2 flex items-center gap-2.5 sm:col-span-4">
                    <span className="font-medium text-[#F1F5F9]">
                      {neo.name}
                    </span>
                    {neo.hazardous && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                        <AlertTriangle className="h-3 w-3" />
                        PHA
                      </span>
                    )}
                  </div>
                  <div className="sm:col-span-3">
                    <span className="mr-2 text-[10px] text-[#94A3B8]">DIA</span>
                    <span className="text-[#F1F5F9]">
                      {neo.diameterMinM}–{neo.diameterMaxM} m
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="mr-2 text-[10px] text-[#94A3B8]">VEL</span>
                    <span className="text-[#F1F5F9]">{neo.velocityKms} km/s</span>
                  </div>
                  <div className="col-span-2 text-left sm:col-span-3 sm:text-right">
                    <span className="mr-2 text-[10px] text-[#94A3B8]">MISS</span>
                    <span className="text-[#D4A373]">
                      {neo.missLunarDistances} Lunar Dist.
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open Two-Column Editorial NASA APOD Feature */}
        {!loading && data && (
          <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="relative overflow-hidden lg:col-span-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  imgFailed
                    ? "https://images-assets.nasa.gov/image/webb_first_deep_field/webb_first_deep_field~medium.jpg"
                    : data.apod.imageUrl
                }
                alt={data.apod.title}
                onError={() => setImgFailed(true)}
                className="aspect-[16/11] w-full rounded-sm object-cover"
              />
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                <span>NASA APOD · {data.apod.date}</span>
                <span>{data.apod.copyright?.trim() || "Public Domain"}</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#D4A373]">
                Astronomy Picture of the Day
              </span>
              <h3
                className="mt-3 text-3xl font-light italic leading-snug text-[#F1F5F9] sm:text-4xl"
                style={{ fontFamily: "var(--font-cosmos-serif)" }}
              >
                {data.apod.title}
              </h3>
              <p className="mt-5 max-w-[58ch] text-[15.5px] leading-[1.78] text-[#94A3B8]">
                {data.apod.explanation}
              </p>

              {data.apod.hdUrl && (
                <a
                  href={data.apod.hdUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-7 inline-flex items-center gap-2 border-b border-[#D4A373]/50 pb-1 font-mono text-xs text-[#D4A373] transition-colors hover:border-[#F1F5F9] hover:text-[#F1F5F9]"
                >
                  <span>Inspect Full-Resolution Plate</span>
                  <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
