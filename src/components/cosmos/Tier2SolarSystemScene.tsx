"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  SOLAR_SYSTEM_PLANETS,
  type SolarPlanetSpec,
} from "@/data/cosmosCatalog";
import type { QualityProfile } from "./qualityConfig";
import { SolarSystemExtras } from "./SolarSystemExtras";

// Solar photosphere with quadratic limb darkening & animated granulation
const SUN_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SUN_FRAGMENT = /* glsl */ `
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
    float n000 = hash31(i + vec3(0,0,0));
    float n100 = hash31(i + vec3(1,0,0));
    float n010 = hash31(i + vec3(0,1,0));
    float n110 = hash31(i + vec3(1,1,0));
    float n001 = hash31(i + vec3(0,0,1));
    float n101 = hash31(i + vec3(1,0,1));
    float n011 = hash31(i + vec3(0,1,1));
    float n111 = hash31(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    float mu = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    // Physical solar quadratic limb darkening
    float limb = 1.0 - 0.45 * (1.0 - mu) - 0.24 * pow(1.0 - mu, 2.0);
    float gran = noise3(vLocalPos * 9.5 + vec3(uTime * 0.16, -uTime * 0.11, uTime * 0.09)) * 0.65
               + noise3(vLocalPos * 22.0 - vec3(uTime * 0.2)) * 0.35;

    vec3 hotCore = vec3(1.55, 1.44, 1.18);
    vec3 warmEdge = vec3(1.15, 0.56, 0.12);
    vec3 col = mix(warmEdge, hotCore, clamp(limb * (0.85 + gran * 0.3), 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Planet shader with exact heliocentric single-source illumination (true pitch-black night side)
const SOLAR_PLANET_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SOLAR_PLANET_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uRimColor;
  uniform float uBandFreq;
  uniform float uEnableRim;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vec3 n = normalize(vWorldNormal);
    // Exact direction from this planet fragment toward the Sun at origin (0,0,0)
    vec3 sunDir = normalize(-vWorldPos);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    float lat = vLocalPos.y;
    float swirl = sin(vLocalPos.x * 5.0 + vLocalPos.z * 5.0) * 0.15;
    float band = 0.5 + 0.5 * sin(lat * uBandFreq + swirl);
    vec3 albedo = mix(uColorA, uColorB, band);

    // Harsh single-source solar lighting: near-zero ambient on night side
    float ndotl = dot(n, sunDir);
    float diffuse = max(ndotl, 0.0);

    // Subtle atmospheric Fresnel scattering strictly on the sunlit limb
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.4);
    float rimLight = fresnel * smoothstep(-0.15, 0.35, ndotl) * uEnableRim;

    vec3 col = albedo * (diffuse * 1.25 + 0.014) + uRimColor * rimLight * 0.55;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SATURN_RING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SATURN_RING_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    // RingGeometry UV maps radially via distance from center
    vec2 centered = vUv - vec2(0.5);
    float r = length(centered) * 2.0; // normalized [0..1]
    // Multi-band optical depth + Cassini Division gap
    float cassini = 1.0 - smoothstep(0.68, 0.71, r) * (1.0 - smoothstep(0.75, 0.78, r));
    float bands = 0.65 + 0.35 * sin(r * 65.0) * cos(r * 19.0);
    float edgeFade = smoothstep(0.38, 0.44, r) * (1.0 - smoothstep(0.95, 1.0, r));
    vec3 col = mix(vec3(0.52, 0.45, 0.35), vec3(0.86, 0.79, 0.64), bands);
    float alpha = edgeFade * cassini * (0.38 + bands * 0.34);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Compute 3D heliocentric Keplerian position along an inclined elliptical orbit */
function computeKeplerPosition(
  planet: SolarPlanetSpec,
  simDays: number,
  out: THREE.Vector3
) {
  const meanAnomaly =
    planet.initialAnomaly + (simDays / planet.periodDays) * Math.PI * 2;
  const e = planet.eccentricity;
  // Two Newton-Raphson steps solve Kepler's equation M = E - e sin(E) accurately for all planets
  let E = meanAnomaly + e * Math.sin(meanAnomaly);
  E = E - (E - e * Math.sin(E) - meanAnomaly) / (1 - e * Math.cos(E));

  const a = planet.sceneSemiMajor;
  const b = a * Math.sqrt(1 - e * e);
  const xOrb = a * (Math.cos(E) - e);
  const zOrb = b * Math.sin(E);

  const incRad = THREE.MathUtils.degToRad(planet.inclinationDeg);
  const y = zOrb * Math.sin(incRad);
  const z = zOrb * Math.cos(incRad);

  out.set(xOrb, y, z);
}

interface OrbitingSolarPlanetProps {
  planet: SolarPlanetSpec;
  simDaysRef: React.MutableRefObject<number>;
  quality: QualityProfile;
  isSelected: boolean;
  cinematicMode: boolean;
  onSelect: (planet: SolarPlanetSpec) => void;
  lockedTargetRef: React.MutableRefObject<THREE.Vector3>;
}

function OrbitingSolarPlanet({
  planet,
  simDaysRef,
  quality,
  isSelected,
  cinematicMode,
  onSelect,
  lockedTargetRef,
}: OrbitingSolarPlanetProps) {
  const groupRef = React.useRef<THREE.Group>(null);
  const spinRef = React.useRef<THREE.Mesh>(null);
  const posVec = React.useMemo(() => new THREE.Vector3(), []);

  // Precompute exact elliptical inclined orbit curve points
  const orbitLineGeo = React.useMemo(() => {
    const segs = 128;
    const pts: number[] = [];
    const e = planet.eccentricity;
    const a = planet.sceneSemiMajor;
    const b = a * Math.sqrt(1 - e * e);
    const incRad = THREE.MathUtils.degToRad(planet.inclinationDeg);

    for (let i = 0; i <= segs; i++) {
      const E = (i / segs) * Math.PI * 2;
      const x = a * (Math.cos(E) - e);
      const zOrb = b * Math.sin(E);
      pts.push(x, zOrb * Math.sin(incRad), zOrb * Math.cos(incRad));
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [planet]);

  const planetMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SOLAR_PLANET_VERTEX,
        fragmentShader: SOLAR_PLANET_FRAGMENT,
        uniforms: {
          uColorA: { value: new THREE.Color(planet.colorA) },
          uColorB: { value: new THREE.Color(planet.colorB) },
          uRimColor: { value: new THREE.Color(planet.rimColor) },
          uBandFreq: { value: planet.bandFreq },
          uEnableRim: { value: 1.0 },
        },
      }),
    [planet]
  );

  const ringMat = React.useMemo(
    () =>
      planet.hasRings
        ? new THREE.ShaderMaterial({
            vertexShader: SATURN_RING_VERTEX,
            fragmentShader: SATURN_RING_FRAGMENT,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        : null,
    [planet.hasRings]
  );

  React.useEffect(() => {
    planetMat.uniforms.uEnableRim.value = quality.enableRimShaders ? 1.0 : 0.0;
  }, [quality.enableRimShaders, planetMat]);

  React.useEffect(() => {
    return () => {
      orbitLineGeo.dispose();
      planetMat.dispose();
      ringMat?.dispose();
    };
  }, [orbitLineGeo, planetMat, ringMat]);

  const orbitLineObj = React.useMemo(() => {
    const mat = new THREE.LineBasicMaterial({
      color: isSelected ? "#D4A373" : "#64748B",
      transparent: true,
      opacity: isSelected ? 0.55 : 0.18,
    });
    return new THREE.Line(orbitLineGeo, mat);
  }, [orbitLineGeo, isSelected]);

  React.useEffect(() => {
    return () => {
      (orbitLineObj.material as THREE.Material).dispose();
    };
  }, [orbitLineObj]);

  useFrame((_, delta) => {
    computeKeplerPosition(planet, simDaysRef.current, posVec);
    if (groupRef.current) {
      groupRef.current.position.copy(posVec);
    }
    if (isSelected) {
      lockedTargetRef.current.copy(posVec);
    }
    if (spinRef.current) {
      spinRef.current.rotation.y += Math.min(delta, 0.05) * 0.35;
    }
  });

  return (
    <group>
      {/* Elliptical Keplerian Trajectory Line */}
      <primitive object={orbitLineObj} />

      {/* Moving Planet */}
      <group ref={groupRef}>
        <group rotation={[0, 0, THREE.MathUtils.degToRad(-planet.axialTiltDeg)]}>
          <mesh
            ref={spinRef}
            material={planetMat}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(planet);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
            }}
          >
            <sphereGeometry
              args={[
                planet.sceneRadius,
                Math.max(20, quality.sphereSegments - 8),
                Math.max(20, quality.sphereSegments - 8),
              ]}
            />
          </mesh>

          {/* Saturn's Multi-Band Translucent Rings */}
          {planet.hasRings && ringMat && (
            <mesh rotation={[Math.PI / 2, 0, 0]} material={ringMat}>
              <ringGeometry
                args={[planet.sceneRadius * 1.32, planet.sceneRadius * 2.55, 84]}
              />
            </mesh>
          )}
        </group>

        {!cinematicMode && (
          <Html
            position={[0, planet.sceneRadius + 0.55, 0]}
            center
            distanceFactor={28}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={() => onSelect(planet)}
              className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9.5px] transition-colors cursor-pointer backdrop-blur-md ${
                isSelected
                  ? "border-[#D4A373] bg-[#04060C]/95 text-[#F1F5F9]"
                  : "border-white/15 bg-[#020308]/75 text-[#94A3B8] hover:border-white/40 hover:text-[#F1F5F9]"
              }`}
            >
              {planet.name}
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}

