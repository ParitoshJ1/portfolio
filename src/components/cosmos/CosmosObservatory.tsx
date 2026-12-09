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
  Disc,
  Compass,
  Sliders,
  ChevronDown,
} from "lucide-react";
import {
  deepSpaceLandmarks,
  wavelengthBands,
  type DeepSpaceLandmark,
  type WavelengthBand,
} from "@/data/cosmos";
import type { BlackHoleParams } from "./BlackHoleLab";
import type { ObservatoryMode } from "./ObservatoryCanvas";
import { AmbientSpaceAudio } from "./AmbientSpaceAudio";
import { NasaLivePanel } from "./NasaLivePanel";
import { DeepSpaceGallery } from "./DeepSpaceGallery";
import { CosmicArchive } from "./CosmicArchive";

const ObservatoryCanvas = dynamic(() => import("./ObservatoryCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#020308] font-mono text-xs text-[#94A3B8]">
      <div className="mb-4 h-12 w-12 animate-spin rounded-full border border-dashed border-[#D4A373]/60" />
      <span className="uppercase tracking-[0.2em] text-[#D4A373]">
        CALIBRATING DEEP-FIELD OPTICS...
      </span>
    </div>
  ),
});

// Physics helpers for real Schwarzschild Radius & Gravitational Time Dilation
function computeBlackHolePhysics(massLog: number, camDistUnits: number) {
  const solarMasses = Math.pow(10, massLog);
  // Schwarzschild radius R_s = 2GM/c^2 ≈ 2.95325 km per solar mass
  const rsKm = solarMasses * 2.95325;
  const rsAu = rsKm / 149597870.7;

  // Map camera distance (scene units, event horizon radius = 2.0 * massScale) to multiples of R_s
  const massScale = 0.78 + ((massLog - 6.0) / 4.0) * 0.56;
  const horizonSceneR = 2.0 * massScale;
  const rInRs = Math.max(1.06, camDistUnits / horizonSceneR);
  // Gravitational time dilation factor dτ/dt = sqrt(1 - R_s / r)
  const timeDilation = Math.sqrt(Math.max(0.01, 1 - 1 / rInRs));

  const massLabel =
    solarMasses >= 1e9
      ? `${(solarMasses / 1e9).toFixed(2)}B M☉`
      : `${(solarMasses / 1e6).toFixed(2)}M M☉`;

  const rsLabel =
    rsAu >= 0.5
      ? `${rsAu.toFixed(1)} AU`
      : `${(rsKm / 1e6).toFixed(2)}M km`;

  return {
    massLabel,
    rsLabel,
    rInRs: rInRs.toFixed(2),
    timeDilation: timeDilation.toFixed(4),
  };
}

