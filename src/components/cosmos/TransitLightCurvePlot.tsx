"use client";

import * as React from "react";
import {
  computeLimbDarkenedFlux,
  type LiveTransitSample,
  type TransitLabParams,
} from "@/data/cosmosCatalog";

interface TransitLightCurvePlotProps {
  params: TransitLabParams;
  samples: LiveTransitSample[];
  latestSample: LiveTransitSample | null;
  showMlFit: boolean;
}

export function TransitLightCurvePlot({
  params,
  samples,
  latestSample,
  showMlFit,
}: TransitLightCurvePlotProps) {
  // Compute analytical astrophysics telemetry
  const depthFrac = params.planetRadiusRatio * params.planetRadiusRatio;
  const depthPpm = Math.round(depthFrac * 1_000_000);
  const depthPct = (depthFrac * 100).toFixed(depthFrac >= 0.001 ? 3 : 4);

  const incRad = (params.inclinationDeg * Math.PI) / 180;
  const impactB = params.scaledSemiMajor * Math.cos(incRad);
  const p = params.planetRadiusRatio;

  const isMiss = impactB >= 1 + p;
  const isGrazing = !isMiss && impactB > 1 - p;

  // Approximate transit duration T_14 in hours
  const durationHours = isMiss
    ? 0
    : (() => {
        const arg =
          Math.sqrt(Math.max(0, Math.pow(1 + p, 2) - impactB * impactB)) /
          (params.scaledSemiMajor * Math.sin(incRad));
        const clamped = Math.min(0.99, arg);
        return (params.periodDays * 24 / Math.PI) * Math.asin(clamped);
      })();

  // Signal-to-Noise Ratio across N ~ 30 in-transit cadence bins
  const effectiveDepthPpm = isMiss ? 0 : isGrazing ? depthPpm * 0.45 : depthPpm;
  const snr =
    params.noisePpm > 0
      ? (effectiveDepthPpm / params.noisePpm) * Math.sqrt(36)
      : 0;

  // SVG plot geometry
  const width = 560;
  const height = 220;
  const padL = 56;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const phaseMin = -0.09;
  const phaseMax = 0.09;

  // Dynamic Y-scale adapts cleanly from 84 ppm Earth Analog up to 2.5% Hot Jupiter!
  const noiseSpan = (params.noisePpm / 1_000_000) * 3.0;
  const dipSpan = Math.max(depthFrac * 1.45, 0.00018);
  const yMin = 1.0 - Math.max(dipSpan, noiseSpan) * 1.15;
  const yMax = 1.0 + Math.max(noiseSpan * 0.9, dipSpan * 0.25);

  const toX = (phase: number) =>
    padL + ((phase - phaseMin) / (phaseMax - phaseMin)) * plotW;
  const toY = (flux: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, flux));
    return padT + ((yMax - clamped) / (yMax - yMin)) * plotH;
  };

  // Theoretical limb-darkened ML model fit polyline across phase window
  const modelPath = React.useMemo(() => {
    const steps = 110;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const ph = phaseMin + (i / steps) * (phaseMax - phaseMin);
      const { flux } = computeLimbDarkenedFlux(ph, params);
      const x = toX(ph).toFixed(1);
      const y = toY(flux).toFixed(1);
      pts.push(`${i === 0 ? "M" : "L"}${x},${y}`);
    }
    return pts.join(" ");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, yMin, yMax]);

  // Binned average points (18 phase bins) for ML signal recovery overlay
  const binnedPoints = React.useMemo(() => {
    if (!showMlFit || samples.length < 4) return [];
    const numBins = 18;
    const bins: { sum: number; count: number; phaseCenter: number }[] = Array.from(
      { length: numBins },
      (_, idx) => ({
        sum: 0,
        count: 0,
        phaseCenter:
          phaseMin + ((idx + 0.5) / numBins) * (phaseMax - phaseMin),
      })
    );

    samples.forEach((s) => {
      const norm = (s.phase - phaseMin) / (phaseMax - phaseMin);
      const idx = Math.floor(norm * numBins);
      if (idx >= 0 && idx < numBins) {
        bins[idx].sum += s.observedFlux;
        bins[idx].count += 1;
      }
    });

    return bins
      .filter((b) => b.count > 0)
      .map((b) => ({
        phase: b.phaseCenter,
        flux: b.sum / b.count,
      }));
  }, [samples, showMlFit]);

  const yBaseline = toY(1.0);
  const yMidDip = toY(1.0 - depthFrac);

  return (
    <div className="flex flex-col gap-3">
      {/* Live Astrophysics Readout Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#04060C]/90 px-3 py-2 font-mono">
          <span className="block text-[9px] uppercase tracking-wider text-[#94A3B8]">
            TRANSIT DEPTH ΔF
          </span>
          <span className="text-xs font-semibold text-[#D4A373]">
            {depthPpm.toLocaleString()} ppm
          </span>
          <span className="ml-1 text-[9px] text-[#94A3B8]">({depthPct}%)</span>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#04060C]/90 px-3 py-2 font-mono">
          <span className="block text-[9px] uppercase tracking-wider text-[#94A3B8]">
            DURATION T₁₄
          </span>
          <span className="text-xs font-semibold text-[#F1F5F9]">
            {isMiss ? "0.00 hr" : `${durationHours.toFixed(2)} hr`}
          </span>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#04060C]/90 px-3 py-2 font-mono">
          <span className="block text-[9px] uppercase tracking-wider text-[#94A3B8]">
            IMPACT PARAM b
          </span>
          <span
            className={`text-xs font-semibold ${
              isMiss
                ? "text-rose-400"
                : isGrazing
                ? "text-amber-300"
                : "text-[#F1F5F9]"
            }`}
          >
            {impactB.toFixed(2)}{" "}
            <span className="text-[9px] font-normal">
              {isMiss ? "MISS" : isGrazing ? "V-GRAZE" : "U-BOX"}
            </span>
          </span>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#04060C]/90 px-3 py-2 font-mono">
          <span className="block text-[9px] uppercase tracking-wider text-[#94A3B8]">
            DETECTION SNR
          </span>
          <span
            className={`text-xs font-semibold ${
              snr >= 7.1
                ? "text-emerald-400"
                : snr >= 3
                ? "text-[#D4A373]"
                : "text-[#94A3B8]"
            }`}
          >
            {snr.toFixed(1)}σ{" "}
            <span className="text-[9px] font-normal">
              {snr >= 7.1 ? "CONFIRMED" : "MARGINAL"}
            </span>
          </span>
        </div>
      </div>

      {/* Real-Time Photometry Light-Curve Plot */}
      <div className="rounded-xl border border-white/[0.08] bg-[#03050A] p-3">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
          <span className="uppercase tracking-wider text-[#94A3B8]">
            NORMALIZED RELATIVE FLUX VS. ORBITAL PHASE
          </span>
          <span className="text-[#D4A373]">
            {latestSample?.inTransit ? "● IN TRANSIT" : "○ OUT OF TRANSIT"}
          </span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="Live exoplanet transit photometry light curve"
        >
          {/* Horizontal Grid Lines */}
          <line
            x1={padL}
            y1={yBaseline}
            x2={width - padR}
            y2={yBaseline}
            stroke="rgba(255,255,255,0.16)"
            strokeDasharray="4 4"
          />
          {!isMiss && (
            <line
              x1={padL}
              y1={yMidDip}
              x2={width - padR}
              y2={yMidDip}
              stroke="rgba(212,163,115,0.22)"
              strokeDasharray="3 4"
            />
          )}

          {/* Phase = 0 Mid-Transit Centerline */}
          <line
            x1={toX(0)}
            y1={padT}
            x2={toX(0)}
            y2={height - padB}
            stroke="rgba(255,255,255,0.08)"
          />

          {/* Plot Axes */}
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={height - padB}
            stroke="rgba(255,255,255,0.18)"
          />
          <line
            x1={padL}
            y1={height - padB}
            x2={width - padR}
            y2={height - padB}
            stroke="rgba(255,255,255,0.18)"
          />

          {/* Y-Axis Labels */}
          <text
            x={padL - 8}
            y={yBaseline + 3}
            textAnchor="end"
            fill="#94A3B8"
            fontSize="9"
            fontFamily="var(--font-jetbrains-mono)"
          >
            1.0000
          </text>
          <text
            x={padL - 8}
            y={height - padB}
            textAnchor="end"
            fill="#94A3B8"
            fontSize="9"
            fontFamily="var(--font-jetbrains-mono)"
          >
            {yMin.toFixed(yMin > 0.999 ? 5 : 4)}
          </text>

          {/* X-Axis Labels */}
          {[-0.08, -0.04, 0, 0.04, 0.08].map((ph) => (
            <text
              key={ph}
              x={toX(ph)}
              y={height - 12}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="9"
              fontFamily="var(--font-jetbrains-mono)"
            >
              {ph === 0 ? "0.00" : ph.toFixed(2)}
            </text>
          ))}

          {/* Raw Noisy Telescope Cadence Samples */}
          {samples.map((s, idx) => (
            <circle
              key={idx}
              cx={toX(s.phase)}
              cy={toY(s.observedFlux)}
              r="2.0"
              fill="rgba(241, 245, 249, 0.45)"
            />
          ))}

          {/* Optional Binned + ML Signal Fit Curve Overlay */}
          {showMlFit && (
            <>
              <path
                d={modelPath}
                fill="none"
                stroke="#D4A373"
                strokeWidth="2.1"
              />
              {binnedPoints.map((bp, idx) => (
                <circle
                  key={idx}
                  cx={toX(bp.phase)}
                  cy={toY(bp.flux)}
                  r="3.2"
                  fill="#020308"
                  stroke="#D4A373"
                  strokeWidth="1.4"
                />
              ))}
            </>
          )}

          {/* Live Moving Photometry Cursor */}
          {latestSample && (
            <g>
              <line
                x1={toX(latestSample.phase)}
                y1={padT}
                x2={toX(latestSample.phase)}
                y2={height - padB}
                stroke="rgba(212,163,115,0.35)"
                strokeWidth="1"
              />
              <circle
                cx={toX(latestSample.phase)}
                cy={toY(latestSample.observedFlux)}
                r="4.2"
                fill="#D4A373"
                stroke="#F1F5F9"
                strokeWidth="1.2"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
