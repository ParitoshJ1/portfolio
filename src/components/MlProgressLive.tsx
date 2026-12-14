"use client";

import * as React from "react";
import { ArrowUpRight, BookOpen, Terminal } from "lucide-react";
import type { MlProgressResponse } from "@/app/api/ml-progress/route";

let cachedPromise: Promise<MlProgressResponse | null> | null = null;

function fetchMlProgressOnce(): Promise<MlProgressResponse | null> {
  if (!cachedPromise) {
    cachedPromise = fetch("/api/ml-progress")
      .then((res) => (res.ok ? (res.json() as Promise<MlProgressResponse>) : null))
      .catch(() => null);
  }
  return cachedPromise;
}

export function useMlProgress() {
  const [data, setData] = React.useState<MlProgressResponse | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetchMlProgressOnce().then((res) => {
      if (!active) return;
      setData(res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { data, loading };
}

function formatIsoDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Compact terminal-editorial live log preview for inside the Astro-ML project card */
export function MlProgressCardPreview() {
  const { data, loading } = useMlProgress();

  if (loading) {
    return (
      <div className="mt-5 border-l-2 border-white/10 pl-3.5 py-1">
        <div className="h-3 w-28 animate-pulse rounded bg-white/10" />
        <div className="mt-2 h-3.5 w-full animate-pulse rounded bg-white/[0.06]" />
      </div>
    );
  }

  if (!data || data.source === "unavailable") {
    return (
      <a
        href="https://github.com/ParitoshJ1/ml-astro-workspace"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex items-center justify-between gap-3 border-l-2 border-accent/50 pl-3.5 py-1 text-xs text-secondary transition-colors hover:text-primary"
      >
        <span className="font-mono">Live log syncing — view on GitHub</span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-accent" />
      </a>
    );
  }

  return (
    <div className="mt-5 border-l-2 border-emerald-400/60 bg-white/[0.015] pl-3.5 pr-3 py-2.5 rounded-r-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
        <span className="inline-flex items-center gap-1.5 text-emerald-400">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          <span>LIVE LOG · {data.milestone || "PROGRESS_LOG.md"}</span>
        </span>
        {data.date && (
          <span className="text-secondary/80">{formatIsoDate(data.date)}</span>
        )}
      </div>

      <p className="mt-1.5 text-xs font-medium leading-snug text-primary line-clamp-1">
        {data.topic}
      </p>

      {data.takeaway && (
        <p className="mt-1 text-xs leading-relaxed text-secondary line-clamp-2">
          {data.takeaway}
        </p>
      )}
    </div>
  );
}

/** Full-width breathable Lab Note strip for ML & Code section and Technical Brief dossier */
export function MlProgressEditorialStrip({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { data, loading } = useMlProgress();
  const repoUrl = data?.repoUrl || "https://github.com/ParitoshJ1/ml-astro-workspace";
  const logUrl = data?.logUrl || `${repoUrl}/blob/main/PROGRESS_LOG.md`;

  return (
    <div className={compact ? "space-y-4" : "mt-14 border-t border-white/[0.06] pt-10"}>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
        <div className="max-w-[65ch]">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest">
            <span className="inline-flex items-center gap-2 text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span>LIVE LOG</span>
            </span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1.5 text-accent">
              <Terminal className="h-3.5 w-3.5" />
              <span>Latest Lab Note · ml-astro-workspace</span>
            </span>
          </div>

          {loading ? (
            <div className="mt-4 space-y-2.5">
              <div className="h-5 w-72 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-full max-w-xl animate-pulse rounded bg-white/[0.06]" />
            </div>
          ) : !data || data.source === "unavailable" ? (
            <p className="mt-3 text-base leading-[1.7] text-secondary">
              Live log syncing — view the latest notebooks and study notes directly
              on GitHub.
            </p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {data.milestone && (
                  <span className="font-mono text-xs font-semibold text-accent">
                    {data.milestone}
                  </span>
                )}
                {data.date && (
                  <span className="font-mono text-xs text-secondary/80">
                    {formatIsoDate(data.date)}
                  </span>
                )}
                {data.totalEntries > 0 && (
                  <span className="font-mono text-[11px] text-secondary/70">
                    ({data.totalEntries} logged entries)
                  </span>
                )}
              </div>

              <h4 className="mt-2 font-display text-xl font-semibold tracking-tight text-primary">
                {data.topic}
              </h4>

              {data.takeaway && (
                <p className="mt-2 text-[15.5px] leading-[1.75] text-secondary">
                  {data.takeaway}
                </p>
              )}

              {data.notebooks.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-secondary/80">
                    <BookOpen className="h-3 w-3 text-accent" />
                    Notebooks:
                  </span>
                  {data.notebooks.slice(0, 4).map((nb) => (
                    <a
                      key={nb.url}
                      href={nb.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.02] px-2.5 py-0.5 font-mono text-[11px] text-primary transition-colors hover:border-accent/50 hover:text-accent"
                    >
                      <span>{nb.label}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <a
            href={logUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 font-mono text-xs font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent"
          >
            <span>PROGRESS_LOG.md</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 font-mono text-xs text-secondary transition-colors hover:text-primary"
          >
            <span>Open Repo</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
