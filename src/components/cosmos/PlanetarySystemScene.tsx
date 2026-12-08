"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { planetaryBodies, type PlanetTelemetry } from "@/data/cosmos";

const STAR_CORONA_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_CORONA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = max(dot(vNormal, vViewDir), 0.0);
    float pulse = 0.92 + 0.08 * sin(uTime * 2.2);
    float fresnel = pow(1.0 - ndotv, 2.2);
    vec3 core = vec3(1.0, 0.94, 0.78);
    vec3 rim = vec3(0.96, 0.62, 0.04);
    vec3 color = mix(core, rim, fresnel) * pulse;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const PLANET_SURFACE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  void main() {
    vPosition = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLANET_SURFACE_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uRimColor;
  uniform float uBands;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  void main() {
    vec3 n = normalize(vNormal);
    // Light emanates from origin (central star) in world/approx view frame
    float band = 0.5 + 0.5 * sin(vPosition.y * uBands + sin(vPosition.x * 3.0 + uTime * 0.25) * 0.8);
    vec3 base = mix(uColorA, uColorB, band);

    // Subtle day/night hemisphere shading + atmospheric Fresnel rim
    float diffuse = 0.42 + 0.58 * max(dot(n, normalize(vec3(0.5, 0.4, 0.8))), 0.0);
    float fresnel = pow(1.0 - max(dot(n, vViewDir), 0.0), 3.0);

    vec3 finalCol = base * diffuse + uRimColor * fresnel * 0.75;
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function getPlanetShaderPalette(type: PlanetTelemetry["visualType"]) {
  switch (type) {
    case "volcanic":
      return {
        colorA: new THREE.Color("#291512"),
        colorB: new THREE.Color("#EA580C"),
        rim: new THREE.Color("#F59E0B"),
        bands: 9.0,
      };
    case "oceanic":
      return {
        colorA: new THREE.Color("#0C4A6E"),
        colorB: new THREE.Color("#38BDF8"),
        rim: new THREE.Color("#7DD3FC"),
        bands: 5.0,
      };
    case "gas-giant":
      return {
        colorA: new THREE.Color("#78350F"),
        colorB: new THREE.Color("#FCD34D"),
        rim: new THREE.Color("#F59E0B"),
        bands: 14.0,
      };
    case "ice":
      return {
        colorA: new THREE.Color("#1E3A8A"),
        colorB: new THREE.Color("#BAE6FD"),
        rim: new THREE.Color("#7DD3FC"),
        bands: 6.5,
      };
  }
}

interface OrbitingPlanetProps {
  planet: PlanetTelemetry;
  isSelected: boolean;
  cinematicMode: boolean;
  onSelect: (planet: PlanetTelemetry) => void;
}

function OrbitingPlanet({
  planet,
  isSelected,
  cinematicMode,
  onSelect,
}: OrbitingPlanetProps) {
  const orbitGroupRef = React.useRef<THREE.Group>(null);
  const meshRef = React.useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = React.useState(false);

  const surfaceMat = React.useMemo(() => {
    const p = getPlanetShaderPalette(planet.visualType);
    return new THREE.ShaderMaterial({
      vertexShader: PLANET_SURFACE_VERTEX,
      fragmentShader: PLANET_SURFACE_FRAGMENT,
      uniforms: {
        uColorA: { value: p.colorA },
        uColorB: { value: p.colorB },
        uRimColor: { value: p.rim },
        uBands: { value: p.bands },
        uTime: { value: 0 },
      },
    });
  }, [planet.visualType]);

  React.useEffect(() => {
    return () => {
      surfaceMat.dispose();
    };
  }, [surfaceMat]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    surfaceMat.uniforms.uTime.value = t;

    const angle = planet.initialAngle + t * planet.orbitSpeed * 0.42;
    if (orbitGroupRef.current) {
      orbitGroupRef.current.position.set(
        Math.cos(angle) * planet.orbitRadius,
        0,
        Math.sin(angle) * planet.orbitRadius
      );
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.45;
    }
  });

  return (
    <group>
      {/* Orbital Trajectory Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[planet.orbitRadius, 0.015, 8, 128]} />
        <meshBasicMaterial
          color={isSelected || hovered ? planet.accentHex : "#94A3B8"}
          transparent
          opacity={isSelected || hovered ? 0.65 : 0.2}
        />
      </mesh>

      {/* Moving Planet Group */}
      <group ref={orbitGroupRef}>
        <group rotation={[planet.tilt, 0, 0]}>
          <mesh
            ref={meshRef}
            material={surfaceMat}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(planet);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHovered(false);
              document.body.style.cursor = "auto";
            }}
          >
            <sphereGeometry args={[planet.planetRadius, 36, 36]} />
          </mesh>

          {/* Gas Giant Rings */}
          {planet.hasRings && (
            <group rotation={[Math.PI / 2, 0, 0]}>
              <mesh>
                <ringGeometry
                  args={[planet.planetRadius * 1.38, planet.planetRadius * 2.18, 80]}
                />
                <meshBasicMaterial
                  color="#FCD34D"
                  side={THREE.DoubleSide}
                  transparent
                  opacity={0.34}
                  depthWrite={false}
                />
              </mesh>
              <mesh>
                <ringGeometry
                  args={[planet.planetRadius * 2.26, planet.planetRadius * 2.55, 80]}
                />
                <meshBasicMaterial
                  color="#7DD3FC"
                  side={THREE.DoubleSide}
                  transparent
                  opacity={0.2}
                  depthWrite={false}
                />
              </mesh>
            </group>
          )}
        </group>

        {/* Interactive Telemetry Pin (hidden in Cinematic Mode) */}
        {!cinematicMode && (
          <Html
            position={[0, planet.planetRadius + 0.55, 0]}
            center
            distanceFactor={16}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={() => onSelect(planet)}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wide backdrop-blur-md transition-all cursor-pointer ${
                isSelected
                  ? "border-accent bg-[#081020]/95 text-primary shadow-[0_0_16px_rgba(125,211,252,0.45)]"
                  : "border-white/15 bg-[#03050A]/75 text-secondary hover:border-accent/60 hover:text-primary"
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: planet.accentHex }}
              />
              <span>{planet.name}</span>
              <span className="text-[9px] text-secondary/80">{planet.distanceLabel}</span>
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}

interface PlanetarySystemSceneProps {
  selectedPlanet: PlanetTelemetry | null;
  onSelectPlanet: (planet: PlanetTelemetry) => void;
  cinematicMode: boolean;
}

export function PlanetarySystemScene({
  selectedPlanet,
  onSelectPlanet,
  cinematicMode,
}: PlanetarySystemSceneProps) {
  const starMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: STAR_CORONA_VERTEX,
        fragmentShader: STAR_CORONA_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
        },
      }),
    []
  );

  React.useEffect(() => {
    return () => {
      starMat.dispose();
    };
  }, [starMat]);

  useFrame((state) => {
    starMat.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <group>
      {/* Central Luminous Star */}
      <mesh material={starMat}>
        <sphereGeometry args={[1.45, 40, 40]} />
      </mesh>

      {/* Outer Volumetric Corona Glow */}
      <mesh>
        <sphereGeometry args={[2.05, 32, 32]} />
        <meshBasicMaterial
          color="#F59E0B"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[2.65, 24, 24]} />
        <meshBasicMaterial
          color="#FDE68A"
          transparent
          opacity={0.06}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <pointLight position={[0, 0, 0]} intensity={2.4} color="#FDE68A" distance={45} />
      <ambientLight intensity={0.3} color="#7DD3FC" />

      {/* 4 Orbiting Procedural Worlds */}
      {planetaryBodies.map((planet) => (
        <OrbitingPlanet
          key={planet.id}
          planet={planet}
          isSelected={selectedPlanet?.id === planet.id}
          cinematicMode={cinematicMode}
          onSelect={onSelectPlanet}
        />
      ))}
    </group>
  );
}