interface Tier2SolarSystemSceneProps {
  quality: QualityProfile;
  daysPerSecond: number;
  selectedPlanet: SolarPlanetSpec | null;
  onSelectPlanet: (planet: SolarPlanetSpec | null) => void;
  lockedTargetRef: React.MutableRefObject<THREE.Vector3>;
  cinematicMode: boolean;
}

export function Tier2SolarSystemScene({
  quality,
  daysPerSecond,
  selectedPlanet,
  onSelectPlanet,
  lockedTargetRef,
  cinematicMode,
}: Tier2SolarSystemSceneProps) {
  const simDaysRef = React.useRef(0);

  const sunMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_VERTEX,
        fragmentShader: SUN_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
        },
      }),
    []
  );

  React.useEffect(() => {
    return () => {
      sunMat.dispose();
    };
  }, [sunMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    sunMat.uniforms.uTime.value = state.clock.getElapsedTime();
    simDaysRef.current += dt * daysPerSecond;

    if (!selectedPlanet) {
      lockedTargetRef.current.set(0, 0, 0);
    }
  });

  return (
    <group>
      {/* Glowing Solar Photosphere */}
      <mesh
        material={sunMat}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPlanet(null);
        }}
      >
        <sphereGeometry
          args={[2.15, quality.sphereSegments, quality.sphereSegments]}
        />
      </mesh>

      {/* Selective / Full HDR Solar Corona Layers based on Graphics Quality */}
      {quality.bloomLayers >= 1 && (
        <mesh>
          <sphereGeometry args={[2.75, 32, 32]} />
          <meshBasicMaterial
            color="#F59E0B"
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      {quality.bloomLayers >= 2 && (
        <mesh>
          <sphereGeometry args={[3.7, 24, 24]} />
          <meshBasicMaterial
            color="#FDE68A"
            transparent
            opacity={0.07}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Harsh single-source solar illumination */}
      <pointLight position={[0, 0, 0]} intensity={2.6} distance={160} decay={0} color="#FFF6E5" />

      {/* All 8 Keplerian Planets */}
      {SOLAR_SYSTEM_PLANETS.map((planet) => (
        <OrbitingSolarPlanet
          key={planet.id}
          planet={planet}
          simDaysRef={simDaysRef}
          quality={quality}
          isSelected={selectedPlanet?.id === planet.id}
          cinematicMode={cinematicMode}
          onSelect={onSelectPlanet}
          lockedTargetRef={lockedTargetRef}
        />
      ))}

      {/* Main Asteroid Belt (Ceres, Vesta, Bennu), Kuiper Belt (Pluto-Charon), & Dual-Tail Comet */}
      <SolarSystemExtras
        quality={quality}
        simDaysRef={simDaysRef}
        selectedPlanet={selectedPlanet}
        onSelectPlanet={onSelectPlanet}
        lockedTargetRef={lockedTargetRef}
        cinematicMode={cinematicMode}
      />
    </group>
  );
}
