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
} from "lucide-react";
import {
  COSMIC_TIERS,
  SOLAR_SYSTEM_PLANETS,
  TIME_WARP_PRESETS,
  REAL_NEARBY_STARS,
  TRANSIT_PRESETS,
  type CosmicScaleTier,
  type SolarPlanetSpec,
  type RealStarEntry,
  type TransitLabParams,
} from "@/data/cosmosCatalog";
import {
  QUALITY_PROFILES,
  detectInitialQuality,
  persistQuality,
  type GraphicsQuality,
} from "./qualityConfig";
import type { ScaleTelemetry } from "./CosmicZoomCanvas";
import type { LiveTransitSample } from "@/data/cosmosCatalog";
import { TransitLightCurvePlot } from "./TransitLightCurvePlot";
import { AmbientSpaceAudio } from "./AmbientSpaceAudio";
import { NasaLivePanel } from "./NasaLivePanel";
import { DeepSpaceGallery } from "./DeepSpaceGallery";
import { CosmicArchive } from "./CosmicArchive";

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

type ViewportMode = "cosmic-zoom" | "transit-lab";

export function CosmosObservatory() {
  // Primary mode & quality settings
  const [viewportMode, setViewportMode] =
    React.useState<ViewportMode>("cosmic-zoom");
  const [qualityId, setQualityId] = React.useState<GraphicsQuality>("balanced");
  const [cinematicMode, setCinematicMode] = React.useState(false);
  const [audioEnabled, setAudioEnabled] = React.useState(false);

  // Multi-scale zoom state
  const [tier, setTier] = React.useState<CosmicScaleTier>("orbital");
  const [telemetry, setTelemetry] = React.useState<ScaleTelemetry>({
    distanceFormatted: "27,200 km",
    unitLabel: "GEOCENTRIC RANGE",
    tierLabel: "ORBITAL · LEO/LUNAR",
  });
  const [timeWarpId, setTimeWarpId] = React.useState<string>("month");
  const [selectedPlanet, setSelectedPlanet] =
    React.useState<SolarPlanetSpec | null>(null);
  const [showConstellations, setShowConstellations] = React.useState(true);
  const [selectedStar, setSelectedStar] = React.useState<RealStarEntry | null>(
    REAL_NEARBY_STARS[0]
  );

  // Exoplanet Transit Lab state
  const [activePresetId, setActivePresetId] = React.useState<string>("hot-jupiter");
  const [transitParams, setTransitParams] = React.useState<TransitLabParams>(
    TRANSIT_PRESETS[0].params
  );
  const [showMlFit, setShowMlFit] = React.useState(true);
  const [transitSamples, setTransitSamples] = React.useState<LiveTransitSample[]>([]);
  const [latestSample, setLatestSample] =
    React.useState<LiveTransitSample | null>(null);

  const audioRef = React.useRef<AmbientSpaceAudio | null>(null);

  // Hydrate quality from localStorage or auto-detect device on mount
  React.useEffect(() => {
    setQualityId(detectInitialQuality());
    return () => {
      audioRef.current?.stop();
    };
  }, []);

  const handleQualityChange = (next: GraphicsQuality) => {
    setQualityId(next);
    persistQuality(next);
  };

  const toggleAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new AmbientSpaceAudio();
    }
    if (audioEnabled) {
      audioRef.current.stop();
      setAudioEnabled(false);
    } else {
      setAudioEnabled(audioRef.current.start());
    }
  };

  // Clear accumulated samples when major transit geometry/preset changes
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
      // Reset sweep neatly when planet wraps back to start of phase window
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
  const activeTierMeta =
    COSMIC_TIERS.find((t) => t.id === tier) ?? COSMIC_TIERS[0];

  const handleTierSwitch = (nextTier: CosmicScaleTier) => {
    setTier(nextTier);
    if (nextTier !== "solar-system") {
      setSelectedPlanet(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#020308] text-[#F1F5F9]">
      {/* ================================================================= */}
      {/* MAIN 3D OBSERVATORY & TRANSIT LAB VIEWPORT                        */}
      {/* ================================================================= */}
      <section className="relative min-h-[94vh] w-full overflow-hidden border-b border-white/[0.08] bg-[#020308]">
        {/* Persistent Top Control Bar (hidden only in Cinematic Zoom Mode) */}
        <AnimatePresence>
          {!(cinematicMode && viewportMode === "cosmic-zoom") && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 p-4 sm:p-5"
            >
              {/* Top-Left: Portfolio Return + Mode Switcher */}
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <Link
                  href="/"
                  className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs text-[#F1F5F9] transition-colors hover:border-[#D4A373]/70 hover:text-[#D4A373]"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#D4A373]" />
                  <span>Portfolio</span>
                </Link>

                <div
                  className="glass-panel inline-flex items-center gap-1 rounded-full p-1"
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
                    aria-selected={viewportMode === "transit-lab"}
                    onClick={() => {
                      setCinematicMode(false);
                      setViewportMode("transit-lab");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      viewportMode === "transit-lab"
                        ? "bg-[#D4A373] font-semibold text-[#020308]"
                        : "text-[#94A3B8] hover:text-[#F1F5F9]"
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>Exoplanet Transit Lab</span>
                  </button>
                </div>
              </div>

              {/* Top-Right: Graphics Quality Toggle (Ultra | Balanced | Lite) + Audio + Cinematic */}
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <div
                  className="glass-panel inline-flex items-center gap-1 rounded-full p-1"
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

                <button
                  type="button"
                  onClick={toggleAudio}
                  title="Toggle procedural ambient deep-space drone"
                  className={`glass-panel inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    audioEnabled
                      ? "border-[#D4A373]/70 text-[#D4A373]"
                      : "text-[#94A3B8] hover:text-[#F1F5F9]"
                  }`}
                  aria-label={audioEnabled ? "Mute audio" : "Enable space audio"}
                >
                  {audioEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                </button>

                {viewportMode === "cosmic-zoom" && (
                  <button
                    type="button"
                    onClick={() => setCinematicMode(true)}
                    className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-[#F1F5F9] transition-colors hover:border-[#D4A373]/60 cursor-pointer"
                  >
                    <EyeOff className="h-3.5 w-3.5 text-[#D4A373]" />
                    <span className="hidden sm:inline">Cinematic</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =============================================================== */}
        {/* MODE A: MULTI-SCALE 3D COSMIC ZOOM (4 TIERS)                    */}
        {/* =============================================================== */}
        {viewportMode === "cosmic-zoom" && (
          <div className="relative h-[94vh] min-h-[680px] w-full">
            <CosmicZoomCanvas
              tier={tier}
              quality={quality}
              daysPerSecond={activeTimeWarp.daysPerSecond}
              selectedPlanet={selectedPlanet}
              onSelectPlanet={setSelectedPlanet}
              showConstellations={showConstellations}
              selectedStar={selectedStar}
              onSelectStar={setSelectedStar}
              cinematicMode={cinematicMode}
              onJumpToTier={handleTierSwitch}
              onTelemetry={setTelemetry}
            />

            <AnimatePresence>
              {!cinematicMode && (
                <>
                  {/* Live Scale / Distance Telemetry Readout (Top-Left below bar) */}
                  <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    className="pointer-events-none absolute left-4 top-20 z-20 sm:left-5"
                  >
                    <div className="glass-panel rounded-xl px-3.5 py-2.5 font-mono">
                      <span className="block text-[9px] uppercase tracking-[0.2em] text-[#D4A373]">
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
                      <span className="mt-1 block text-[9px] text-[#94A3B8]">
                        {activeTierMeta.subtitle}
                      </span>
                    </div>
                  </motion.div>

                  {/* Tier-Specific Floating Controls (Bottom-Left) */}
                  <motion.div
                    key={tier}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    className="absolute bottom-24 left-4 z-20 max-w-xs sm:left-5"
                  >
                    {tier === "orbital" && (
                      <div className="glass-panel rounded-xl p-3.5 font-mono text-[10px]">
                        <span className="block uppercase tracking-widest text-[#D4A373]">
                          EARTH–MOON LEO TELEMETRY
                        </span>
                        <div className="mt-2 space-y-1.5 text-[#94A3B8]">
                          <div className="flex justify-between gap-4">
                            <span>ISS VELOCITY</span>
                            <span className="text-[#F1F5F9]">7.66 km/s · 408 km</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span>SSO-LEO POLAR</span>
                            <span className="text-[#F1F5F9]">7.51 km/s · 685 km</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span>LUNAR DISTANCE</span>
                            <span className="text-[#D4A373]">384,400 km</span>
                          </div>
                        </div>
                        <p className="mt-2.5 text-[9.5px] leading-relaxed text-[#94A3B8]">
                          Orbit around the dark hemisphere to inspect night-side
                          city lights and the Rayleigh twilight terminator.
                        </p>
                      </div>
                    )}

                    {tier === "solar-system" && (
                      <div className="glass-panel-strong rounded-xl p-3.5 font-mono">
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
                                  : "border border-white/10 bg-[#04060C] text-[#94A3B8] hover:text-[#F1F5F9]"
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/[0.08] pt-2.5">
                          {SOLAR_SYSTEM_PLANETS.map((pl) => (
                            <button
                              key={pl.id}
                              type="button"
                              onClick={() => setSelectedPlanet(pl)}
                              className={`rounded px-1.5 py-0.5 text-[9.5px] transition-colors cursor-pointer ${
                                selectedPlanet?.id === pl.id
                                  ? "bg-[#F1F5F9] font-semibold text-[#020308]"
                                  : "bg-white/5 text-[#94A3B8] hover:text-[#F1F5F9]"
                              }`}
                            >
                              {pl.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {tier === "local-stars" && (
                      <div className="glass-panel-strong rounded-xl p-3.5">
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
                                : "border border-white/15 bg-[#04060C] text-[#94A3B8]"
                            }`}
                          >
                            {showConstellations ? "Lines ON" : "Lines OFF"}
                          </button>
                        </div>

                        <p className="mt-2 text-[11px] leading-relaxed text-[#94A3B8]">
                          Orbit away from <span className="text-[#D4A373]">Sol</span>{" "}
                          to watch <strong className="text-[#F1F5F9]">Orion</strong>,{" "}
                          <strong className="text-[#F1F5F9]">Ursa Major</strong>, and{" "}
                          <strong className="text-[#F1F5F9]">Cassiopeia</strong>{" "}
                          physically warp across real 3D distances!
                        </p>

                        {selectedStar && (
                          <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#04060C]/90 p-2.5 font-mono text-[10px]">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#F1F5F9]">
                                {selectedStar.name}
                              </span>
                              <span className="text-[#D4A373]">
                                {selectedStar.spectralType}
                              </span>
                            </div>
                            <div className="mt-1 flex gap-3 text-[9.5px] text-[#94A3B8]">
                              <span>
                                DIST:{" "}
                                <strong className="text-[#F1F5F9]">
                                  {selectedStar.distanceLy === 0
                                    ? "0 ly"
                                    : `${selectedStar.distanceLy} ly`}
                                </strong>
                              </span>
                              <span>
                                B-V:{" "}
                                <strong className="text-[#F1F5F9]">
                                  {selectedStar.bv.toFixed(2)}
                                </strong>
                              </span>
                            </div>
                            <p className="mt-1.5 font-sans text-[11px] leading-relaxed text-[#94A3B8]">
                              {selectedStar.note}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {tier === "milky-way" && (
                      <div className="glass-panel rounded-xl p-3.5 font-mono text-[10px]">
                        <span className="block uppercase tracking-widest text-[#D4A373]">
                          MILKY WAY BARRED SPIRAL
                        </span>
                        <div className="mt-2 space-y-1 text-[#94A3B8]">
                          <div className="flex justify-between gap-4">
                            <span>STELLAR DISK</span>
                            <span className="text-[#F1F5F9]">~105,700 ly</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span>SOL ORION SPUR</span>
                            <span className="text-[#D4A373]">26,670 ly (8.2 kpc)</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span>RENDERED STARS</span>
                            <span className="text-[#F1F5F9]">
                              {quality.galaxyStarCount.toLocaleString()} ({quality.label})
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>

                  {/* Solar System Planet Mission Telemetry Drawer (Right Side) */}
                  <AnimatePresence>
                    {tier === "solar-system" && selectedPlanet && (
                      <motion.aside
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        className="glass-panel-strong absolute bottom-24 right-4 z-20 w-[calc(100vw-2rem)] max-w-xs rounded-2xl p-4 shadow-2xl sm:right-5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[9.5px] uppercase tracking-widest text-[#D4A373]">
                              CAMERA LOCKED · EPHEMERIS
                            </span>
                            <h3
                              className="mt-0.5 text-2xl font-medium italic text-[#F1F5F9]"
                              style={{ fontFamily: "var(--font-cormorant), serif" }}
                            >
                              {selectedPlanet.name}
                            </h3>
                            <p className="font-mono text-[10px] text-[#94A3B8]">
                              {selectedPlanet.classification}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPlanet(null)}
                            aria-label="Unlock planet camera"
                            className="rounded-lg border border-white/10 bg-[#04060C] p-1.5 text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#04060C]/90 p-2.5 font-mono text-[10px]">
                          <div>
                            <span className="block text-[#94A3B8]">SEMI-MAJOR a</span>
                            <span className="text-[#D4A373]">
                              {selectedPlanet.semiMajorAu} AU
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">ORBITAL VEL</span>
                            <span className="text-[#F1F5F9]">
                              {selectedPlanet.velocityKms} km/s
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">ECCENTRICITY e</span>
                            <span className="text-[#F1F5F9]">
                              {selectedPlanet.eccentricity}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#94A3B8]">GRAVITY g</span>
                            <span className="text-[#F1F5F9]">
                              {selectedPlanet.gravityMs2} m/s²
                            </span>
                          </div>
                          <div className="col-span-2 border-t border-white/[0.06] pt-1.5">
                            <span className="block text-[#94A3B8]">ATMOSPHERE</span>
                            <span className="text-[#F1F5F9]">
                              {selectedPlanet.atmosphere}
                            </span>
                          </div>
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-[#94A3B8]">
                          {selectedPlanet.summary}
                        </p>

                        <button
                          type="button"
                          onClick={() => setSelectedPlanet(null)}
                          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[10px] text-[#F1F5F9] hover:border-[#D4A373] cursor-pointer"
                        >
                          <Unlock className="h-3 w-3 text-[#D4A373]" />
                          <span>Return to Full System View</span>
                        </button>
                      </motion.aside>
                    )}
                  </AnimatePresence>

                  {/* Bottom-Center: 4-Tier Logarithmic Scale Ladder Bar */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 14 }}
                    className="absolute bottom-5 left-1/2 z-30 max-w-[94vw] -translate-x-1/2"
                  >
                    <div
                      className="glass-panel-strong flex items-center gap-1 overflow-x-auto rounded-full p-1.5 shadow-2xl"
                      role="tablist"
                      aria-label="Cosmic scale zoom tiers"
                    >
                      {COSMIC_TIERS.map((item) => {
                        const isActive = tier === item.id;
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
                            <span className="relative z-10">{item.label}</span>
                            <span
                              className={`relative z-10 hidden text-[9.5px] sm:inline ${
                                isActive ? "text-[#020308]/75" : "text-[#D4A373]/80"
                              }`}
                            >
                              {item.scaleRange}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* Scroll Cue to Live NASA & Archive */}
                  <a
                    href="#nasa-live"
                    className="glass-panel absolute bottom-5 right-5 z-20 hidden items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8] transition-colors hover:text-[#F1F5F9] lg:inline-flex"
                  >
                    <span>NASA &amp; Archive</span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#D4A373]" />
                  </a>
                </>
              )}
            </AnimatePresence>

            {/* Cinematic Restore Pill */}
            <AnimatePresence>
              {cinematicMode && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.45 }}
                  whileHover={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setCinematicMode(false)}
                  className="glass-panel absolute right-5 top-5 z-30 inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs text-[#F1F5F9] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-[#D4A373]" />
                  <span>Show HUD</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* =============================================================== */}
        {/* MODE B: INTERACTIVE EXOPLANET TRANSIT PHOTOMETRY LAB            */}
        {/* =============================================================== */}
        {viewportMode === "transit-lab" && (
          <div className="mx-auto flex min-h-[94vh] max-w-7xl flex-col justify-center px-4 pb-12 pt-20 sm:px-6 lg:px-8">
            {/* Lab Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#D4A373]">
                  ASTROPHYSICS + ML BRIDGE // KEPLER &amp; TESS PHOTOMETRY
                </span>
                <h1
                  className="mt-1 text-3xl font-normal italic text-[#F1F5F9] sm:text-4xl"
                  style={{ fontFamily: "var(--font-cormorant), serif" }}
                >
                  Exoplanet Transit Photometry Lab
                </h1>
              </div>

              {/* Quick Presets */}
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
                      className={`rounded-xl border px-3 py-2 text-left font-mono transition-colors cursor-pointer ${
                        active
                          ? "border-[#D4A373] bg-[#D4A373]/15 text-[#F1F5F9]"
                          : "border-white/10 bg-[#080A10] text-[#94A3B8] hover:border-white/25 hover:text-[#F1F5F9]"
                      }`}
                    >
                      <span className="block text-[11px] font-semibold">
                        {preset.label}
                      </span>
                      <span className="block text-[9px] text-[#D4A373]">
                        {preset.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Split-Screen 3D Star-Planet Viewport + Live Light Curve & Sliders */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Live 3D Limb-Darkened Host Star & Transiting Planet */}
              <div className="glass-panel relative h-[360px] overflow-hidden rounded-2xl sm:h-[460px] lg:col-span-6 lg:h-[540px]">
                <div className="pointer-events-none absolute left-4 top-3.5 z-10 font-mono text-[10px] uppercase tracking-widest text-[#94A3B8]">
                  LINE-OF-SIGHT TELESCOPE APERTURE
                </div>
                <div className="pointer-events-none absolute right-4 top-3.5 z-10 rounded-full border border-white/10 bg-[#020308]/80 px-2.5 py-0.5 font-mono text-[9.5px] text-[#D4A373]">
                  LIMB DARKENING ON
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

              {/* Right: Live Photometry Light-Curve Plot + Interactive Sliders */}
              <div className="glass-panel flex flex-col justify-between gap-5 rounded-2xl p-5 lg:col-span-6">
                <TransitLightCurvePlot
                  params={transitParams}
                  samples={transitSamples}
                  latestSample={latestSample}
                  showMlFit={showMlFit}
                />

                {/* Interactive Lab Controls */}
                <div className="space-y-3.5 border-t border-white/[0.08] pt-4 font-mono text-[10.5px]">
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
                          : "border-white/15 bg-[#04060C] text-[#94A3B8]"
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

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
      {/* PRESERVED BELOW-THE-FOLD: LIVE NASA, JWST GALLERY & COSMIC ARCHIVE */}
      {/* ================================================================= */}
      <NasaLivePanel />
      <DeepSpaceGallery />
      <CosmicArchive />

      {/* Minimal Observatory Footer */}
      <footer className="border-t border-white/[0.08] py-10">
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
