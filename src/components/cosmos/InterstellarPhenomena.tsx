"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  INTERSTELLAR_PHENOMENA,
  type InterstellarPhenomenonMeta,
} from "@/data/cosmosPhenomena";
import type { QualityProfile } from "./qualityConfig";

// Multi-layered volumetric-style GLSL supernova shockwave filament shader
const SUPERNOVA_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SUPERNOVA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - abs(dot(n, v)), 1.7);

    float fil1 = noise3(vLocalPos * 5.2 + vec3(uTime * 0.08, -uTime * 0.05, 0.0));
    float fil2 = noise3(vLocalPos * 11.0 - vec3(0.0, uTime * 0.09, uTime * 0.06));
    float web = smoothstep(0.36, 0.82, fil1 * 0.6 + fil2 * 0.4);

    // Ionized H-alpha crimson, O-III teal-cyan, and inner synchrotron blue
    vec3 hAlpha = vec3(0.95, 0.24, 0.22);
    vec3 oIII = vec3(0.18, 0.82, 0.85);
    vec3 synchBlue = vec3(0.45, 0.68, 1.0);

    vec3 col = mix(oIII, hAlpha, smoothstep(0.35, 0.72, fil1));
    col = mix(synchBlue, col, clamp(fresnel * 1.25, 0.0, 1.0));

    float alpha = (0.14 + fresnel * 0.68) * web;
    gl_FragColor = vec4(col * 1.15, alpha);
  }
