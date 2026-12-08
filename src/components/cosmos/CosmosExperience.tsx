"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  BookMarked,
  Orbit,
  Sparkles,
  Disc,
  X,
  Compass,
} from "lucide-react";
import {
  cosmosScenes,
  planetaryBodies,
  type CosmosSceneId,
  type PlanetTelemetry,
} from "@/data/cosmos";
import type { CameraTelemetry } from "./CosmosCanvas";
import { FieldNotesDrawer } from "./FieldNotesDrawer";

const CosmosCanvas = dynamic(() => import("./CosmosCanvas"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#03050A] font-mono text-xs text-secondary">
      <div className="mb-4 h-12 w-12 animate-spin rounded-full border border-dashed border-accent/60" />
      <span className="tracking-widest uppercase text-accent">
        INITIALIZING DEEP-SPACE ENGINE...
      </span>
    </div>
  ),
});

const sceneIcons: Record<CosmosSceneId, React.ComponentType<{ className?: string }>> = {
  "black-hole": Disc,
  "spiral-galaxy": Sparkles,
  "planetary-system": Orbit,
};

export function CosmosExperience() {
  const [activeScene, setActiveScene] = React.useState<CosmosSceneId>("black-hole");
  const [cinematicMode, setCinematicMode] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [selectedPlanet, setSelectedPlanet] = React.useState<PlanetTelemetry | null>(
    planetaryBodies[2]
  );
  const [telemetry, setTelemetry] = React.useState<CameraTelemetry>({
    distance: 13.8,
    azimuth: 0,
    elevation: 13,
  });

  const activeSceneMeta =
    cosmosScenes.find((s) => s.id === activeScene) ?? cosmosScenes[0];

  const handleSceneChange = (nextId: CosmosSceneId) => {
    if (nextId === activeScene) return;
    setActiveScene(nextId);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#03050A] text-primary select-none">
      {/* Full-Viewport Interactive 3D Canvas */}
      <CosmosCanvas
        activeScene={activeScene}
        selectedPlanet={selectedPlanet}
        onSelectPlanet={setSelectedPlanet}
        cinematicMode={cinematicMode}
        onTelemetry={setTelemetry}
      />

      {/* Minimal Spacecraft HUD Overlay */}
      <AnimatePresence>
        {!cinematicMode && (
          <>
            {/* Top-Left: Back to Portfolio + Live Camera Telemetry */}
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="pointer-events-none fixed left-4 top-4 z-30 flex flex-col gap-2.5 sm:left-6 sm:top-6"
            >
              <Link
                href="/"
                className="glass-panel pointer-events-auto inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-medium text-primary transition-all hover:border-accent/60 hover:text-accent"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-accent" />
                <span>Back to Portfolio</span>
              </Link>

              <div className="glass-panel hidden sm:flex flex-col gap-1 rounded-xl px-3.5 py-2.5 font-mono text-[10px] tracking-wider text-secondary">
                <div className="flex items-center gap-2 text-accent">
                  <Compass className="h-3 w-3" />
                  <span>{activeSceneMeta.designation}</span>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-secondary">
                  <span>
                    DIST <strong className="text-primary">{telemetry.distance} AU</strong>
                  </span>
                  <span>
                    AZ <strong className="text-primary">{telemetry.azimuth}°</strong>
                  </span>
                  <span>
                    EL <strong className="text-primary">{telemetry.elevation}°</strong>
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Top-Right: Field Notes Drawer + Cinematic Mode Toggle */}
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="fixed right-4 top-4 z-30 flex items-center gap-2 sm:right-6 sm:top-6"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="glass-panel inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs font-medium text-primary transition-all hover:border-violet/70 hover:text-accent cursor-pointer"
              >
                <BookMarked className="h-3.5 w-3.5 text-amber" />
                <span className="hidden sm:inline">Field Notes</span>
              </button>

              <button
                type="button"
                onClick={() => setCinematicMode(true)}
                title="Hide all UI overlays"
                className="glass-panel inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs font-medium text-primary transition-all hover:border-accent/60 hover:text-accent cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5 text-accent" />
                <span className="hidden sm:inline">Cinematic Mode</span>
              </button>
            </motion.div>

            {/* Bottom-Left Contextual Readout (Scene Astrophysics Fact or Selected Planet Telemetry) */}
            <motion.div
              key={
                activeScene === "planetary-system" && selectedPlanet
                  ? `planet-${selectedPlanet.id}`
                  : activeScene
              }
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.28 }}
              className="fixed bottom-24 left-4 right-4 z-30 max-w-sm sm:bottom-6 sm:left-6 sm:right-auto"
            >
              {activeScene === "planetary-system" && selectedPlanet ? (
                <div className="glass-panel-strong rounded-2xl p-4 shadow-xl">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-secondary">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: selectedPlanet.accentHex }}
                        />
                        <span>{selectedPlanet.classification}</span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-bold text-primary">
                        {selectedPlanet.name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPlanet(null)}
                      aria-label="Dismiss planet telemetry"
                      className="rounded-md p-1 text-secondary hover:text-primary cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-border bg-[#03050A]/65 p-2 font-mono text-[10px]">
                    <div>
                      <span className="block text-secondary">ORBIT</span>
                      <span className="text-primary">{selectedPlanet.distanceLabel}</span>
                    </div>
                    <div>
                      <span className="block text-secondary">PERIOD</span>
                      <span className="text-primary">{selectedPlanet.orbitalPeriod}</span>
                    </div>
                    <div>
                      <span className="block text-secondary">TEMP</span>
                      <span className="text-amber">{selectedPlanet.surfaceTemp}</span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-secondary">
                    {selectedPlanet.fact}
                  </p>
                </div>
              ) : (
                <div className="glass-panel hidden md:block rounded-2xl p-4">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-amber">
                    {activeSceneMeta.name}
                  </div>
                  <p className="mt-1 text-xs font-medium text-primary">
                    {activeSceneMeta.subtitle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-secondary">
                    {activeSceneMeta.fact}
                  </p>
                  <p className="mt-2.5 font-mono text-[10px] text-accent/80">
                    DRAG TO ORBIT · SCROLL TO ZOOM
                  </p>
                </div>
              )}
            </motion.div>

            {/* Bottom-Center: Floating Glass Scene Switcher Dock */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.28 }}
              className="fixed bottom-5 left-1/2 z-30 -translate-x-1/2"
            >
              <div
                className="glass-panel-strong inline-flex items-center gap-1 rounded-full p-1.5 shadow-2xl shadow-black/80"
                role="tablist"
                aria-label="Switch 3D celestial scene"
              >
                {cosmosScenes.map((scene) => {
                  const isActive = activeScene === scene.id;
                  const Icon = sceneIcons[scene.id];
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSceneChange(scene.id)}
                      className={`relative inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 font-mono text-xs font-medium transition-colors cursor-pointer sm:px-4 ${
                        isActive
                          ? "text-[#03050A] font-semibold"
                          : "text-secondary hover:text-primary"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeCosmosScenePill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-accent shadow-[0_0_20px_rgba(125,211,252,0.45)]"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{scene.name}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Subtle Restore HUD Pill when Cinematic Mode is Active */}
      <AnimatePresence>
        {cinematicMode && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            whileHover={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCinematicMode(false)}
            className="glass-panel fixed right-5 top-5 z-30 inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs text-primary transition-opacity cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-accent" />
            <span>Show HUD</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expandable Field Notes & Cosmic Obsessions Side Drawer */}
      <FieldNotesDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
