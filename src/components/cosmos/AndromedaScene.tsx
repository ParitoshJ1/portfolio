"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { QualityProfile } from "./qualityConfig";
import {
  ANDROMEDA_RETURN_WORMHOLE,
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

const M31_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (185.0 / max(-mvPos.z, 2.0));
    gl_PointSize = clamp(gl_PointSize, 0.9, 13.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const M31_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float core = exp(-dist * dist * 26.0);
    float halo = pow(1.0 - dist * 2.0, 2.4) * 0.45;
    gl_FragColor = vec4(vColor, (core + halo) * vAlpha);
  }
`;

interface AndromedaSceneProps {
  quality: QualityProfile;
  cinematicMode: boolean;
  onProximity: (info: AnomalyProximityInfo) => void;
  onReturnToMilkyWay: (wh: WormholeNode) => void;
}

export function AndromedaScene({
  quality,
  cinematicMode,
  onProximity,
  onReturnToMilkyWay,
}: AndromedaSceneProps) {
  const galaxyRef = React.useRef<THREE.Group>(null);
  const starCount = quality.galaxyStarCount;

  // Andromeda (M31): Grand-design tilted 2-arm tight logarithmic spiral (~220,000 ly span,
  // massive bright creamy-amber bulge, icy pale-blue outer star-forming rings, satellite M110)
  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(31313);
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const alphas = new Float32Array(starCount);

    const diskRadius = 25.0;
    const cCore = new THREE.Color("#FFF7E6");
    const cBulge = new THREE.Color("#E2B88C");
    const cRingBlue = new THREE.Color("#A5C8FF");
    const cVioletTint = new THREE.Color("#94A3D8");
    const tmp = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const roll = rand();

      if (roll < 0.28) {
        // Dense luminous double-nucleus elliptical core bulge
        const r = Math.pow(rand(), 2.2) * 5.6;
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        positions[i3] = r * Math.sin(phi) * Math.cos(theta) * 1.2;
        positions[i3 + 1] = r * Math.cos(phi) * 0.62;
        positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 1.05;

        tmp.copy(cCore).lerp(cBulge, Math.min(r / 4.8, 1));
        sizes[i] = 1.2 + rand() * 2.2;
        alphas[i] = 0.62 + rand() * 0.35;
      } else if (roll < 0.94) {
        // Tightly wound 2-arm grand spiral + prominent star-forming ring at 10 kpc
        const u = Math.pow(rand(), 1.15);
        const r = 2.8 + u * (diskRadius - 2.8);
        const arm = i % 2;
        const baseAngle = arm * Math.PI;
        const wind = Math.log(r * 0.4 + 1.0) * 4.4;
        const spread = 0.6 + u * 2.4;

        positions[i3] = Math.cos(baseAngle + wind) * r + (rand() + rand() - 1) * spread;
        positions[i3 + 1] = (rand() + rand() - 1) * (0.25 + (1 - u) * 0.45);
        positions[i3 + 2] = Math.sin(baseAngle + wind) * r + (rand() + rand() - 1) * spread;

        const t = r / diskRadius;
        if (t < 0.4) {
          tmp.copy(cBulge).lerp(cRingBlue, t / 0.4);
        } else {
          tmp.copy(cRingBlue).lerp(cVioletTint, (t - 0.4) / 0.6);
        }
        sizes[i] = 0.75 + Math.pow(rand(), 2.2) * 2.0;
        alphas[i] = (0.32 + rand() * 0.52) * (1.0 - t * 0.42);
      } else {
        // Companion dwarf elliptical galaxy M110 hovering beside M31!
        const r = Math.pow(rand(), 1.9) * 2.6;
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        positions[i3] = -14.5 + r * Math.sin(phi) * Math.cos(theta) * 1.3;
        positions[i3 + 1] = 6.2 + r * Math.cos(phi) * 0.7;
        positions[i3 + 2] = -9.0 + r * Math.sin(phi) * Math.sin(theta);
        tmp.copy(cCore).lerp(cBulge, 0.5);
        sizes[i] = 0.8 + rand() * 1.5;
        alphas[i] = 0.55;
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
      vertexShader: M31_VERTEX,
      fragmentShader: M31_FRAGMENT,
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
  }, [starCount]);

  React.useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (galaxyRef.current) {
      galaxyRef.current.rotation.y -= Math.min(delta, 0.05) * 0.022;
    }
  });

  const returnList = React.useMemo(() => [ANDROMEDA_RETURN_WORMHOLE], []);

  return (
    <group>
      {/* Tilted M31 Disk (authentic steep inclination) */}
      <group ref={galaxyRef} rotation={[0.56, 0.25, -0.32]}>
        {quality.bloomLayers >= 1 && (
          <mesh>
            <sphereGeometry args={[3.1, 24, 24]} />
            <meshBasicMaterial
              color="#FFF0D1"
              transparent
              opacity={0.2}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}
        <points geometry={geometry} material={material} />
      </group>

      {/* Distant Beacon Looking Back Across 2.537 Million Light-Years to Milky Way */}
      <group position={[-28, 12, -32]}>
        <mesh>
          <sphereGeometry args={[0.35, 16, 16]} />
          <meshBasicMaterial color="#D4A373" />
        </mesh>
        {!cinematicMode && (
          <Html position={[0, 1.2, 0]} center distanceFactor={42}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-[#D4A373]/40 bg-[#020308]/85 px-3 py-1 font-mono text-[9.5px] text-[#D4A373] backdrop-blur-md">
              ← Milky Way Galaxy (Home · 2.537 Mly away)
            </div>
          </Html>
        )}
      </group>

      {/* M31 Core Label */}
      {!cinematicMode && (
        <Html position={[0, 2.2, 0]} center distanceFactor={36}>
          <div className="pointer-events-none whitespace-nowrap rounded-full border border-white/15 bg-[#020308]/85 px-3 py-1 font-mono text-[9.5px] text-[#F1F5F9] backdrop-blur-md">
            M31 · Andromeda Core (~1 Trillion Stars)
          </div>
        </Html>
      )}

      {/* Return Wormhole Back to Milky Way */}
      <WormholeAnomaliesLayer
        wormholes={returnList}
        onProximity={onProximity}
        onEnterWormhole={onReturnToMilkyWay}
      />

      {!cinematicMode && (
        <Html
          position={[
            ANDROMEDA_RETURN_WORMHOLE.position[0],
            ANDROMEDA_RETURN_WORMHOLE.position[1] + 1.6,
            ANDROMEDA_RETURN_WORMHOLE.position[2],
          ]}
          center
          distanceFactor={32}
        >
          <button
            type="button"
            onClick={() => onReturnToMilkyWay(ANDROMEDA_RETURN_WORMHOLE)}
            className="whitespace-nowrap rounded-full border border-[#D4A373] bg-[#04060C]/95 px-3 py-1 font-mono text-[9.5px] text-[#F1F5F9] shadow-lg backdrop-blur-md hover:bg-[#D4A373] hover:text-[#020308] cursor-pointer"
          >
            Return Wormhole → Milky Way
          </button>
        </Html>
      )}
    </group>
  );
}