`;

interface InterstellarPhenomenaProps {
  quality: QualityProfile;
  selectedPhenomenon: InterstellarPhenomenonMeta | null;
  onSelectPhenomenon: (meta: InterstellarPhenomenonMeta) => void;
  novaTriggerCount: number;
  onPulsarBeat?: (intensity: number) => void;
  onNovaFluxUpdate?: (flux: number) => void;
  cinematicMode: boolean;
}

export function InterstellarPhenomena({
  quality,
  selectedPhenomenon,
  onSelectPhenomenon,
  novaTriggerCount,
  onPulsarBeat,
  onNovaFluxUpdate,
  cinematicMode,
}: InterstellarPhenomenaProps) {
  const pulsarSpinRef = React.useRef<THREE.Group>(null);
  const binaryOrbitRef = React.useRef<THREE.Group>(null);
  const novaShellRef = React.useRef<THREE.Mesh>(null);
  const novaFlashLightRef = React.useRef<THREE.Mesh>(null);
  const novaAgeRef = React.useRef<number>(99);
  const lastReportRef = React.useRef<number>(0);

  const snMeta = INTERSTELLAR_PHENOMENA[0];
  const novaMeta = INTERSTELLAR_PHENOMENA[1];

  const snMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUPERNOVA_VERTEX,
        fragmentShader: SUPERNOVA_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  React.useEffect(() => {
    return () => {
      snMat.dispose();
    };
  }, [snMat]);

  // Trigger a fresh thermonuclear runaway nova outburst whenever the user clicks the button!
  React.useEffect(() => {
    if (novaTriggerCount > 0) {
      novaAgeRef.current = 0;
    }
  }, [novaTriggerCount]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    snMat.uniforms.uTime.value = t;

    // 1. Rapidly spinning Pulsar with tilted lighthouse beams
    if (pulsarSpinRef.current) {
      pulsarSpinRef.current.rotation.y += dt * 7.5;
    }

    // 2. Binary donor + white dwarf orbit & periodic/manual Classical Nova outburst
    if (binaryOrbitRef.current) {
      binaryOrbitRef.current.rotation.y += dt * 0.85;
    }

    novaAgeRef.current += dt;
    // Periodic auto-outburst every 18 seconds if idle
    if (novaAgeRef.current > 18) {
      novaAgeRef.current = 0;
    }

    const age = novaAgeRef.current;
    // Fast rise (0..0.35s) + exponential fade over ~5.5 seconds
    const novaIntensity =
      age < 0.35
        ? age / 0.35
        : age < 6.0
        ? Math.exp(-(age - 0.35) * 0.72)
        : 0;

    if (novaShellRef.current) {
      const mat = novaShellRef.current.material as THREE.MeshBasicMaterial;
      if (novaIntensity > 0.01) {
        novaShellRef.current.visible = true;
        const shellR = 0.4 + age * 1.15;
        novaShellRef.current.scale.setScalar(shellR);
        mat.opacity = novaIntensity * 0.55;
      } else {
        novaShellRef.current.visible = false;
      }
    }

    if (novaFlashLightRef.current) {
      const mat = novaFlashLightRef.current.material as THREE.MeshBasicMaterial;
      novaFlashLightRef.current.scale.setScalar(0.5 + novaIntensity * 1.8);
      mat.opacity = 0.12 + novaIntensity * 0.75;
    }

    // Throttled telemetry callbacks (~10 Hz)
    if (t - lastReportRef.current > 0.1) {
      lastReportRef.current = t;
      const beat = Math.pow(Math.max(0, Math.sin(t * 7.5)), 8);
      onPulsarBeat?.(beat);
      onNovaFluxUpdate?.(novaIntensity);
    }
  });

  const segs = Math.max(20, quality.sphereSegments - 8);

  return (
    <group>
      {/* =================================================================== */}
      {/* 1 & 2. CORE-COLLAPSE SUPERNOVA REMNANT + SPINNING PULSAR            */}
      {/* =================================================================== */}
      <group
        position={snMeta.position}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPhenomenon(snMeta);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        {/* Outer H-alpha / O-III Filament Shockwave Shell */}
        <mesh material={snMat}>
          <icosahedronGeometry args={[3.1, quality.id === "lite" ? 2 : 3]} />
        </mesh>

        {/* Inner Synchrotron Wind Nebula Shell */}
        <mesh material={snMat} scale={0.62} rotation={[0.8, 0.5, 0.4]}>
          <icosahedronGeometry args={[2.4, 2]} />
        </mesh>

        {/* Spinning Magnetized Neutron Star Pulsar Core + Twin Relativistic Lighthouse Jets */}
        <group ref={pulsarSpinRef}>
          <mesh>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshBasicMaterial color="#F0F9FF" />
          </mesh>
          {/* Tilted magnetic dipole axis (38° misalignment creates lighthouse sweep!) */}
          <group rotation={[THREE.MathUtils.degToRad(38), 0, 0]}>
            <mesh position={[0, 3.1, 0]}>
              <coneGeometry args={[0.38, 6.2, 14, 1, true]} />
              <meshBasicMaterial
                color="#93C5FD"
                transparent
                opacity={0.42}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, -3.1, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.38, 6.2, 14, 1, true]} />
              <meshBasicMaterial
                color="#93C5FD"
                transparent
                opacity={0.42}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>

        {!cinematicMode && (
          <Html position={[0, 3.7, 0]} center distanceFactor={28}>
            <button
              type="button"
              onClick={() => onSelectPhenomenon(snMeta)}
              className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] backdrop-blur-md transition-colors cursor-pointer ${
                selectedPhenomenon?.id === snMeta.id
                  ? "border-[#D4A373] bg-[#04060C]/95 text-[#F1F5F9]"
                  : "border-[#93C5FD]/40 bg-[#020308]/80 text-[#93C5FD] hover:border-[#D4A373] hover:text-[#F1F5F9]"
              }`}
            >
              Crab Supernova &amp; Pulsar
            </button>
          </Html>
        )}
      </group>

      {/* =================================================================== */}
      {/* 3. CLASSICAL NOVA / BINARY ACCRETION FLARE EVENT                    */}
      {/* =================================================================== */}
      <group
        position={novaMeta.position}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPhenomenon(novaMeta);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <group ref={binaryOrbitRef}>
          {/* Red Giant Donor Star */}
          <mesh position={[-1.25, 0, 0]}>
            <sphereGeometry args={[0.92, segs, segs]} />
            <meshBasicMaterial color="#EA580C" />
          </mesh>
          <mesh position={[-1.25, 0, 0]}>
            <sphereGeometry args={[1.15, 20, 20]} />
            <meshBasicMaterial
              color="#F59E0B"
              transparent
              opacity={0.18}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          {/* Luminous Roche-Lobe Accretion Stream Bridge */}
          <mesh position={[-0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.24, 1.75, 10, 1, true]} />
            <meshBasicMaterial
              color="#FDE68A"
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          {/* Accreting White Dwarf + Glowing Accretion Disk */}
          <group position={[1.05, 0, 0]}>
            <mesh>
              <sphereGeometry args={[0.2, 16, 16]} />
              <meshBasicMaterial color="#F0F9FF" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.3, 0.85, 36]} />
              <meshBasicMaterial
                color="#93C5FD"
                side={THREE.DoubleSide}
                transparent
                opacity={0.48}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Nova Flash Core Glow */}
            <mesh ref={novaFlashLightRef}>
              <sphereGeometry args={[0.55, 20, 20]} />
              <meshBasicMaterial
                color="#E0F2FE"
                transparent
                opacity={0.15}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Expanding Thermonuclear Runaway Nova Shell */}
            <mesh ref={novaShellRef} visible={false}>
              <sphereGeometry args={[1, 28, 28]} />
              <meshBasicMaterial
                color="#BAE6FD"
                transparent
                opacity={0.5}
                wireframe={quality.id === "lite"}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>

        {!cinematicMode && (
          <Html position={[0, 2.3, 0]} center distanceFactor={28}>
            <button
              type="button"
              onClick={() => onSelectPhenomenon(novaMeta)}
              className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] backdrop-blur-md transition-colors cursor-pointer ${
                selectedPhenomenon?.id === novaMeta.id
                  ? "border-[#D4A373] bg-[#04060C]/95 text-[#F1F5F9]"
                  : "border-[#D4A373]/45 bg-[#020308]/80 text-[#D4A373] hover:text-[#F1F5F9]"
              }`}
            >
              Classical Nova Binary
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}