export function CosmosObservatory() {
  const [mode, setMode] = React.useState<ObservatoryMode>("black-hole-lab");
  const [wavelength, setWavelength] = React.useState<WavelengthBand>("radio");
  const [cinematicMode, setCinematicMode] = React.useState(false);
  const [controlsOpen, setControlsOpen] = React.useState(true);
  const [audioEnabled, setAudioEnabled] = React.useState(false);
  const [cameraDistance, setCameraDistance] = React.useState(14.5);

  const [bhParams, setBhParams] = React.useState<BlackHoleParams>({
    massLog: 6.63, // Sgr A* (~4.3M M☉)
    kerrSpin: 0.78,
    accretionVelocity: 1.0,
    lensingIntensity: 1.15,
  });

  const [selectedLandmark, setSelectedLandmark] =
    React.useState<DeepSpaceLandmark>(deepSpaceLandmarks[0]);

  const audioRef = React.useRef<AmbientSpaceAudio | null>(null);

  React.useEffect(() => {
    return () => {
      audioRef.current?.stop();
    };
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new AmbientSpaceAudio();
    }
    if (audioEnabled) {
      audioRef.current.stop();
      setAudioEnabled(false);
    } else {
      const ok = audioRef.current.start();
      setAudioEnabled(ok);
    }
  };

  const applyPreset = (preset: "sgr-a" | "m87") => {
    if (preset === "sgr-a") {
      setBhParams({
        massLog: 6.63,
        kerrSpin: 0.78,
        accretionVelocity: 1.15,
        lensingIntensity: 1.15,
      });
    } else {
      setBhParams({
        massLog: 9.81,
        kerrSpin: 0.9,
        accretionVelocity: 0.75,
        lensingIntensity: 1.45,
      });
    }
  };

  const physics = computeBlackHolePhysics(bhParams.massLog, cameraDistance);
  const activeBandMeta =
    wavelengthBands.find((b) => b.id === wavelength) ?? wavelengthBands[0];

  return (
    <div className="min-h-screen bg-[#020308] text-[#F1F5F9]">
      {/* ================================================================= */}
      {/* FULL-VIEWPORT INTERACTIVE 3D OBSERVATORY SANDBOX                  */}
      {/* ================================================================= */}
      <section className="relative h-[94vh] min-h-[660px] w-full overflow-hidden border-b border-white/[0.08]">
        <ObservatoryCanvas
          mode={mode}
          bhParams={bhParams}
          wavelength={wavelength}
          selectedLandmark={selectedLandmark}
          onSelectLandmark={setSelectedLandmark}
          cinematicMode={cinematicMode}
          onCameraDistance={setCameraDistance}
        />

        {/* HUD Overlay */}
        <AnimatePresence>
          {!cinematicMode && (
            <>
              {/* Top Bar: Back + Mode Switcher + Audio/Cinematic */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6"
              >
                {/* Top-Left */}
                <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/"
                    className="glass-panel inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs text-[#F1F5F9] transition-colors hover:border-[#D4A373]/70 hover:text-[#D4A373]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 text-[#D4A373]" />
                    <span>Portfolio</span>
                  </Link>

                  <div className="glass-panel inline-flex items-center gap-1 rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => setMode("black-hole-lab")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                        mode === "black-hole-lab"
                          ? "bg-[#F1F5F9] font-semibold text-[#020308]"
                          : "text-[#94A3B8] hover:text-[#F1F5F9]"
                      }`}
                    >
                      <Disc className="h-3.5 w-3.5" />
                      <span>Black Hole Lab</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("landmark-map")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                        mode === "landmark-map"
                          ? "bg-[#F1F5F9] font-semibold text-[#020308]"
                          : "text-[#94A3B8] hover:text-[#F1F5F9]"
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>Deep-Space Map (7)</span>
                    </button>
                  </div>
                </div>

                {/* Top-Right */}
                <div className="pointer-events-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleAudio}
                    title={
                      audioEnabled
                        ? "Mute ambient space drone"
                        : "Enable procedural ambient drone + pulsar pulse"
                    }
                    className={`glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs transition-colors cursor-pointer ${
                      audioEnabled
                        ? "border-[#D4A373]/70 text-[#D4A373]"
                        : "text-[#94A3B8] hover:text-[#F1F5F9]"
                    }`}
                  >
                    {audioEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {audioEnabled ? "Drone On" : "Audio Off"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCinematicMode(true)}
                    className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs text-[#F1F5F9] transition-colors hover:border-[#D4A373]/60 cursor-pointer"
                  >
                    <EyeOff className="h-3.5 w-3.5 text-[#D4A373]" />
                    <span className="hidden sm:inline">Cinematic</span>
                  </button>
                </div>
              </motion.div>

              {/* Editorial Title Watermark (Top-Center Desktop) */}
              <div className="pointer-events-none absolute left-1/2 top-20 z-20 hidden -translate-x-1/2 text-center lg:block">
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#D4A373]/90">
                  {activeBandMeta.observatory} · {activeBandMeta.spectrumRange}
                </p>
                <h1
                  className="mt-1 text-4xl font-normal italic tracking-wide text-[#F1F5F9]/95"
                  style={{ fontFamily: "var(--font-cormorant), serif" }}
                >
                  {mode === "black-hole-lab"
                    ? "Relativistic Horizon Laboratory"
                    : "Navigable Deep-Space Observatory"}
                </h1>
              </div>

              {/* Left Interactive Fidget Panel (Black Hole Sliders OR Landmark Dossier) */}
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="absolute bottom-24 left-4 z-30 w-[calc(100vw-2rem)] max-w-xs sm:bottom-24 sm:left-6"
              >
                {mode === "black-hole-lab" ? (
                  <div className="glass-panel-strong rounded-2xl p-4 shadow-2xl">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setControlsOpen((o) => !o)}
                        className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D4A373] cursor-pointer"
                      >
                        <Sliders className="h-3.5 w-3.5" />
                        <span>Physics Controls</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => applyPreset("sgr-a")}
                          className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#F1F5F9] hover:border-[#D4A373] cursor-pointer"
                        >
                          Sgr A*
                        </button>
                        <button
                          type="button"
                          onClick={() => applyPreset("m87")}
                          className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#F1F5F9] hover:border-[#D4A373] cursor-pointer"
                        >
                          M87*
                        </button>
                      </div>
                    </div>

                    {/* Live Calculated Physics Telemetry */}
                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.08] bg-[#020308]/85 p-2.5 font-mono text-[10px]">
                      <div>
                        <span className="block text-[#94A3B8]">SCHWARZSCHILD R_s</span>
                        <span className="text-xs font-semibold text-[#D4A373]">
                          {physics.rsLabel}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#94A3B8]">TIME DILATION dτ/dt</span>
                        <span className="text-xs font-semibold text-[#F1F5F9]">
                          {physics.timeDilation}×
                        </span>
                      </div>
                      <div className="col-span-2 border-t border-white/[0.06] pt-1.5 text-[9px] text-[#94A3B8]">
                        MASS: <strong className="text-[#F1F5F9]">{physics.massLabel}</strong> ·
                        CAMERA r: <strong className="text-[#F1F5F9]">{physics.rInRs} R_s</strong>
                      </div>
                    </div>

                    {/* Sliders */}
                    {controlsOpen && (
                      <div className="mt-3.5 space-y-3 font-mono text-[10px]">
                        <label className="block">
                          <div className="mb-1 flex justify-between text-[#94A3B8]">
                            <span>MASS (log₁₀ M☉)</span>
                            <span className="text-[#F1F5F9]">{physics.massLabel}</span>
                          </div>
                          <input
                            type="range"
                            min={6.0}
                            max={10.0}
                            step={0.05}
                            value={bhParams.massLog}
                            onChange={(e) =>
                              setBhParams((p) => ({
                                ...p,
                                massLog: Number(e.target.value),
                              }))
                            }
                            className="h-1 w-full cursor-pointer accent-[#D4A373]"
                          />
                        </label>

                        <label className="block">
                          <div className="mb-1 flex justify-between text-[#94A3B8]">
                            <span>KERR SPIN (a*)</span>
                            <span className="text-[#F1F5F9]">
                              {bhParams.kerrSpin.toFixed(2)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={0.99}
                            step={0.01}
                            value={bhParams.kerrSpin}
                            onChange={(e) =>
                              setBhParams((p) => ({
                                ...p,
                                kerrSpin: Number(e.target.value),
                              }))
                            }
                            className="h-1 w-full cursor-pointer accent-[#D4A373]"
                          />
                        </label>

                        <label className="block">
                          <div className="mb-1 flex justify-between text-[#94A3B8]">
                            <span>ACCRETION VELOCITY</span>
                            <span className="text-[#F1F5F9]">
                              {bhParams.accretionVelocity.toFixed(2)}×
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0.2}
                            max={2.6}
                            step={0.05}
                            value={bhParams.accretionVelocity}
                            onChange={(e) =>
                              setBhParams((p) => ({
                                ...p,
                                accretionVelocity: Number(e.target.value),
                              }))
                            }
                            className="h-1 w-full cursor-pointer accent-[#D4A373]"
                          />
                        </label>

                        <label className="block">
                          <div className="mb-1 flex justify-between text-[#94A3B8]">
                            <span>LENSING INTENSITY</span>
                            <span className="text-[#F1F5F9]">
                              {bhParams.lensingIntensity.toFixed(2)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0.2}
                            max={2.0}
                            step={0.05}
                            value={bhParams.lensingIntensity}
                            onChange={(e) =>
                              setBhParams((p) => ({
                                ...p,
                                lensingIntensity: Number(e.target.value),
                              }))
                            }
                            className="h-1 w-full cursor-pointer accent-[#D4A373]"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="glass-panel-strong rounded-2xl p-4 shadow-2xl">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#D4A373]">
                      {selectedLandmark.catalogId}
                    </span>
                    <h2
                      className="mt-1 text-2xl font-medium italic text-[#F1F5F9]"
                      style={{ fontFamily: "var(--font-cormorant), serif" }}
                    >
                      {selectedLandmark.name}
                    </h2>
                    <p className="font-mono text-[10px] text-[#94A3B8]">
                      {selectedLandmark.type}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#020308]/85 p-2.5 font-mono text-[10px]">
                      <div>
                        <span className="block text-[#94A3B8]">DISTANCE</span>
                        <span className="text-[#D4A373]">{selectedLandmark.distance}</span>
                      </div>
                      <div>
                        <span className="block text-[#94A3B8]">REDSHIFT</span>
                        <span className="text-[#F1F5F9]">{selectedLandmark.redshift}</span>
                      </div>
                      <div>
                        <span className="block text-[#94A3B8]">RA</span>
                        <span className="text-[#F1F5F9]">{selectedLandmark.ra}</span>
                      </div>
                      <div>
                        <span className="block text-[#94A3B8]">DEC</span>
                        <span className="text-[#F1F5F9]">{selectedLandmark.dec}</span>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                      {selectedLandmark.summary}
                    </p>

                    <div className="mt-3 rounded-lg border border-[#D4A373]/25 bg-[#D4A373]/[0.06] p-2.5 text-[11px] leading-relaxed text-[#E2E8F0]">
                      <span className="block font-mono text-[9px] uppercase tracking-wider text-[#D4A373]">
                        {activeBandMeta.label} Signature
                      </span>
                      {selectedLandmark.wavelengthNotes[wavelength]}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Right Quick Target Jump List (when in Landmark Map mode) */}
              {mode === "landmark-map" && (
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  className="glass-panel-strong absolute bottom-24 right-6 z-30 hidden w-56 flex-col gap-1 rounded-2xl p-2.5 lg:flex"
                >
                  <span className="px-2 py-1 font-mono text-[9px] uppercase tracking-widest text-[#94A3B8]">
                    FLY TO LANDMARK
                  </span>
                  {deepSpaceLandmarks.map((lm) => {
                    const active = lm.id === selectedLandmark.id;
                    return (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() => setSelectedLandmark(lm)}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors cursor-pointer ${
                          active
                            ? "bg-[#D4A373]/20 text-[#F1F5F9]"
                            : "text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5F9]"
                        }`}
                      >
                        <span className="truncate">{lm.name}</span>
                        <span className="text-[9px] text-[#D4A373]">
                          {lm.distance.split(" ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              )}

              {/* Bottom-Center: Multi-Wavelength Filter Bar */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 14 }}
                className="absolute bottom-5 left-1/2 z-30 max-w-[94vw] -translate-x-1/2"
              >
                <div
                  className="glass-panel-strong flex items-center gap-1 overflow-x-auto rounded-full p-1.5 shadow-2xl"
                  role="tablist"
                  aria-label="Multi-wavelength observatory filter"
                >
                  {wavelengthBands.map((band) => {
                    const isActive = wavelength === band.id;
                    return (
                      <button
                        key={band.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setWavelength(band.id)}
                        className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? "font-semibold text-[#020308]"
                            : "text-[#94A3B8] hover:text-[#F1F5F9]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeWavelengthPill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full"
                            style={{ backgroundColor: band.accentHex }}
                          />
                        )}
                        <span className="relative z-10">{band.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              {/* Scroll Down Cue */}
              <a
                href="#nasa-live"
                className="glass-panel absolute bottom-5 right-6 z-30 hidden items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8] transition-colors hover:text-[#F1F5F9] md:inline-flex"
              >
                <span>Live NASA &amp; Archive</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#D4A373]" />
              </a>
            </>
          )}
        </AnimatePresence>

        {/* Subtle Exit Cinematic Mode Button */}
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
      </section>

      {/* ================================================================= */}
      {/* BELOW-THE-FOLD: LIVE NASA DATA, JWST/EHT GALLERY & COSMIC ARCHIVE */}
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
