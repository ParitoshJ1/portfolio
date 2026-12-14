"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  Compass,
  Activity,
  ChevronDown,
  Gauge,
  Sparkles,
  X,
  Unlock,
  Clock,
  Sliders,
  Disc,
  Satellite,
  Navigation,
  Radio,
  Keyboard,
  MapPin,
  Flame,
  ArrowUpRight,
} from "lucide-react";
import {
  COSMIC_TIERS,
  SOLAR_SYSTEM_PLANETS,
  TIME_WARP_PRESETS,
  REAL_NEARBY_STARS,
  TRANSIT_PRESETS,
  FLIGHT_SPEED_PRESETS,
  type CosmicScaleTier,
  type SolarPlanetSpec,
  type RealStarEntry,
  type TransitLabParams,
  type LiveTransitSample,
} from "@/data/cosmosCatalog";
import {
  getLiveSubSolarTelemetry,
  type EarthSite,
  type SubSolarTelemetry,
} from "@/data/earthSites";
import {
  INTERSTELLAR_PHENOMENA,
  NAMED_MINOR_BODIES,
  type InterstellarPhenomenonMeta,
} from "@/data/cosmosPhenomena";
import {
  QUALITY_PROFILES,
  detectInitialQuality,
  persistQuality,
  type GraphicsQuality,
} from "./qualityConfig";
import type { ScaleTelemetry } from "./CosmicZoomCanvas";
import type { SingularityTelemetry } from "./SingularityCanvas";
import type {
  SatelliteSubToggles,
  SelectedSatelliteInfo,
} from "./LiveSatellitesLayer";
import type { AnomalyProximityInfo, WormholeNode } from "./WormholeAnomaly";
import { WormholeTransitOverlay } from "./WormholeTransitOverlay";
import { TransitLightCurvePlot } from "./TransitLightCurvePlot";
import { SpaceAudioEngine, type AudioSourceMode } from "./SpaceAudioEngine";
import { NasaLivePanel } from "./NasaLivePanel";
import { DeepSpaceGallery } from "./DeepSpaceGallery";
import { FrontierResearchLibrary } from "./FrontierResearchLibrary";

const CosmicZoomCanvas = dynamic(() => import("./CosmicZoomCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#020308] font-mono text-xs text-[#94A3B8]">
      <div className="mb-4 h-11 w-11 animate-spin rounded-full border border-dashed border-[#D4A373]/60" />
      <span className="uppercase tracking-[0.22em] text-[#D4A373]">
        INITIALIZING MULTI-SCALE UNIVERSE...
      </span>
    </div>
  ),
});

const SingularityCanvas = dynamic(() => import("./SingularityCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#020308] font-mono text-xs text-[#94A3B8]">
      <div className="mb-4 h-11 w-11 animate-spin rounded-full border border-dashed border-[#D4A373]/60" />
      <span className="uppercase tracking-[0.22em] text-[#D4A373]">
        COMPILING GEODESIC RAYMARCHER...
      </span>
    </div>
  ),
});

const ExoplanetTransitCanvas = dynamic(
  () => import("./ExoplanetTransitCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#020308] font-mono text-xs text-[#94A3B8]">
        <div className="mb-4 h-10 w-10 animate-spin rounded-full border border-dashed border-[#D4A373]/60" />
        <span className="uppercase tracking-[0.2em] text-[#D4A373]">
          CALIBRATING PHOTOMETER...
        </span>
      </div>
    ),
  }
);

type ViewportMode = "cosmic-zoom" | "singularity" | "transit-lab";

