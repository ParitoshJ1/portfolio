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
      const r = 95 + rand() * 140;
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
  camDist: number
): ScaleTelemetry {
  switch (tier) {
    case "orbital": {
      // Earth radius = 2.25 scene units -> 6,371 km => ~2,831 km/unit
      const km = Math.round(camDist * 2831);
      return {
        distanceFormatted: `${km.toLocaleString()} km`,
        unitLabel: "GEOCENTRIC RANGE",
        tierLabel: "ORBITAL · LEO/LUNAR",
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
      // Inverse of log compression r = 3.8 * ln(1 + 0.9*ly)
      const ly = Math.max(0.5, (Math.exp(camDist / 6.2) - 1) * 4.5);
      return {
        distanceFormatted:
          ly >= 100 ? `${Math.round(ly)} ly` : `${ly.toFixed(1)} ly`,
        unitLabel: "INTERSTELLAR RADIUS",
        tierLabel: "LOCAL NEIGHBORHOOD",
      };
    }
    case "milky-way": {
      // Disk radius 21 units ≈ 15.3 kpc (50,000 ly) => ~0.73 kpc/unit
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
  selectedPlanet: SolarPlanetSpec | null;
  lockedTargetRef: React.MutableRefObject<THREE.Vector3>;
  onTelemetry: (t: ScaleTelemetry) => void;
}

function ScaleCameraRig({
  tier,
  selectedPlanet,
  lockedTargetRef,
  onTelemetry,
}: ScaleCameraRigProps) {
  const { camera } = useThree();
  const controlsRef = React.useRef<OrbitControlsImpl | null>(null);
  const flyingRef = React.useRef(false);
  const flyProgressRef = React.useRef(0);
  const startPosRef = React.useRef(new THREE.Vector3());
  const destPosRef = React.useRef(new THREE.Vector3(5.4, 2.2, 7.6));
  const lastTelemetryRef = React.useRef(0);
  const prevTierRef = React.useRef<CosmicScaleTier | null>(null);
  const prevPlanetIdRef = React.useRef<string | null>(null);
  const prevLockedPosRef = React.useRef(new THREE.Vector3());

  // Smooth fly-through when switching scale tier
  React.useEffect(() => {
    const meta = COSMIC_TIERS.find((t) => t.id === tier) ?? COSMIC_TIERS[0];
    if (prevTierRef.current === null) {
      prevTierRef.current = tier;
      camera.position.set(...meta.defaultCamera);
      return;
    }

    if (prevTierRef.current !== tier) {
      prevTierRef.current = tier;
      startPosRef.current.copy(camera.position);
      destPosRef.current.set(...meta.defaultCamera);
      flyProgressRef.current = 0;
      flyingRef.current = true;
      lockedTargetRef.current.set(0, 0, 0);
      prevLockedPosRef.current.set(0, 0, 0);
    }
  }, [tier, camera, lockedTargetRef]);

  // Smoothly frame a clicked planet in Solar System tier
  React.useEffect(() => {
    if (tier !== "solar-system") return;
    const nextId = selectedPlanet?.id ?? null;
    if (nextId !== prevPlanetIdRef.current) {
      prevPlanetIdRef.current = nextId;
      if (selectedPlanet) {
        const offset = Math.max(2.4, selectedPlanet.sceneRadius * 5.2);
        startPosRef.current.copy(camera.position);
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
        destPosRef.current.set(
          lockedTargetRef.current.x + offset,
          lockedTargetRef.current.y + offset * 0.52,
          lockedTargetRef.current.z + offset
        );
      }

      camera.position.lerpVectors(startPosRef.current, destPosRef.current, eased);
      controlsRef.current.target.lerp(lockedTargetRef.current, 0.16);
      controlsRef.current.update();

      if (p >= 1) {
        flyingRef.current = false;
        prevLockedPosRef.current.copy(lockedTargetRef.current);
      }
    } else if (tier === "solar-system" && selectedPlanet && controlsRef.current) {
      // Carry camera along smoothly with the locked orbiting planet while allowing full user orbiting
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

    // Update live scale telemetry (~6 Hz)
    const now = state.clock.getElapsedTime();
    if (now - lastTelemetryRef.current > 0.16) {
      lastTelemetryRef.current = now;
      const dist =
        tier === "solar-system" && selectedPlanet
          ? camera.position.distanceTo(lockedTargetRef.current)
          : camera.position.length();
      onTelemetry(formatScaleTelemetry(tier, dist));
    }
  });

  const minDistance =
    tier === "orbital" ? 3.4 : tier === "solar-system" ? 1.5 : 2.5;
  const maxDistance =
    tier === "orbital" ? 20 : tier === "solar-system" ? 85 : 68;

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.055}
      enablePan={tier === "local-stars"}
      minDistance={minDistance}
      maxDistance={maxDistance}
      rotateSpeed={0.65}
      zoomSpeed={0.9}
      onStart={() => {
        flyingRef.current = false;
        prevLockedPosRef.current.copy(lockedTargetRef.current);
      }}
    />
  );
}

interface CosmicZoomCanvasProps {
  tier: CosmicScaleTier;
  quality: QualityProfile;
  daysPerSecond: number;
  selectedPlanet: SolarPlanetSpec | null;
  onSelectPlanet: (planet: SolarPlanetSpec | null) => void;
  showConstellations: boolean;
  selectedStar: RealStarEntry | null;
  onSelectStar: (star: RealStarEntry) => void;
  cinematicMode: boolean;
  onJumpToTier: (tier: CosmicScaleTier) => void;
  onTelemetry: (t: ScaleTelemetry) => void;
}

export default function CosmicZoomCanvas({
  tier,
  quality,
  daysPerSecond,
  selectedPlanet,
  onSelectPlanet,
  showConstellations,
  selectedStar,
  onSelectStar,
  cinematicMode,
  onJumpToTier,
  onTelemetry,
}: CosmicZoomCanvasProps) {
  const lockedTargetRef = React.useRef(new THREE.Vector3(0, 0, 0));

  return (
    <div className="h-full w-full bg-[#020308]">
      <Canvas
        key={quality.id}
        camera={{ position: [5.4, 2.2, 7.6], fov: 45, near: 0.1, far: 420 }}
        dpr={quality.dpr}
        gl={{
          antialias: quality.antialias,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#020308"]} />
        {/* Near-zero ambient lighting so night sides stay genuinely pitch-black */}
        <ambientLight intensity={0.025} />

        <ObservatoryStarDome quality={quality} />

        <ScaleCameraRig
          tier={tier}
          selectedPlanet={selectedPlanet}
          lockedTargetRef={lockedTargetRef}
          onTelemetry={onTelemetry}
        />

        {tier === "orbital" && (
          <Tier1OrbitalScene quality={quality} cinematicMode={cinematicMode} />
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
            cinematicMode={cinematicMode}
          />
        )}

        {tier === "milky-way" && (
          <Tier4MilkyWayScene
            quality={quality}
            cinematicMode={cinematicMode}
            onJumpToLocalStars={() => onJumpToTier("local-stars")}
          />
        )}
      </Canvas>
    </div>
  );
}
