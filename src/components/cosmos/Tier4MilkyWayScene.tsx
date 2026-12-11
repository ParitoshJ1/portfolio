"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { QualityProfile } from "./qualityConfig";
import {
  MILKY_WAY_WORMHOLES,
  WormholeAnomaliesLayer,
  type AnomalyProximityInfo,
  type WormholeNode,
} from "./WormholeAnomaly";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GALAXY_STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;

  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (175.0 / max(-mvPosition.z, 2.0));
    gl_PointSize = clamp(gl_PointSize, 0.9, 12.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const GALAXY_STAR_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float core = exp(-dist * dist * 28.0);
    float halo = pow(1.0 - dist * 2.0, 2.5) * 0.48;
    gl_FragColor = vec4(vColor, (core + halo) * vAlpha);
  }
`;

const DARK_DUST_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (160.0 / max(-mvPosition.z, 2.0));
    gl_PointSize = clamp(gl_PointSize, 8.0, 88.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DARK_DUST_FRAGMENT = /* glsl */ `
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float falloff = pow(1.0 - dist * 2.0, 2.2);
    // Dark absorbing interstellar dust lanes
    gl_FragColor = vec4(0.02, 0.018, 0.022, falloff * vAlpha);
  }
`;

interface Tier4MilkyWaySceneProps {
  quality: QualityProfile;
  cinematicMode: boolean;
  onJumpToLocalStars: () => void;
  onAnomalyProximity: (info: AnomalyProximityInfo) => void;
  onEnterWormhole: (wh: WormholeNode) => void;
}

export function Tier4MilkyWayScene({
  quality,
  cinematicMode,
  onJumpToLocalStars,
  onAnomalyProximity,
  onEnterWormhole,
}: Tier4MilkyWaySceneProps) {
  const galaxyRef = React.useRef<THREE.Group>(null);
  const starCount = quality.galaxyStarCount;
  const dustCount = quality.galaxyDustCount;

  // 1. Photorealistic Barred Logarithmic Spiral Milky Way Stars
  const { starGeo, starMat } = React.useMemo(() => {
    const rand = mulberry32(9901);
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const alphas = new Float32Array(starCount);

    const arms = 4;
    const diskRadius = 21.0;

    const cCore = new THREE.Color("#FFF4DC");    // Luminous warm galactic core
    const cGold = new THREE.Color("#D4A373");    // Warm K-giant bar/bulge
    const cArmBlue = new THREE.Color("#93C5FD"); // Young OB star-forming arms
    const cOuter = new THREE.Color("#64748B");   // Faint outer halo stars
    const cHii = new THREE.Color("#C98A9C");     // Subtle H-II emission knots
    const tmp = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const roll = rand();

      if (roll < 0.2) {
        // Central Elongated Galactic Bar & Warm Bulge
        const r = Math.pow(rand(), 1.9) * 4.4;
        const theta = rand() * Math.PI * 2;
        const xLocal = r * Math.cos(theta) * 1.45;
        const zLocal = r * Math.sin(theta) * 0.62;
        const barRot = 0.48; // ~27° Milky Way bar angle
        positions[i3] = xLocal * Math.cos(barRot) - zLocal * Math.sin(barRot);
        positions[i3 + 1] = (rand() + rand() - 1.0) * (1.25 - (r / 4.5) * 0.7);
        positions[i3 + 2] = xLocal * Math.sin(barRot) + zLocal * Math.cos(barRot);

        tmp.copy(cCore).lerp(cGold, Math.min(r / 3.8, 1));
        sizes[i] = 1.1 + rand() * 2.1;
        alphas[i] = 0.65 + rand() * 0.35;
      } else {
        // 4 Logarithmic Spiral Arms
        const u = Math.pow(rand(), 1.25);
        const r = 1.8 + u * (diskRadius - 1.8);
        const armIndex = i % arms;
        const baseAngle = (armIndex / arms) * Math.PI * 2;
        const windAngle = Math.log(r * 0.45 + 1.0) * 2.85;

        const armSpread = 0.55 + u * 2.3;
        const scatterX = (rand() + rand() - 1.0) * armSpread;
        const scatterZ = (rand() + rand() - 1.0) * armSpread;
        const scatterY = (rand() + rand() - 1.0) * (0.28 + (1 - u) * 0.52);

        const angle = baseAngle + windAngle;
        positions[i3] = Math.cos(angle) * r + scatterX;
        positions[i3 + 1] = scatterY;
        positions[i3 + 2] = Math.sin(angle) * r + scatterZ;

        const t = r / diskRadius;
        if (rand() < 0.035 && t > 0.25 && t < 0.78) {
          // Rare subtle H-II star-forming nebula knots
          tmp.copy(cHii);
          sizes[i] = 1.6 + rand() * 1.8;
        } else if (t < 0.34) {
          tmp.copy(cGold).lerp(cCore, 0.35).lerp(cArmBlue, t / 0.34);
          sizes[i] = 0.8 + Math.pow(rand(), 2.2) * 2.1;
        } else if (t < 0.78) {
          tmp.copy(cArmBlue).lerp(cCore, rand() * 0.35);
          sizes[i] = 0.75 + Math.pow(rand(), 2.4) * 2.0;
        } else {
          tmp.copy(cArmBlue).lerp(cOuter, (t - 0.78) / 0.22);
          sizes[i] = 0.65 + rand() * 1.3;
        }

        alphas[i] = (0.35 + rand() * 0.55) * (1.0 - t * 0.45);
      }

      colors[i3] = tmp.r;
      colors[i3 + 1] = tmp.g;
      colors[i3 + 2] = tmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: GALAXY_STAR_VERTEX,
      fragmentShader: GALAXY_STAR_FRAGMENT,
      uniforms: {
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { starGeo: geo, starMat: mat };
  }, [starCount]);

  // 2. Dark Absorbing Dust Lanes (Balanced & Ultra)
  const { dustGeo, dustMat } = React.useMemo(() => {
    if (dustCount <= 0) return { dustGeo: null, dustMat: null };
    const rand = mulberry32(4412);
    const positions = new Float32Array(dustCount * 3);
    const sizes = new Float32Array(dustCount);
    const alphas = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      const u = Math.pow(rand(), 1.15);
      const r = 2.6 + u * 15.5;
      const armIndex = i % 4;
      const baseAngle = (armIndex / 4) * Math.PI * 2;
      // Dust lanes trace the inner trailing edge of each spiral density wave
      const windAngle = Math.log(r * 0.45 + 1.0) * 2.85 - 0.14;
      const spread = 0.45 + u * 1.25;

      positions[i3] = Math.cos(baseAngle + windAngle) * r + (rand() - 0.5) * spread;
      positions[i3 + 1] = (rand() - 0.5) * 0.22;
      positions[i3 + 2] = Math.sin(baseAngle + windAngle) * r + (rand() - 0.5) * spread;

      sizes[i] = 10 + rand() * 20;
      alphas[i] = 0.28 + rand() * 0.32;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: DARK_DUST_VERTEX,
      fragmentShader: DARK_DUST_FRAGMENT,
      uniforms: {
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    return { dustGeo: geo, dustMat: mat };
  }, [dustCount]);

  React.useEffect(() => {
    return () => {
      starGeo.dispose();
      starMat.dispose();
      dustGeo?.dispose();
      dustMat?.dispose();
    };
  }, [starGeo, starMat, dustGeo, dustMat]);

  useFrame((_, delta) => {
    if (galaxyRef.current) {
      galaxyRef.current.rotation.y += Math.min(delta, 0.05) * 0.028;
    }
  });

  // Sol sits in the Orion Spur ~26,670 ly (~8.18 kpc) from Sgr A* (~53% of disk radius)
  const solGalacticPos: [number, number, number] = [9.2, 0.18, 6.4];

  return (
    <group>
      {/* Hidden Traversable Einstein-Rosen / Morris-Thorne Wormhole Anomalies */}
      <WormholeAnomaliesLayer
        wormholes={MILKY_WAY_WORMHOLES}
        onProximity={onAnomalyProximity}
        onEnterWormhole={onEnterWormhole}
      />

      <group ref={galaxyRef} rotation={[0.24, 0, -0.08]}>
      {/* Warm Galactic Core Glow (Balanced & Ultra) */}
      {quality.bloomLayers >= 1 && (
        <mesh>
          <sphereGeometry args={[2.3, 24, 24]} />
          <meshBasicMaterial
            color="#FFE4B5"
            transparent
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      {quality.bloomLayers >= 2 && (
        <mesh>
          <sphereGeometry args={[4.4, 24, 24]} />
          <meshBasicMaterial
            color="#D4A373"
            transparent
            opacity={0.07}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Dark Dust-Lane Contrast Layer */}
      {dustGeo && dustMat && <points geometry={dustGeo} material={dustMat} />}

      {/* Spiral Galaxy Star Population */}
      <points geometry={starGeo} material={starMat} />

      {/* Galactic Center Marker (Sgr A*) */}
      {!cinematicMode && (
        <Html position={[0, 1.4, 0]} center distanceFactor={34} zIndexRange={[8, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-full border border-white/15 bg-[#020308]/80 px-2.5 py-0.5 font-mono text-[9px] text-[#94A3B8] backdrop-blur-md">
            Sgr A* · Galactic Core
          </div>
        </Html>
      )}

      {/* Interactive Sol System — Orion Spur Marker */}
      <group position={solGalacticPos}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onJumpToLocalStars();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshBasicMaterial color="#FDE68A" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.56, 36]} />
          <meshBasicMaterial
            color="#D4A373"
            side={THREE.DoubleSide}
            transparent
            opacity={0.85}
          />
        </mesh>

        {!cinematicMode && (
          <Html position={[0, 1.05, 0]} center distanceFactor={32} zIndexRange={[12, 0]}>
            <button
              type="button"
              onClick={onJumpToLocalStars}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4A373] bg-[#04060C]/95 px-3 py-1 font-mono text-[10px] text-[#F1F5F9] shadow-[0_0_18px_rgba(212,163,115,0.3)] backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-[#D4A373] animate-pulse" />
              <span>Sol System — Orion Spur (~26,670 ly from Sgr A*)</span>
            </button>
          </Html>
        )}
      </group>
    </group>
    </group>
  );
}