function formatClockDuration(totalSeconds: number): string {
  if (totalSeconds < 3600) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    const tenths = Math.floor((totalSeconds % 1) * 10);
    return `${String(mins).padStart(2, "0")}m ${String(secs).padStart(
      2,
      "0"
    )}.${tenths}s`;
  }
  if (totalSeconds < 86400) {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${String(hrs).padStart(2, "0")}h ${String(mins).padStart(
      2,
      "0"
    )}m ${String(secs).padStart(2, "0")}s`;
  }
  const days = totalSeconds / 86400;
  if (days < 365.25) return `${days.toFixed(1)} Days`;
  const years = days / 365.25;
  if (years < 1000) return `${years.toFixed(2)} Years`;
  return `${(years / 1000).toFixed(2)}k Years`;
}

function formatDilationRate(earthSecPerShipSec: number): string {
  if (earthSecPerShipSec < 60) {
    return `${earthSecPerShipSec.toFixed(2)} sec / ship s`;
  }
  if (earthSecPerShipSec < 3600) {
    return `${(earthSecPerShipSec / 60).toFixed(1)} min / ship s`;
  }
  if (earthSecPerShipSec < 86400) {
    return `${(earthSecPerShipSec / 3600).toFixed(1)} hrs / ship s`;
  }
  const days = earthSecPerShipSec / 86400;
  if (days < 365.25) return `${days.toFixed(1)} days / ship s`;
  const years = days / 365.25;
  if (years < 10) return `${years.toFixed(2)} yrs / ship s`;
  return `${(years / 10).toFixed(1)} decades / ship s`;
}

export function CosmosObservatory() {
  // Primary mode & quality settings
  const [viewportMode, setViewportMode] =
    React.useState<ViewportMode>("cosmic-zoom");
  const [qualityId, setQualityId] = React.useState<GraphicsQuality>("balanced");
  const [cinematicMode, setCinematicMode] = React.useState(false);

  // Interstellar-inspired Spatial Audio state
  const [audioEnabled, setAudioEnabled] = React.useState(false);
  const [audioVolume, setAudioVolume] = React.useState(0.55);
  const [audioMode, setAudioMode] = React.useState<AudioSourceMode>("synth");
  const [hasCustomTrack, setHasCustomTrack] = React.useState(false);
  const [showAudioPrompt, setShowAudioPrompt] = React.useState(true);
  const audioRef = React.useRef<SpaceAudioEngine | null>(null);

  // WASD Free-Flight state
  const [speedLevel, setSpeedLevel] = React.useState<number>(1);
  const [showFlightHints, setShowFlightHints] = React.useState<boolean>(true);

  // Multi-scale zoom state
  const [tier, setTier] = React.useState<CosmicScaleTier>("orbital");
  const [activeGalaxy, setActiveGalaxy] = React.useState<
    "milky-way" | "andromeda"
  >("milky-way");
  const [telemetry, setTelemetry] = React.useState<ScaleTelemetry>({
    distanceFormatted: "27,200 km",
    unitLabel: "GEOCENTRIC RANGE",
    tierLabel: "ORBITAL · LEO / MEO / GEO",
  });
  const [timeWarpId, setTimeWarpId] = React.useState<string>("month");
  const [selectedPlanet, setSelectedPlanet] =
    React.useState<SolarPlanetSpec | null>(null);
  const [showConstellations, setShowConstellations] = React.useState(true);
  const [selectedStar, setSelectedStar] = React.useState<RealStarEntry | null>(
    REAL_NEARBY_STARS[0]
  );

  // Tier 1: Live UTC Sub-Solar + Earth Sites + SGP4 Satellites
  const [subSolar, setSubSolar] = React.useState<SubSolarTelemetry>(() =>
    getLiveSubSolarTelemetry()
  );
  const [showEarthSites, setShowEarthSites] = React.useState<boolean>(true);
  const [selectedEarthSite, setSelectedEarthSite] =
    React.useState<EarthSite | null>(null);
  const [liveSatellitesEnabled, setLiveSatellitesEnabled] =
    React.useState<boolean>(false);
  const [satelliteToggles, setSatelliteToggles] =
    React.useState<SatelliteSubToggles>({
      stations: true,
      gps: true,
      starlink: true,
      geo: true,
    });
  const [selectedSatellite, setSelectedSatellite] =
    React.useState<SelectedSatelliteInfo | null>(null);
  const [satSourceInfo, setSatSourceInfo] = React.useState<{
    source: "live" | "fallback";
    total: number;
  } | null>(null);

  // Tier 3: Interstellar Phenomena (Supernova, Pulsar, Classical Nova)
  const [selectedPhenomenon, setSelectedPhenomenon] =
    React.useState<InterstellarPhenomenonMeta | null>(null);
  const [novaTriggerCount, setNovaTriggerCount] = React.useState<number>(0);
  const [pulsarBeat, setPulsarBeat] = React.useState<number>(0);
  const [novaFlux, setNovaFlux] = React.useState<number>(0);

  // Tier 4: Wormhole anomaly scanner & transit overlay state
  const [anomalyInfo, setAnomalyInfo] =
    React.useState<AnomalyProximityInfo | null>(null);
  const [flyToTrigger, setFlyToTrigger] = React.useState<{
    id: number;
    pos: [number, number, number];
  } | null>(null);
  const [wormholeTransit, setWormholeTransit] = React.useState<{
    active: boolean;
    label: string;
  }>({ active: false, label: "" });

  // Raymarched Singularity & Live Time Dilation Clocks state
  const [bhSpin, setBhSpin] = React.useState<number>(0.78);
  const [bhPresetTrigger, setBhPresetTrigger] = React.useState<{
    id: number;
    distance: number;
  } | null>(null);
  const [singularityTelemetry, setSingularityTelemetry] =
    React.useState<SingularityTelemetry>({
      rOverRs: 9.2,
      dilationFactor: 0.944,
      earthSecondsPerShipSecond: 1.059,
      redshiftZ: 0.059,
    });
  const [shipSeconds, setShipSeconds] = React.useState<number>(0);
  const [earthSeconds, setEarthSeconds] = React.useState<number>(0);
  const earthRateRef = React.useRef<number>(1.059);

  // Exoplanet Transit Lab state
  const [activePresetId, setActivePresetId] =
    React.useState<string>("hot-jupiter");
  const [transitParams, setTransitParams] = React.useState<TransitLabParams>(
    TRANSIT_PRESETS[0].params
  );
  const [showMlFit, setShowMlFit] = React.useState(true);
  const [transitSamples, setTransitSamples] = React.useState<
    LiveTransitSample[]
  >([]);
  const [latestSample, setLatestSample] =
    React.useState<LiveTransitSample | null>(null);

  React.useEffect(() => {
    setQualityId(detectInitialQuality());
    SpaceAudioEngine.hasCustomTrack().then(setHasCustomTrack);
    const utcTimer = window.setInterval(() => {
      setSubSolar(getLiveSubSolarTelemetry());
    }, 15000);
    return () => {
      window.clearInterval(utcTimer);
      audioRef.current?.stop();
    };
  }, []);

  // Modulate Spatial Audio dynamically with Black Hole proximity
  React.useEffect(() => {
    earthRateRef.current = singularityTelemetry.earthSecondsPerShipSecond;
    if (viewportMode === "singularity") {
      const gravityFactor = Math.max(
        0,
        Math.min(1, 1 - singularityTelemetry.dilationFactor)
      );
      audioRef.current?.setSpaceState(gravityFactor);
    } else {
      audioRef.current?.setSpaceState(0);
    }
  }, [viewportMode, singularityTelemetry]);

  // Smooth ticking proper-time vs Earth-time clocks while in Singularity mode
  React.useEffect(() => {
    if (viewportMode !== "singularity") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setShipSeconds((s) => s + dt);
      setEarthSeconds((e) => e + dt * earthRateRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [viewportMode]);

  const handleQualityChange = (next: GraphicsQuality) => {
    setQualityId(next);
    persistQuality(next);
  };

  const toggleAudio = () => {
    setShowAudioPrompt(false);
    if (!audioRef.current) {
      audioRef.current = new SpaceAudioEngine();
    }
    if (audioEnabled) {
      audioRef.current.stop();
      setAudioEnabled(false);
    } else {
      audioRef.current.setVolume(audioVolume);
      setAudioEnabled(audioRef.current.start(audioMode));
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setAudioVolume(nextVol);
    audioRef.current?.setVolume(nextVol);
  };

  const handleAudioModeSwitch = (nextMode: AudioSourceMode) => {
    setAudioMode(nextMode);
    audioRef.current?.switchMode(nextMode);
  };

  const handleEnterWormhole = React.useCallback((wh: WormholeNode) => {
    const goingToAndromeda = wh.destinationGalaxy === "andromeda";
    audioRef.current?.triggerWormholeSweep();
    setWormholeTransit({
      active: true,
      label: goingToAndromeda
        ? "Andromeda Galaxy · M31 (2.537 Mly)"
        : "Milky Way Galaxy · Home Sector",
    });
    window.setTimeout(() => {
      setActiveGalaxy(goingToAndromeda ? "andromeda" : "milky-way");
      setAnomalyInfo(null);
    }, 650);
    window.setTimeout(() => {
      setWormholeTransit({ active: false, label: "" });
    }, 1500);
  }, []);

  const handleSelectEarthSite = React.useCallback(
    (site: EarthSite | null, worldPos?: [number, number, number]) => {
      setSelectedEarthSite(site);
      if (site) setSelectedSatellite(null);
      if (site && worldPos) {
        setFlyToTrigger({ id: Date.now(), pos: worldPos });
      }
    },
    []
  );

  const handleJumpPhenomenon = (meta: InterstellarPhenomenonMeta) => {
    setSelectedPhenomenon(meta);
    setFlyToTrigger({ id: Date.now(), pos: meta.position });
  };

  const updateTransitParams = (
    updater: (prev: TransitLabParams) => TransitLabParams,
    presetId = "custom"
  ) => {
    setActivePresetId(presetId);
    setTransitParams(updater);
    setTransitSamples([]);
  };

  const handleTransitSample = React.useCallback((sample: LiveTransitSample) => {
    setLatestSample(sample);
    setTransitSamples((prev) => {
      if (prev.length > 10 && sample.phase < prev[prev.length - 1].phase - 0.1) {
        return [sample];
      }
      const next = [...prev, sample];
      return next.length > 260 ? next.slice(next.length - 260) : next;
    });
  }, []);

  const quality = QUALITY_PROFILES[qualityId];
  const activeTimeWarp =
    TIME_WARP_PRESETS.find((t) => t.id === timeWarpId) ?? TIME_WARP_PRESETS[3];
  const activeSpeedLabel =
    FLIGHT_SPEED_PRESETS[Math.round(speedLevel)]?.label ?? "1c";

  const handleTierSwitch = (nextTier: CosmicScaleTier) => {
    setTier(nextTier);
    if (nextTier !== "solar-system") setSelectedPlanet(null);
    if (nextTier !== "orbital") {
      setSelectedSatellite(null);
      setSelectedEarthSite(null);
    }
    if (nextTier !== "local-stars") setSelectedPhenomenon(null);
    if (nextTier !== "milky-way") {
      setActiveGalaxy("milky-way");
      setAnomalyInfo(null);
    }
  };

  const blueshiftIntensity =
    viewportMode === "singularity"
      ? Math.max(0, Math.min(1, (2.5 - singularityTelemetry.rOverRs) / 1.45))
      : 0;

  return (
    <div className="min-h-screen bg-[#020308] text-[#F1F5F9]">
      {/* Wormhole Transit Relativistic Tunnel Overlay */}
      <WormholeTransitOverlay
        active={wormholeTransit.active}
        destinationLabel={wormholeTransit.label}
      />

      {/* ================================================================= */}
      {/* FULL-VIEWPORT 3D OBSERVATORY / SINGULARITY / TRANSIT LAB          */}
      {/* ================================================================= */}
      <section className="relative min-h-[96vh] w-full overflow-hidden border-b border-white/10 bg-[#020308]">
        {/* Persistent Top Control Bar */}
        <AnimatePresence>
          {!(cinematicMode && viewportMode !== "transit-lab") && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 p-4 sm:p-5"
            >
              {/* Top-Left: Portfolio Link + 3-Way Observatory Mode Switcher */}
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#04060C]/75 px-3.5 py-1.5 font-mono text-xs text-[#F1F5F9] backdrop-blur-md transition-colors hover:border-[#D4A373]/70 hover:text-[#D4A373]"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#D4A373]" />
                  <span>Portfolio</span>
                </Link>

                <div
                  className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/10 bg-[#04060C]/75 p-1 backdrop-blur-md"
                  role="tablist"
                  aria-label="Cosmos observatory mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewportMode === "cosmic-zoom"}
                    onClick={() => setViewportMode("cosmic-zoom")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      viewportMode === "cosmic-zoom"
                        ? "bg-[#F1F5F9] font-semibold text-[#020308]"
                        : "text-[#94A3B8] hover:text-[#F1F5F9]"
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>Cosmic Zoom</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewportMode === "singularity"}
                    onClick={() => setViewportMode("singularity")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      viewportMode === "singularity"
                        ? "bg-[#D4A373] font-semibold text-[#020308]"
                        : "text-[#94A3B8] hover:text-[#F1F5F9]"
                    }`}
                  >
                    <Disc className="h-3.5 w-3.5" />
                    <span>Singularity</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewportMode === "transit-lab"}
                    onClick={() => {
                      setCinematicMode(false);
                      setViewportMode("transit-lab");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      viewportMode === "transit-lab"
                        ? "bg-[#F1F5F9] font-semibold text-[#020308]"
                        : "text-[#94A3B8] hover:text-[#F1F5F9]"
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>Transit Lab</span>
                  </button>
                </div>
              </div>

              {/* Top-Right: Graphics Quality Toggle + Spatial Sound + Volume + Cinematic */}
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#04060C]/75 p-1 backdrop-blur-md"
                  title={quality.description}
                  role="group"
                  aria-label="Graphics quality preset"
                >
                  <Gauge className="ml-2 h-3.5 w-3.5 text-[#D4A373]" />
                  {(["lite", "balanced", "ultra"] as GraphicsQuality[]).map(
                    (qid) => {
                      const active = qualityId === qid;
                      return (
                        <button
                          key={qid}
                          type="button"
                          onClick={() => handleQualityChange(qid)}
                          title={QUALITY_PROFILES[qid].description}
                          className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-colors cursor-pointer ${
                            active
                              ? "bg-[#D4A373] font-semibold text-[#020308]"
                              : "text-[#94A3B8] hover:text-[#F1F5F9]"
                          }`}
                        >
                          {QUALITY_PROFILES[qid].shortLabel}
                        </button>
                      );
                    }
                  )}
                </div>

                {/* Spatial Sound Toggle + Compact Volume Slider */}
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#04060C]/75 px-3 py-1.5 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={toggleAudio}
                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                      audioEnabled
                        ? "text-[#D4A373]"
                        : "text-[#94A3B8] hover:text-[#F1F5F9]"
                    }`}
                  >
                    {audioEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{audioEnabled ? "Sound" : "Muted"}</span>
                  </button>

                  {audioEnabled && (
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={audioVolume}
                      onChange={(e) =>
                        handleVolumeChange(Number(e.target.value))
                      }
                      aria-label="Spatial audio volume"
                      className="h-1 w-16 cursor-pointer accent-[#D4A373]"
                    />
                  )}

                  {audioEnabled && hasCustomTrack && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAudioModeSwitch(
                          audioMode === "synth" ? "custom" : "synth"
                        )
                      }
                      className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[9px] text-[#CBD5E1] hover:border-[#D4A373] cursor-pointer"
                    >
                      {audioMode === "synth" ? "Synth" : "Track"}
                    </button>
                  )}
                </div>

                {viewportMode !== "transit-lab" && (
                  <button
                    type="button"
                    onClick={() => setCinematicMode(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#04060C]/75 px-3 py-1.5 font-mono text-[11px] text-[#F1F5F9] backdrop-blur-md transition-colors hover:border-[#D4A373]/60 cursor-pointer"
                  >
                    <EyeOff className="h-3.5 w-3.5 text-[#D4A373]" />
                    <span className="hidden sm:inline">Cinematic</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle One-Time Spatial Audio Prompt Pill */}
        <AnimatePresence>
          {showAudioPrompt && !audioEnabled && !cinematicMode && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute right-4 top-20 z-30 flex items-center gap-2 rounded-full border border-[#D4A373]/40 bg-[#04060C]/85 px-3.5 py-1.5 font-mono text-[10.5px] text-[#F1F5F9] shadow-lg backdrop-blur-md sm:right-5"
            >
              <button
                type="button"
                onClick={toggleAudio}
                className="inline-flex items-center gap-1.5 text-[#D4A373] hover:text-[#F1F5F9] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Enable Spatial Audio</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAudioPrompt(false)}
                aria-label="Dismiss audio prompt"
                className="text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =============================================================== */}
        {/* MODE A: MULTI-SCALE 3D COSMIC ZOOM                              */}
        {/* =============================================================== */}
        {viewportMode === "cosmic-zoom" && (
          <div className="relative h-[96vh] min-h-[700px] w-full">
            <CosmicZoomCanvas
              tier={tier}
              activeGalaxy={activeGalaxy}
              quality={quality}
              speedLevel={speedLevel}
              daysPerSecond={activeTimeWarp.daysPerSecond}
              selectedPlanet={selectedPlanet}
              onSelectPlanet={setSelectedPlanet}
              showConstellations={showConstellations}
              selectedStar={selectedStar}
              onSelectStar={setSelectedStar}
              liveSatellitesEnabled={liveSatellitesEnabled}
              satelliteToggles={satelliteToggles}
              selectedSatellite={selectedSatellite}
              onSelectSatellite={(sat) => {
                setSelectedSatellite(sat);
                if (sat) setSelectedEarthSite(null);
              }}
              onSatellitesLoaded={(source, total) =>
                setSatSourceInfo({ source, total })
              }
              showEarthSites={showEarthSites}
              selectedEarthSite={selectedEarthSite}
              onSelectEarthSite={handleSelectEarthSite}
              selectedPhenomenon={selectedPhenomenon}
              onSelectPhenomenon={handleJumpPhenomenon}
              novaTriggerCount={novaTriggerCount}
              onPulsarBeat={setPulsarBeat}
              onNovaFluxUpdate={setNovaFlux}
              flyToPositionTrigger={flyToTrigger}
              onAnomalyProximity={setAnomalyInfo}
              onEnterWormhole={handleEnterWormhole}
              cinematicMode={cinematicMode}
              onJumpToTier={handleTierSwitch}
              onTelemetry={setTelemetry}
            />

            <AnimatePresence>
              {!cinematicMode && (
                <>
                  {/* Top-Left Live Scale Telemetry & WASD Flight Speed */}
                  <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    className="absolute left-4 top-20 z-20 flex flex-col gap-2.5 sm:left-5"
                  >
                    <div className="rounded-xl border border-white/10 bg-[#04060C]/72 px-3.5 py-2.5 font-mono backdrop-blur-md">
                      <span className="block text-[9px] uppercase tracking-[0.22em] text-[#D4A373]">
                        {telemetry.tierLabel}
                      </span>
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-[#F1F5F9]">
                          {telemetry.distanceFormatted}
                        </span>
                        <span className="text-[9px] text-[#94A3B8]">
                          {telemetry.unitLabel}
                        </span>
                      </div>
                      {tier === "orbital" && (
                        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 border-t border-white/10 pt-1.5 text-[9px] text-[#94A3B8]">
                          <span>
                            SUB-SOLAR{" "}
                            <strong className="text-[#F1F5F9]">
                              {subSolar.subSolarLatDeg}°, {subSolar.subSolarLonDeg}°
                            </strong>
                          </span>
                          <span>TILT 23.44°</span>
                          <span>29.78 km/s</span>
                        </div>
                      )}
                    </div>

                    {/* Flight Speed Slider & Keyboard Hints */}
                    <div className="w-60 rounded-xl border border-white/10 bg-[#04060C]/72 px-3.5 py-2.5 font-mono backdrop-blur-md">
                      <div className="flex items-center justify-between text-[9.5px]">
                        <span className="inline-flex items-center gap-1.5 uppercase tracking-wider text-[#94A3B8]">
                          <Navigation className="h-3 w-3 text-[#D4A373]" />
                          Flight Speed
                        </span>
                        <span className="text-[#D4A373]">{activeSpeedLabel}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={3}
                        step={0.1}
                        value={speedLevel}
                        onChange={(e) => setSpeedLevel(Number(e.target.value))}
                        aria-label="WASD Flight Speed"
                        className="mt-1.5 h-1 w-full cursor-pointer accent-[#D4A373]"
                      />
                      <div className="mt-2 flex items-center justify-between">
                        {showFlightHints ? (
                          <span className="text-[9px] text-[#94A3B8]">
                            WASD Fly · Q/E Elev · Shift Boost
                          </span>
                        ) : (
                          <span className="text-[9px] text-[#94A3B8]/60">
                            Hints hidden
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowFlightHints((v) => !v)}
                          title="Toggle keyboard flight hints"
                          className="text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                        >
                          <Keyboard className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </motion.div>

                  {/* Tier-Specific Floating Controls (Bottom-Left) */}
                  <motion.div
                    key={`${tier}-${activeGalaxy}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    className="absolute bottom-24 left-4 z-20 max-w-xs sm:left-5"
                  >
                    {/* TIER 1: EARTH SITES + LIVE SGP4 SATELLITES */}
                    {tier === "orbital" && (
                      <div className="space-y-2 rounded-xl border border-white/10 bg-[#04060C]/82 p-3.5 font-mono text-[10px] backdrop-blur-md">
                        {/* Earth Sites Toggle */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 uppercase tracking-widest text-[#93C5FD]">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Earth Sites (7)</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setShowEarthSites((v) => !v);
                              setSelectedEarthSite(null);
                            }}
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                              showEarthSites
                                ? "bg-[#93C5FD] text-[#020308]"
                                : "border border-white/15 bg-white/5 text-[#94A3B8]"
                            }`}
                          >
                            {showEarthSites ? "ON" : "OFF"}
                          </button>
                        </div>

                        {/* Live Satellites SGP4 Toggle */}
                        <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2.5">
                          <span className="inline-flex items-center gap-1.5 uppercase tracking-widest text-[#D4A373]">
                            <Satellite className="h-3.5 w-3.5" />
                            <span>Live Satellites (SGP4)</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setLiveSatellitesEnabled((v) => !v);
                              setSelectedSatellite(null);
                            }}
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                              liveSatellitesEnabled
                                ? "bg-[#D4A373] text-[#020308]"
                                : "border border-white/15 bg-white/5 text-[#94A3B8]"
                            }`}
                          >
                            {liveSatellitesEnabled ? "ON" : "OFF"}
                          </button>
                        </div>

                        {liveSatellitesEnabled && (
                          <div className="space-y-2 pt-1">
                            <div className="grid grid-cols-2 gap-1.5">
                              {(
                                [
                                  ["stations", "Space Stations"],
                                  ["gps", "GPS / MEO"],
                                  ["starlink", "Starlink LEO"],
                                  ["geo", "GEO Belt"],
                                ] as const
                              ).map(([key, label]) => (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() =>
                                    setSatelliteToggles((prev) => ({
                                      ...prev,
                                      [key]: !prev[key],
                                    }))
                                  }
                                  className={`rounded-lg border px-2 py-1 text-left text-[9.5px] transition-colors cursor-pointer ${
                                    satelliteToggles[key]
                                      ? "border-[#D4A373]/50 bg-[#D4A373]/15 text-[#F1F5F9]"
                                      : "border-white/10 bg-white/[0.02] text-[#94A3B8]"
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                            <p className="text-[9px] text-[#94A3B8]">
                              {satSourceInfo
                                ? `TLE: ${satSourceInfo.source.toUpperCase()} · Live UTC ${subSolar.utcTimeString}`
                                : `Live UTC ${subSolar.utcTimeString}`}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TIER 2: SOLAR SYSTEM TIME-WARP + PLANETS & NAMED BELT BODIES */}
                    {tier === "solar-system" && (
                      <div className="rounded-xl border border-white/10 bg-[#04060C]/82 p-3.5 font-mono backdrop-blur-md">
                        <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#D4A373]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Time-Warp Ephemeris</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {TIME_WARP_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setTimeWarpId(preset.id)}
                              className={`rounded-md px-2 py-1 text-[10px] transition-colors cursor-pointer ${
                                timeWarpId === preset.id
                                  ? "bg-[#D4A373] font-semibold text-[#020308]"
                                  : "border border-white/10 bg-white/[0.02] text-[#94A3B8] hover:text-[#F1F5F9]"
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/10 pt-2.5">
                          {[...SOLAR_SYSTEM_PLANETS, ...NAMED_MINOR_BODIES].map(
                            (pl) => (
                              <button
                                key={pl.id}
                                type="button"
                                onClick={() => setSelectedPlanet(pl)}
                                className={`rounded px-1.5 py-0.5 text-[9px] transition-colors cursor-pointer ${
                                  selectedPlanet?.id === pl.id
                                    ? "bg-[#F1F5F9] font-semibold text-[#020308]"
                                    : "bg-white/5 text-[#94A3B8] hover:text-[#F1F5F9]"
                                }`}
                              >
                                {pl.name}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    {/* TIER 3: LOCAL STARS + 3D CONSTELLATIONS + INTERSTELLAR PHENOMENA JUMP */}
                    {tier === "local-stars" && (
                      <div className="rounded-xl border border-white/10 bg-[#04060C]/82 p-3.5 backdrop-blur-md">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#D4A373]">
                            3D CONSTELLATIONS
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowConstellations((v) => !v)}
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                              showConstellations
                                ? "bg-[#D4A373] font-semibold text-[#020308]"
                                : "border border-white/15 bg-white/5 text-[#94A3B8]"
                            }`}
                          >
                            {showConstellations ? "Lines ON" : "Lines OFF"}
                          </button>
                        </div>

                        {/* Jump to High-Energy Phenomena */}
                        <div className="mt-3 border-t border-white/10 pt-2.5">
                          <span className="block font-mono text-[9px] uppercase tracking-widest text-[#94A3B8]">
                            Jump to Phenomenon
                          </span>
                          <div className="mt-1.5 flex flex-col gap-1.5">
                            {INTERSTELLAR_PHENOMENA.map((ph) => (
                              <button
                                key={ph.id}
                                type="button"
                                onClick={() => handleJumpPhenomenon(ph)}
                                className={`rounded-lg border px-2.5 py-1.5 text-left font-mono text-[10px] transition-colors cursor-pointer ${
                                  selectedPhenomenon?.id === ph.id
                                    ? "border-[#D4A373] bg-[#D4A373]/15 text-[#F1F5F9]"
                                    : "border-white/10 bg-white/[0.03] text-[#CBD5E1] hover:border-[#D4A373]/60"
                                }`}
                              >
                                {ph.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {selectedStar && !selectedPhenomenon && (
                          <div className="mt-2.5 border-t border-white/10 pt-2.5 font-mono text-[10px]">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#F1F5F9]">
                                {selectedStar.name}
                              </span>
                              <span className="text-[#D4A373]">
                                {selectedStar.spectralType} ·{" "}
                                {selectedStar.distanceLy} ly
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TIER 4: MILKY WAY / ANDROMEDA + ANOMALY PROXIMITY SCANNER */}
                    {tier === "milky-way" && (
                      <div className="rounded-xl border border-white/10 bg-[#04060C]/82 p-3.5 font-mono text-[10px] backdrop-blur-md">
                        <div className="flex items-center justify-between gap-2 text-[#D4A373]">
                          <span className="inline-flex items-center gap-1.5 uppercase tracking-widest">
                            <Radio
                              className={`h-3.5 w-3.5 ${
                                (anomalyInfo?.signalStrength ?? 0) > 0.35
                                  ? "animate-pulse"
                                  : ""
                              }`}
                            />
                            <span>Anomaly Scanner</span>
                          </span>
                          <span className="text-[9px] text-[#94A3B8]">
                            {activeGalaxy === "andromeda"
                              ? "M31 SECTOR"
                              : "MILKY WAY"}
                          </span>
                        </div>

                        {anomalyInfo ? (
                          <div className="mt-2.5 space-y-2">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-[#94A3B8]">
                                Signal Detected
                              </span>
                              <span className="font-semibold text-[#F1F5F9]">
                                {anomalyInfo.distanceLyFormatted}
                              </span>
                            </div>
                            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full bg-[#D4A373] transition-all duration-150"
                                style={{
                                  width: `${Math.max(
                                    10,
                                    Math.round(anomalyInfo.signalStrength * 100)
                                  )}%`,
                                }}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setFlyToTrigger({
                                  id: Date.now(),
                                  pos: anomalyInfo.nearest.position,
                                })
                              }
                              className="w-full rounded-lg border border-[#D4A373]/45 bg-[#D4A373]/15 px-2.5 py-1.5 text-[10px] font-medium text-[#F1F5F9] transition-colors hover:bg-[#D4A373] hover:text-[#020308] cursor-pointer"
                            >
                              Jump to Nearest Anomaly
                            </button>
                          </div>
                        ) : (
                          <p className="mt-2 text-[9.5px] text-[#94A3B8]">
                            Scanning spacetime metric for wormholes...
                          </p>
                        )}
                      </div>
                    )}
                  </motion.div>

                  {/* Right Side Contextual Drawers: Earth Site / Satellite / Planet / Interstellar Phenomenon */}
                  <AnimatePresence>
                    {/* EARTH SPACEPORT / OBSERVATORY SITE CARD */}
                    {tier === "orbital" && selectedEarthSite && (
                      <motion.aside
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="absolute bottom-24 right-4 z-20 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-white/10 bg-[#04060C]/88 p-4 backdrop-blur-md sm:right-5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-widest text-[#93C5FD]">
                              {selectedEarthSite.category} ·{" "}
                              {selectedEarthSite.location}
                            </span>
                            <h3
                              className="mt-0.5 text-2xl font-light italic text-[#F1F5F9]"
                              style={{ fontFamily: "var(--font-cosmos-serif)" }}
                            >
                              {selectedEarthSite.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedEarthSite(null)}
                            aria-label="Close site details"
                            className="rounded p-1 text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 border-y border-white/10 py-2.5 font-mono text-[10px]">
                          <div>
                            <span className="block text-[#94A3B8]">COORDS</span>
                            <span className="text-[#F1F5F9]">
                              {Math.abs(selectedEarthSite.lat).toFixed(2)}°
                              {selectedEarthSite.lat >= 0 ? "N" : "S"},{" "}
                              {Math.abs(selectedEarthSite.lon).toFixed(2)}°
                              {selectedEarthSite.lon >= 0 ? "E" : "W"}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">
                              ELEVATION
                            </span>
                            <span className="text-[#D4A373]">
                              {selectedEarthSite.elevationM.toLocaleString()} m
                            </span>
                          </div>
                          <div className="col-span-2">
                            <span className="block text-[#94A3B8]">ROLE</span>
                            <span className="text-[#F1F5F9]">
                              {selectedEarthSite.role}
                            </span>
                          </div>
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-[#94A3B8]">
                          {selectedEarthSite.highlights}
                        </p>
                      </motion.aside>
                    )}

                    {/* LIVE SATELLITE TELEMETRY CARD */}
                    {tier === "orbital" && selectedSatellite && (
                      <motion.aside
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="absolute bottom-24 right-4 z-20 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-white/10 bg-[#04060C]/88 p-4 font-mono backdrop-blur-md sm:right-5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[9px] uppercase tracking-widest text-[#D4A373]">
                              SGP4 LIVE TELEMETRY · {selectedSatellite.group}
                            </span>
                            <h3 className="mt-1 text-sm font-semibold text-[#F1F5F9]">
                              {selectedSatellite.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedSatellite(null)}
                            aria-label="Close satellite telemetry"
                            className="rounded p-1 text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3 text-[10px]">
                          <div>
                            <span className="block text-[#94A3B8]">ALTITUDE</span>
                            <span className="text-xs font-semibold text-[#D4A373]">
                              {selectedSatellite.altitudeKm.toLocaleString()} km
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">VELOCITY</span>
                            <span className="text-xs font-semibold text-[#F1F5F9]">
                              {selectedSatellite.velocityKms} km/s
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">INCLINATION</span>
                            <span className="text-xs text-[#F1F5F9]">
                              {selectedSatellite.inclinationDeg}°
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">PERIOD</span>
                            <span className="text-xs text-[#F1F5F9]">
                              {selectedSatellite.periodMin} min
                            </span>
                          </div>
                        </div>
                      </motion.aside>
                    )}

                    {/* SOLAR SYSTEM PLANET / ASTEROID / DWARF PLANET CARD */}
                    {tier === "solar-system" && selectedPlanet && (
                      <motion.aside
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="absolute bottom-24 right-4 z-20 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-white/10 bg-[#04060C]/88 p-4 backdrop-blur-md sm:right-5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-widest text-[#D4A373]">
                              {selectedPlanet.classification}
                            </span>
                            <h3
                              className="mt-0.5 text-2xl font-light italic text-[#F1F5F9]"
                              style={{ fontFamily: "var(--font-cosmos-serif)" }}
                            >
                              {selectedPlanet.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPlanet(null)}
                            aria-label="Unlock camera"
                            className="rounded p-1 text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 border-y border-white/10 py-3 font-mono text-[10px]">
                          <div>
                            <span className="block text-[#94A3B8]">SEMI-MAJOR</span>
                            <span className="text-[#D4A373]">
                              {selectedPlanet.semiMajorAu} AU
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">VELOCITY</span>
                            <span className="text-[#F1F5F9]">
                              {selectedPlanet.velocityKms} km/s
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">ECCENTRICITY</span>
                            <span className="text-[#F1F5F9]">
                              {selectedPlanet.eccentricity}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">GRAVITY</span>
                            <span className="text-[#F1F5F9]">
                              {selectedPlanet.gravityMs2} m/s²
                            </span>
                          </div>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                          {selectedPlanet.summary}
                        </p>

                        <button
                          type="button"
                          onClick={() => setSelectedPlanet(null)}
                          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[10px] text-[#F1F5F9] hover:border-[#D4A373] cursor-pointer"
                        >
                          <Unlock className="h-3 w-3 text-[#D4A373]" />
                          <span>Unlock Camera</span>
                        </button>
                      </motion.aside>
                    )}

                    {/* INTERSTELLAR PHENOMENON DOSSIER (SUPERNOVA / PULSAR / CLASSICAL NOVA) */}
                    {tier === "local-stars" && selectedPhenomenon && (
                      <motion.aside
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="absolute bottom-24 right-4 z-20 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-white/10 bg-[#04060C]/90 p-4 backdrop-blur-md sm:right-5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-widest text-[#D4A373]">
                              {selectedPhenomenon.designation}
                            </span>
                            <h3
                              className="mt-0.5 text-2xl font-light italic text-[#F1F5F9]"
                              style={{ fontFamily: "var(--font-cosmos-serif)" }}
                            >
                              {selectedPhenomenon.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPhenomenon(null)}
                            aria-label="Close phenomenon dossier"
                            className="rounded p-1 text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 border-y border-white/10 py-2.5 font-mono text-[10px]">
                          {selectedPhenomenon.keyMetrics.map((m) => (
                            <div key={m.label}>
                              <span className="block text-[9px] text-[#94A3B8]">
                                {m.label}
                              </span>
                              <span className="text-[#F1F5F9]">{m.value}</span>
                            </div>
                          ))}
                        </div>

                        {/* Live Pulsar Radio-Pulse Beat Indicator */}
                        {selectedPhenomenon.id === "supernova-pulsar" && (
                          <div className="mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[10px]">
                            <span className="text-[#93C5FD]">
                              RADIO PULSE SYNC
                            </span>
                            <span className="flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full bg-[#93C5FD] transition-transform"
                                style={{
                                  opacity: 0.25 + pulsarBeat * 0.75,
                                  transform: `scale(${1 + pulsarBeat * 0.6})`,
                                }}
                              />
                              <span className="text-[#F1F5F9]">33.5 ms</span>
                            </span>
                          </div>
                        )}

                        {/* Interactive Classical Nova Outburst Trigger & Live Flux Bar */}
                        {selectedPhenomenon.id === "classical-nova" && (
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center justify-between font-mono text-[10px]">
                              <span className="text-[#94A3B8]">
                                NOVA FLUX SPIKE
                              </span>
                              <span className="text-[#D4A373]">
                                +{(novaFlux * 9.4).toFixed(1)} mag
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full bg-gradient-to-r from-[#D4A373] to-[#BAE6FD] transition-all duration-100"
                                style={{
                                  width: `${Math.max(4, Math.round(novaFlux * 100))}%`,
                                }}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => setNovaTriggerCount((c) => c + 1)}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#D4A373] px-3 py-2 font-mono text-[10.5px] font-semibold text-[#020308] transition-colors hover:bg-[#E2B88C] cursor-pointer"
                            >
                              <Flame className="h-3.5 w-3.5" />
                              <span>Trigger Nova Outburst</span>
                            </button>
                          </div>
                        )}

                        <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                          {selectedPhenomenon.summary}
                        </p>

                        <a
                          href={selectedPhenomenon.paperUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#D4A373] hover:text-[#F1F5F9]"
                        >
                          <span>{selectedPhenomenon.paperLabel}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </motion.aside>
                    )}
                  </AnimatePresence>

                  {/* Bottom-Center: 4-Tier Scale Ladder Bar */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 14 }}
                    className="absolute bottom-5 left-1/2 z-30 max-w-[94vw] -translate-x-1/2"
                  >
                    <div
                      className="flex items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-[#04060C]/82 p-1.5 backdrop-blur-md"
                      role="tablist"
                      aria-label="Cosmic scale zoom tiers"
                    >
                      {COSMIC_TIERS.map((item) => {
                        const isActive = tier === item.id;
                        const displayLabel =
                          item.id === "milky-way" && activeGalaxy === "andromeda"
                            ? "Andromeda M31"
                            : item.label;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => handleTierSwitch(item.id)}
                            className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                              isActive
                                ? "font-semibold text-[#020308]"
                                : "text-[#94A3B8] hover:text-[#F1F5F9]"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="activeScaleTierPill"
                                transition={{
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="absolute inset-0 rounded-full bg-[#F1F5F9]"
                              />
                            )}
                            <span className="relative z-10">{displayLabel}</span>
                            <span
                              className={`relative z-10 hidden text-[9.5px] sm:inline ${
                                isActive ? "text-[#020308]/75" : "text-[#D4A373]/80"
                              }`}
                            >
                              {item.id === "milky-way" &&
                              activeGalaxy === "andromeda"
                                ? "2.54 Mly"
                                : item.scaleRange}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* Scroll Cue to Research Hub */}
                  <a
                    href="#nasa-live"
                    className="absolute bottom-5 right-5 z-20 hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#04060C]/75 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8] backdrop-blur-md transition-colors hover:text-[#F1F5F9] lg:inline-flex"
                  >
                    <span>Research &amp; NASA</span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#D4A373]" />
                  </a>
                </>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* =============================================================== */}
        {/* MODE B: GLSL RAYMARCHED BLACK HOLE + LIVE TIME DILATION CLOCKS  */}
        {/* =============================================================== */}
        {viewportMode === "singularity" && (
          <div className="relative h-[96vh] min-h-[700px] w-full">
            <SingularityCanvas
              quality={quality}
              speedLevel={speedLevel}
              spin={bhSpin}
              presetDistanceTrigger={bhPresetTrigger}
              onTelemetry={setSingularityTelemetry}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
              style={{
                opacity: blueshiftIntensity * 0.8,
                boxShadow:
                  "inset 0 0 140px rgba(147, 197, 253, 0.35), inset 0 0 40px rgba(212, 163, 115, 0.22)",
              }}
            />

            <AnimatePresence>
              {!cinematicMode && (
                <>
                  <div className="pointer-events-none absolute left-1/2 top-20 z-20 hidden -translate-x-1/2 text-center lg:block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#D4A373]">
                      SCHWARZSCHILD GEODESIC RAYMARCHER · DOPPLER BEAMING
                    </span>
                    <h1
                      className="mt-1 text-4xl font-light italic text-[#F1F5F9]/95"
                      style={{ fontFamily: "var(--font-cosmos-serif)" }}
                    >
                      Gravitational Time Dilation Horizon
                    </h1>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 14 }}
                    className="absolute bottom-5 left-1/2 z-30 w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 rounded-2xl border border-white/10 bg-[#04060C]/82 px-5 py-4 backdrop-blur-md"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center">
                      <div>
                        <span className="block font-mono text-[9.5px] uppercase tracking-widest text-[#94A3B8]">
                          Your Proper Time (Ship)
                        </span>
                        <span className="mt-0.5 block font-mono text-xl font-semibold text-[#F1F5F9]">
                          {formatClockDuration(shipSeconds)}
                        </span>
                        <span className="font-mono text-[10px] text-[#94A3B8]">
                          1.00 s / s local
                        </span>
                      </div>

                      <div className="border-y border-white/10 py-3 sm:border-x sm:border-y-0 sm:px-5 sm:py-0">
                        <span className="block font-mono text-[9.5px] uppercase tracking-widest text-[#D4A373]">
                          Earth Mission Time
                        </span>
                        <span className="mt-0.5 block font-mono text-xl font-semibold text-[#D4A373]">
                          {formatClockDuration(earthSeconds)}
                        </span>
                        <span className="font-mono text-[10px] text-[#93C5FD]">
                          {formatDilationRate(
                            singularityTelemetry.earthSecondsPerShipSecond
                          )}
                        </span>
                      </div>

                      <div className="space-y-1 font-mono text-[10px]">
                        <div className="flex justify-between">
                          <span className="text-[#94A3B8]">RADIUS r / R_s</span>
                          <span className="text-[#F1F5F9]">
                            {singularityTelemetry.rOverRs.toFixed(3)} R_s
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#94A3B8]">dτ / dt</span>
                          <span className="text-[#F1F5F9]">
                            {singularityTelemetry.dilationFactor.toFixed(4)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#94A3B8]">REDSHIFT z</span>
                          <span className="text-[#93C5FD]">
                            {singularityTelemetry.redshiftZ > 999
                              ? `${(singularityTelemetry.redshiftZ / 1000).toFixed(1)}k`
                              : singularityTelemetry.redshiftZ.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  <div className="absolute left-4 top-20 z-20 w-60 rounded-xl border border-white/10 bg-[#04060C]/78 p-3.5 font-mono text-[10px] backdrop-blur-md sm:left-5">
                    <span className="block uppercase tracking-widest text-[#D4A373]">
                      APPROACH HORIZON (WASD)
                    </span>
                    <div className="mt-2.5 flex flex-col gap-1.5">
                      {[
                        { label: "Safe Orbit (9.0 R_s)", dist: 9.0 },
                        { label: "Photon Sphere (1.55 R_s)", dist: 1.55 },
                        { label: "Horizon Brink (1.05 R_s)", dist: 1.05 },
                      ].map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() =>
                            setBhPresetTrigger({
                              id: Date.now(),
                              distance: p.dist,
                            })
                          }
                          className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-left text-[10px] text-[#F1F5F9] transition-colors hover:border-[#D4A373] cursor-pointer"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <label className="mt-3 block border-t border-white/10 pt-2.5">
                      <div className="mb-1 flex justify-between text-[#94A3B8]">
                        <span>DISK DOPPLER / SPIN</span>
                        <span className="text-[#F1F5F9]">{bhSpin.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.98}
                        step={0.02}
                        value={bhSpin}
                        onChange={(e) => setBhSpin(Number(e.target.value))}
                        className="h-1 w-full cursor-pointer accent-[#D4A373]"
                      />
                    </label>
                  </div>
                </>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Subtle Exit Cinematic Restore Pill */}
        <AnimatePresence>
          {cinematicMode && viewportMode !== "transit-lab" && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              whileHover={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCinematicMode(false)}
              className="absolute right-5 top-5 z-30 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#04060C]/80 px-3.5 py-2 font-mono text-xs text-[#F1F5F9] backdrop-blur-md cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#D4A373]" />
              <span>Show HUD</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* =============================================================== */}
        {/* MODE C: INTERACTIVE EXOPLANET TRANSIT PHOTOMETRY LAB            */}
        {/* =============================================================== */}
        {viewportMode === "transit-lab" && (
          <div className="mx-auto flex min-h-[94vh] max-w-7xl flex-col justify-center px-4 pb-12 pt-20 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#D4A373]">
                  ASTROPHYSICS + ML BRIDGE · KEPLER &amp; TESS PHOTOMETRY
                </span>
                <h1
                  className="mt-1.5 text-4xl font-light italic text-[#F1F5F9] sm:text-5xl"
                  style={{ fontFamily: "var(--font-cosmos-serif)" }}
                >
                  Exoplanet Transit Photometry Lab
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {TRANSIT_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        updateTransitParams(() => preset.params, preset.id)
                      }
                      className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                        active
                          ? "border-[#D4A373] bg-[#D4A373]/15 text-[#F1F5F9]"
                          : "border-white/10 bg-white/[0.02] text-[#94A3B8] hover:border-white/25 hover:text-[#F1F5F9]"
                      }`}
                    >
                      <span>{preset.label}</span>
                      <span className="ml-1.5 text-[9.5px] text-[#D4A373]">
                        {preset.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="relative h-[360px] overflow-hidden border border-white/10 bg-[#020308] sm:h-[460px] lg:col-span-6 lg:h-[520px]">
                <div className="pointer-events-none absolute left-4 top-3.5 z-10 font-mono text-[10px] uppercase tracking-widest text-[#94A3B8]">
                  LINE-OF-SIGHT TELESCOPE APERTURE
                </div>
                <ExoplanetTransitCanvas
                  params={transitParams}
                  quality={quality}
                  onSample={handleTransitSample}
                />
                <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 z-10 flex items-center justify-between font-mono text-[10px] text-[#94A3B8]">
                  <span>
                    R_p / R_* = {transitParams.planetRadiusRatio.toFixed(4)}
                  </span>
                  <span>i = {transitParams.inclinationDeg.toFixed(2)}°</span>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                <TransitLightCurvePlot
                  params={transitParams}
                  samples={transitSamples}
                  latestSample={latestSample}
                  showMlFit={showMlFit}
                />

                <div className="space-y-4 border-t border-white/10 pt-5 font-mono text-[10.5px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 uppercase tracking-widest text-[#D4A373]">
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Transit Parameters</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => setShowMlFit((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] transition-colors cursor-pointer ${
                        showMlFit
                          ? "border-[#D4A373] bg-[#D4A373]/15 text-[#F1F5F9]"
                          : "border-white/15 bg-white/[0.02] text-[#94A3B8]"
                      }`}
                    >
                      <Sparkles className="h-3 w-3 text-[#D4A373]" />
                      <span>
                        {showMlFit
                          ? "Binned / ML Signal Fit: ON"
                          : "Show Binned / ML Signal Fit"}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <div className="mb-1 flex justify-between text-[#94A3B8]">
                        <span>PLANET RADIUS (R_p / R_*)</span>
                        <span className="text-[#F1F5F9]">
                          {transitParams.planetRadiusRatio.toFixed(4)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.009}
                        max={0.16}
                        step={0.001}
                        value={transitParams.planetRadiusRatio}
                        onChange={(e) =>
                          updateTransitParams((p) => ({
                            ...p,
                            planetRadiusRatio: Number(e.target.value),
                          }))
                        }
                        className="h-1 w-full cursor-pointer accent-[#D4A373]"
                      />
                    </label>

                    <label className="block">
                      <div className="mb-1 flex justify-between text-[#94A3B8]">
                        <span>ORBITAL INCLINATION (i)</span>
                        <span className="text-[#F1F5F9]">
                          {transitParams.inclinationDeg.toFixed(2)}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={85.0}
                        max={90.0}
                        step={0.05}
                        value={transitParams.inclinationDeg}
                        onChange={(e) =>
                          updateTransitParams((p) => ({
                            ...p,
                            inclinationDeg: Number(e.target.value),
                          }))
                        }
                        className="h-1 w-full cursor-pointer accent-[#D4A373]"
                      />
                    </label>

                    <label className="block">
                      <div className="mb-1 flex justify-between text-[#94A3B8]">
                        <span>ORBITAL SPEED / CADENCE</span>
                        <span className="text-[#F1F5F9]">
                          {transitParams.orbitalSpeed.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.25}
                        max={2.4}
                        step={0.05}
                        value={transitParams.orbitalSpeed}
                        onChange={(e) =>
                          setTransitParams((p) => ({
                            ...p,
                            orbitalSpeed: Number(e.target.value),
                          }))
                        }
                        className="h-1 w-full cursor-pointer accent-[#D4A373]"
                      />
                    </label>

                    <label className="block">
                      <div className="mb-1 flex justify-between text-[#94A3B8]">
                        <span>PHOTOMETRIC NOISE (σ)</span>
                        <span className="text-[#F1F5F9]">
                          {transitParams.noisePpm} ppm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={2200}
                        step={15}
                        value={transitParams.noisePpm}
                        onChange={(e) =>
                          setTransitParams((p) => ({
                            ...p,
                            noisePpm: Number(e.target.value),
                          }))
                        }
                        className="h-1 w-full cursor-pointer accent-[#D4A373]"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* OPEN EDITORIAL SECTIONS BELOW THE 3D OBSERVATORY                  */}
      {/* ================================================================= */}
      <NasaLivePanel />
      <DeepSpaceGallery />
      <FrontierResearchLibrary />

      <footer className="border-t border-white/10 py-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 font-mono text-xs text-[#94A3B8] sm:px-6 lg:px-8">
          <span>COSMOS OBSERVATORY // PARITOSH JAIN · IIT (BHU)</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[#D4A373] hover:text-[#F1F5F9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Engineering Portfolio</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
