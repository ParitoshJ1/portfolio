"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  COSMIC_TIERS,
  type CosmicScaleTier,
  type SolarPlanetSpec,
  type RealStarEntry,
} from "@/data/cosmosCatalog";
import type { QualityProfile } from "./qualityConfig";
import { Tier1OrbitalScene } from "./Tier1OrbitalScene";
import { Tier2SolarSystemScene } from "./Tier2SolarSystemScene";
import { Tier3LocalStarsScene } from "./Tier3LocalStarsScene";
import { Tier4MilkyWayScene } from "./Tier4MilkyWayScene";
import { AndromedaScene } from "./AndromedaScene";
import { FreeFlightController } from "./FreeFlightController";
import type {
  SatelliteSubToggles,
  SelectedSatelliteInfo,
} from "./LiveSatellitesLayer";
import type { AnomalyProximityInfo, WormholeNode } from "./WormholeAnomaly";
import type { EarthSite } from "@/data/earthSites";
import type { InterstellarPhenomenonMeta } from "@/data/cosmosPhenomena";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BG_STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aBrightness;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vBrightness;

  void main() {
    vColor = aColor;
    vBrightness = aBrightness;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (150.0 / max(-mvPos.z, 2.0));
    gl_PointSize = clamp(gl_PointSize, 0.85, 6.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BG_STAR_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vBrightness;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float core = exp(-dist * dist * 42.0);
    gl_FragColor = vec4(vColor, core * vBrightness);
  }
`;

function ObservatoryStarDome({ quality }: { quality: QualityProfile }) {
  const count = quality.bgStarCount;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(10101);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const brightness = new Float32Array(count);

    const ob = new THREE.Color("#D8E7FF");
    const af = new THREE.Color("#F1F5F9");
    const g = new THREE.Color("#FFF5E4");
    const km = new THREE.Color("#E2BC93");

    for (let i = 0; i < count; i++) {
      const r = 110 + rand() * 140;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const i3 = i * 3;
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.cos(phi);
      positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const mag = rand();
      sizes[i] = 0.7 + Math.pow(mag, 4.2) * 3.0;
      brightness[i] = 0.22 + Math.pow(mag, 2.0) * 0.78;

      const t = rand();
      const c = t < 0.2 ? ob : t < 0.65 ? af : t < 0.85 ? g : km;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aBrightness", new THREE.BufferAttribute(brightness, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: BG_STAR_VERTEX,
      fragmentShader: BG_STAR_FRAGMENT,
      uniforms: {
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  React.useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <points geometry={geometry} material={material} />;
}

export interface ScaleTelemetry {
  distanceFormatted: string;
  unitLabel: string;
  tierLabel: string;
}

function formatScaleTelemetry(
  tier: CosmicScaleTier,
  activeGalaxy: "milky-way" | "andromeda",
  camDist: number
): ScaleTelemetry {
  if (tier === "milky-way" && activeGalaxy === "andromeda") {
    const kpc = camDist * 0.85;
    const ly = Math.round(kpc * 3261.56);
    return {
      distanceFormatted: `${kpc.toFixed(1)} kpc (${(ly / 1000).toFixed(0)}k ly)`,
      unitLabel: "M31 GALACTOCENTRIC",
      tierLabel: "ANDROMEDA (M31) · 2.537 Mly",
    };
  }

  switch (tier) {
    case "orbital": {
      const km = Math.round(camDist * 2831);
      return {
        distanceFormatted: `${km.toLocaleString()} km`,
        unitLabel: "GEOCENTRIC RANGE",
        tierLabel: "ORBITAL · LEO / MEO / GEO",
      };
    }
    case "solar-system": {
      const au = Math.max(0.2, camDist * 0.78);
      return {
        distanceFormatted: `${au.toFixed(2)} AU`,
        unitLabel: "HELIOCENTRIC SPAN",
        tierLabel: "SOLAR SYSTEM · ECLIPTIC",
      };
    }
    case "local-stars": {
      const ly = Math.max(0.5, (Math.exp(camDist / 6.2) - 1) * 4.5);
      return {
        distanceFormatted:
          ly >= 100 ? `${Math.round(ly)} ly` : `${ly.toFixed(1)} ly`,
        unitLabel: "INTERSTELLAR RADIUS",
        tierLabel: "LOCAL NEIGHBORHOOD",
      };
    }
    case "milky-way": {
      const kpc = camDist * 0.73;
      const ly = Math.round(kpc * 3261.56);
      return {
        distanceFormatted: `${kpc.toFixed(1)} kpc (${(ly / 1000).toFixed(0)}k ly)`,
        unitLabel: "GALACTOCENTRIC RANGE",
        tierLabel: "MILKY WAY · 100,000 ly",
      };
    }
  }
}

interface ScaleCameraRigProps {
  tier: CosmicScaleTier;
  activeGalaxy: "milky-way" | "andromeda";
  speedLevel: number;
  selectedPlanet: SolarPlanetSpec | null;
  lockedTargetRef: React.MutableRefObject<THREE.Vector3>;
  flyToPositionTrigger: { id: number; pos: [number, number, number] } | null;
  onTelemetry: (t: ScaleTelemetry) => void;
}

function ScaleCameraRig({
  tier,
  activeGalaxy,
  speedLevel,
  selectedPlanet,
  lockedTargetRef,
  flyToPositionTrigger,
  onTelemetry,
}: ScaleCameraRigProps) {
  const { camera } = useThree();
  const controlsRef = React.useRef<OrbitControlsImpl | null>(null);
  const flyingRef = React.useRef(false);
  const flyProgressRef = React.useRef(0);
  const startPosRef = React.useRef(new THREE.Vector3());
  const destPosRef = React.useRef(new THREE.Vector3(5.4, 2.2, 7.6));
  const destTargetRef = React.useRef(new THREE.Vector3(0, 0, 0));
  const lastTelemetryRef = React.useRef(0);
  const prevKeyRef = React.useRef<string | null>(null);
  const prevPlanetIdRef = React.useRef<string | null>(null);
  const prevLockedPosRef = React.useRef(new THREE.Vector3());

  // Fly smoothly on tier or galaxy change
  React.useEffect(() => {
    const key = `${tier}-${activeGalaxy}`;
    const meta = COSMIC_TIERS.find((t) => t.id === tier) ?? COSMIC_TIERS[0];
    const camTarget: [number, number, number] =
      tier === "milky-way" && activeGalaxy === "andromeda"
        ? [0, 18, 32]
        : meta.defaultCamera;

    if (prevKeyRef.current === null) {
      prevKeyRef.current = key;
      camera.position.set(...camTarget);
      return;
    }

    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      startPosRef.current.copy(camera.position);
      destPosRef.current.set(...camTarget);
      destTargetRef.current.set(0, 0, 0);
      flyProgressRef.current = 0;
      flyingRef.current = true;
      lockedTargetRef.current.set(0, 0, 0);
      prevLockedPosRef.current.set(0, 0, 0);
    }
  }, [tier, activeGalaxy, camera, lockedTargetRef]);

  // Smooth fly to nearest wormhole anomaly, Earth Site, or Interstellar Phenomenon
  React.useEffect(() => {
    if (!flyToPositionTrigger) return;
    const [wx, wy, wz] = flyToPositionTrigger.pos;
    startPosRef.current.copy(camera.position);

    if (tier === "orbital") {
      // Focus smoothly on Earth surface site from low orbit
      destTargetRef.current.set(0, 0, 0);
      const dir = new THREE.Vector3(wx, wy, wz).normalize();
      destPosRef.current.copy(dir.multiplyScalar(5.6));
    } else if (tier === "local-stars") {
      // Frame Supernova Remnant / Classical Nova cleanly
      destTargetRef.current.set(wx, wy, wz);
      destPosRef.current.set(wx + 2.5, wy + 2.2, wz + 7.4);
    } else {
      // Wormhole approach
      destTargetRef.current.set(wx, wy, wz);
      const dir = new THREE.Vector3(wx, wy, wz).normalize();
      destPosRef.current.set(wx + dir.x * 3.1, wy + 0.9, wz + dir.z * 3.1);
    }

    flyProgressRef.current = 0;
    flyingRef.current = true;
  }, [flyToPositionTrigger, tier, camera]);

  // Smoothly frame clicked Solar System planet
  React.useEffect(() => {
    if (tier !== "solar-system") return;
    const nextId = selectedPlanet?.id ?? null;
    if (nextId !== prevPlanetIdRef.current) {
      prevPlanetIdRef.current = nextId;
      if (selectedPlanet) {
        const offset = Math.max(2.4, selectedPlanet.sceneRadius * 5.2);
        startPosRef.current.copy(camera.position);
        destTargetRef.current.copy(lockedTargetRef.current);
        destPosRef.current.set(
          lockedTargetRef.current.x + offset,
          lockedTargetRef.current.y + offset * 0.52,
          lockedTargetRef.current.z + offset
        );
        flyProgressRef.current = 0;
        flyingRef.current = true;
        prevLockedPosRef.current.copy(lockedTargetRef.current);
      } else {
        startPosRef.current.copy(camera.position);
        destTargetRef.current.set(0, 0, 0);
        destPosRef.current.set(0, 22, 34);
        flyProgressRef.current = 0;
        flyingRef.current = true;
      }
    }
  }, [tier, selectedPlanet, camera, lockedTargetRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (flyingRef.current && controlsRef.current) {
      flyProgressRef.current = Math.min(flyProgressRef.current + dt / 0.9, 1);
      const p = flyProgressRef.current;
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

      if (tier === "solar-system" && selectedPlanet) {
        const offset = Math.max(2.4, selectedPlanet.sceneRadius * 5.2);
        destTargetRef.current.copy(lockedTargetRef.current);
        destPosRef.current.set(
          lockedTargetRef.current.x + offset,
          lockedTargetRef.current.y + offset * 0.52,
          lockedTargetRef.current.z + offset
        );
      }

      camera.position.lerpVectors(startPosRef.current, destPosRef.current, eased);
      controlsRef.current.target.lerp(destTargetRef.current, 0.16);
      controlsRef.current.update();

      if (p >= 1) {
        flyingRef.current = false;
        prevLockedPosRef.current.copy(lockedTargetRef.current);
      }
    } else if (tier === "solar-system" && selectedPlanet && controlsRef.current) {
      const deltaMove = new THREE.Vector3().subVectors(
        lockedTargetRef.current,
        prevLockedPosRef.current
      );
      if (deltaMove.lengthSq() < 25) {
        camera.position.add(deltaMove);
        controlsRef.current.target.copy(lockedTargetRef.current);
        controlsRef.current.update();
      }
      prevLockedPosRef.current.copy(lockedTargetRef.current);
    }

    const now = state.clock.getElapsedTime();
    if (now - lastTelemetryRef.current > 0.16) {
      lastTelemetryRef.current = now;
      const dist =
        tier === "solar-system" && selectedPlanet
          ? camera.position.distanceTo(lockedTargetRef.current)
          : camera.position.length();
      onTelemetry(formatScaleTelemetry(tier, activeGalaxy, dist));
    }
  });

  const minDistance =
    tier === "orbital" ? 3.2 : tier === "solar-system" ? 1.5 : 1.8;
  const maxDistance =
    tier === "orbital" ? 26 : tier === "solar-system" ? 95 : 85;

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.055}
        enablePan={true}
        minDistance={minDistance}
        maxDistance={maxDistance}
        rotateSpeed={0.65}
        zoomSpeed={0.9}
        onStart={() => {
          flyingRef.current = false;
          prevLockedPosRef.current.copy(lockedTargetRef.current);
        }}
      />

      <FreeFlightController
        controlsRef={controlsRef}
        speedLevel={speedLevel}
        minOriginDistance={tier === "orbital" ? 2.85 : 0.4}
        maxOriginDistance={95}
        onUserFly={() => {
          flyingRef.current = false;
        }}
      />
    </>
  );
}

interface CosmicZoomCanvasProps {
  tier: CosmicScaleTier;
  activeGalaxy: "milky-way" | "andromeda";
  quality: QualityProfile;
  speedLevel: number;
  daysPerSecond: number;
  selectedPlanet: SolarPlanetSpec | null;
  onSelectPlanet: (planet: SolarPlanetSpec | null) => void;
  showConstellations: boolean;
  selectedStar: RealStarEntry | null;
  onSelectStar: (star: RealStarEntry) => void;
  liveSatellitesEnabled: boolean;
  satelliteToggles: SatelliteSubToggles;
  selectedSatellite: SelectedSatelliteInfo | null;
  onSelectSatellite: (sat: SelectedSatelliteInfo | null) => void;
  onSatellitesLoaded?: (source: "live" | "fallback", total: number) => void;
  showEarthSites: boolean;
  selectedEarthSite: EarthSite | null;
  onSelectEarthSite: (
    site: EarthSite | null,
    worldPos?: [number, number, number]
  ) => void;
  selectedPhenomenon: InterstellarPhenomenonMeta | null;
  onSelectPhenomenon: (meta: InterstellarPhenomenonMeta) => void;
  novaTriggerCount: number;
  onPulsarBeat?: (intensity: number) => void;
  onNovaFluxUpdate?: (flux: number) => void;
  flyToPositionTrigger: { id: number; pos: [number, number, number] } | null;
  onAnomalyProximity: (info: AnomalyProximityInfo) => void;
  onEnterWormhole: (wh: WormholeNode) => void;
  cinematicMode: boolean;
  onJumpToTier: (tier: CosmicScaleTier) => void;
  onTelemetry: (t: ScaleTelemetry) => void;
}

export default function CosmicZoomCanvas({
  tier,
  activeGalaxy,
  quality,
  speedLevel,
  daysPerSecond,
  selectedPlanet,
  onSelectPlanet,
  showConstellations,
  selectedStar,
  onSelectStar,
  liveSatellitesEnabled,
  satelliteToggles,
  selectedSatellite,
  onSelectSatellite,
  onSatellitesLoaded,
  showEarthSites,
  selectedEarthSite,
  onSelectEarthSite,
  selectedPhenomenon,
  onSelectPhenomenon,
  novaTriggerCount,
  onPulsarBeat,
  onNovaFluxUpdate,
  flyToPositionTrigger,
  onAnomalyProximity,
  onEnterWormhole,
  cinematicMode,
  onJumpToTier,
  onTelemetry,
}: CosmicZoomCanvasProps) {
  const lockedTargetRef = React.useRef(new THREE.Vector3(0, 0, 0));

  return (
    <div className="h-full w-full bg-[#020308]">
      <Canvas
        key={quality.id}
        camera={{ position: [5.4, 2.2, 7.6], fov: 45, near: 0.1, far: 450 }}
        dpr={quality.dpr}
        gl={{
          antialias: quality.antialias,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#020308"]} />
        <ambientLight intensity={0.025} />

        <ObservatoryStarDome quality={quality} />

        <ScaleCameraRig
          tier={tier}
          activeGalaxy={activeGalaxy}
          speedLevel={speedLevel}
          selectedPlanet={selectedPlanet}
          lockedTargetRef={lockedTargetRef}
          flyToPositionTrigger={flyToPositionTrigger}
          onTelemetry={onTelemetry}
        />

        {tier === "orbital" && (
          <Tier1OrbitalScene
            quality={quality}
            cinematicMode={cinematicMode}
            liveSatellitesEnabled={liveSatellitesEnabled}
            satelliteToggles={satelliteToggles}
            selectedSatellite={selectedSatellite}
            onSelectSatellite={onSelectSatellite}
            onSatellitesLoaded={onSatellitesLoaded}
            showEarthSites={showEarthSites}
            selectedEarthSite={selectedEarthSite}
            onSelectEarthSite={onSelectEarthSite}
          />
        )}

        {tier === "solar-system" && (
          <Tier2SolarSystemScene
            quality={quality}
            daysPerSecond={daysPerSecond}
            selectedPlanet={selectedPlanet}
            onSelectPlanet={onSelectPlanet}
            lockedTargetRef={lockedTargetRef}
            cinematicMode={cinematicMode}
          />
        )}

        {tier === "local-stars" && (
          <Tier3LocalStarsScene
            quality={quality}
            showConstellations={showConstellations}
            selectedStar={selectedStar}
            onSelectStar={onSelectStar}
            selectedPhenomenon={selectedPhenomenon}
            onSelectPhenomenon={onSelectPhenomenon}
            novaTriggerCount={novaTriggerCount}
            onPulsarBeat={onPulsarBeat}
            onNovaFluxUpdate={onNovaFluxUpdate}
            cinematicMode={cinematicMode}
          />
        )}

        {tier === "milky-way" && activeGalaxy === "milky-way" && (
          <Tier4MilkyWayScene
            quality={quality}
            cinematicMode={cinematicMode}
            onJumpToLocalStars={() => onJumpToTier("local-stars")}
            onAnomalyProximity={onAnomalyProximity}
            onEnterWormhole={onEnterWormhole}
          />
        )}

        {tier === "milky-way" && activeGalaxy === "andromeda" && (
          <AndromedaScene
            quality={quality}
            cinematicMode={cinematicMode}
            onProximity={onAnomalyProximity}
            onReturnToMilkyWay={onEnterWormhole}
          />
        )}
      </Canvas>
    </div>
  );
}
