"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { QualityProfile } from "./qualityConfig";
import {
  LiveSatellitesLayer,
  type SatelliteSubToggles,
  type SelectedSatelliteInfo,
} from "./LiveSatellitesLayer";

const SUN_DIR = new THREE.Vector3(1.0, 0.2, 0.52).normalize();

const EARTH_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  void main() {
    vLocalPos = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mvPos = viewMatrix * worldPos;
    vNormal = normalize(normalMatrix * normal);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const EARTH_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uTime;
  uniform float uDetail;
  uniform float uEnableRim;

  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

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

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);
    return mix(nxy0, nxy1, f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise3(p);
      p = p * 2.08 + vec3(1.7, 9.2, 4.3);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sun = normalize(uSunDir);
    vec3 view = normalize(vViewDir);

    // Continental & climate fbm
    float cont = fbm(vLocalPos * 2.85);
    float detail = uDetail > 0.5 ? noise3(vLocalPos * 14.0) : 0.5;
    float landMask = smoothstep(0.505, 0.545, cont);
    float polarMask = smoothstep(0.76, 0.9, abs(vLocalPos.y) + (cont - 0.5) * 0.14);

    // Realistic muted NASA Blue Marble albedo
    vec3 deepOcean = vec3(0.015, 0.065, 0.145);
    vec3 coastalOcean = vec3(0.03, 0.13, 0.24);
    vec3 oceanCol = mix(deepOcean, coastalOcean, smoothstep(0.36, 0.51, cont));

    vec3 forest = vec3(0.08, 0.16, 0.09);
    vec3 arid = vec3(0.28, 0.23, 0.16);
    vec3 landCol = mix(forest, arid, smoothstep(0.54, 0.72, cont + detail * 0.12));

    vec3 surface = mix(oceanCol, landCol, landMask);
    surface = mix(surface, vec3(0.84, 0.88, 0.92), polarMask);

    // Drifting thin atmospheric clouds
    vec3 cloudPos = vLocalPos * 3.9 + vec3(uTime * 0.015, 0.0, -uTime * 0.01);
    float clouds = smoothstep(0.55, 0.78, fbm(cloudPos));
    surface = mix(surface, vec3(0.92, 0.94, 0.97), clouds * 0.58);

    // Harsh single-source solar illumination with crisp terminator
    float ndotl = dot(n, sun);
    float daylight = smoothstep(-0.08, 0.16, ndotl);
    float diffuse = max(ndotl, 0.0);

    // Subtle ocean specular glint
    vec3 halfVec = normalize(sun + view);
    float spec = pow(max(dot(n, halfVec), 0.0), 42.0) * (1.0 - landMask) * (1.0 - clouds) * daylight;

    vec3 dayColor = surface * (diffuse * 1.18 + 0.015) + vec3(0.75, 0.84, 0.95) * spec * 0.42;

    // Warm golden city-light clusters strictly on continental dark hemisphere
    float nightMask = smoothstep(0.04, -0.18, ndotl);
    float cityNoise = noise3(vLocalPos * 28.0) * noise3(vLocalPos * 56.0);
    float cities = smoothstep(0.46, 0.68, cityNoise) * landMask * (1.0 - polarMask) * (1.0 - clouds * 0.7);
    vec3 nightColor = vec3(1.0, 0.74, 0.36) * cities * nightMask * 1.55;

    // Subtle Rayleigh blue atmospheric rim scattering along sunlit limb
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 3.4);
    float sunRimMask = smoothstep(-0.22, 0.38, ndotl);
    vec3 rayleigh = vec3(0.24, 0.58, 0.98) * fresnel * sunRimMask * 0.85 * uEnableRim;

    // Delicate reddish twilight scattering directly on terminator
    float twilight = exp(-pow(ndotl * 7.5, 2.0)) * fresnel * 0.25 * uEnableRim;
    vec3 twilightCol = vec3(0.85, 0.42, 0.22) * twilight;

    vec3 finalCol = dayColor + nightColor + rayleigh + twilightCol;
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 v = normalize(vViewDir);
    float rim = pow(clamp(0.68 - dot(n, v), 0.0, 1.0), 3.2);
    float sunFactor = smoothstep(-0.25, 0.45, dot(n, normalize(uSunDir)));
    vec3 col = vec3(0.28, 0.62, 1.0) * rim * sunFactor * 1.15;
    gl_FragColor = vec4(col, rim * sunFactor * 0.65);
  }
`;

const MOON_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vWorldNormal;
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
    vec3 n = normalize(vWorldNormal);
    float mare = noise3(vLocalPos * 3.5) * 0.6 + noise3(vLocalPos * 10.0) * 0.4;
    vec3 regolith = mix(vec3(0.24, 0.24, 0.25), vec3(0.58, 0.57, 0.55), smoothstep(0.35, 0.72, mare));
    // Pitch-black lunar night terminator
    float diff = max(dot(n, normalize(uSunDir)), 0.0);
    gl_FragColor = vec4(regolith * (diff * 1.15 + 0.008), 1.0);
  }
`;

interface Tier1OrbitalSceneProps {
  quality: QualityProfile;
  cinematicMode: boolean;
  liveSatellitesEnabled: boolean;
  satelliteToggles: SatelliteSubToggles;
  selectedSatellite: SelectedSatelliteInfo | null;
  onSelectSatellite: (sat: SelectedSatelliteInfo | null) => void;
  onSatellitesLoaded?: (source: "live" | "fallback", total: number) => void;
}

export function Tier1OrbitalScene({
  quality,
  cinematicMode,
  liveSatellitesEnabled,
  satelliteToggles,
  selectedSatellite,
  onSelectSatellite,
  onSatellitesLoaded,
}: Tier1OrbitalSceneProps) {
  const earthRef = React.useRef<THREE.Mesh>(null);
  const moonGroupRef = React.useRef<THREE.Group>(null);
  const issRef = React.useRef<THREE.Group>(null);
  const polarSatRef = React.useRef<THREE.Group>(null);

  const earthMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERTEX,
        fragmentShader: EARTH_FRAGMENT,
        uniforms: {
          uSunDir: { value: SUN_DIR.clone() },
          uTime: { value: 0 },
          uDetail: { value: 1.0 },
          uEnableRim: { value: 1.0 },
        },
      }),
    []
  );

  const atmoMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        uniforms: {
          uSunDir: { value: SUN_DIR.clone() },
        },
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const moonMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERTEX,
        fragmentShader: MOON_FRAGMENT,
        uniforms: {
          uSunDir: { value: SUN_DIR.clone() },
        },
      }),
    []
  );

  React.useEffect(() => {
    earthMat.uniforms.uDetail.value = quality.id === "lite" ? 0.0 : 1.0;
    earthMat.uniforms.uEnableRim.value = quality.enableRimShaders ? 1.0 : 0.35;
  }, [quality, earthMat]);

  React.useEffect(() => {
    return () => {
      earthMat.dispose();
      atmoMat.dispose();
      moonMat.dispose();
    };
  }, [earthMat, atmoMat, moonMat]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    earthMat.uniforms.uTime.value = t;

    if (earthRef.current) {
      earthRef.current.rotation.y += dt * 0.055;
    }

    if (moonGroupRef.current) {
      const mAngle = t * 0.09 + 0.8;
      moonGroupRef.current.position.set(
        Math.cos(mAngle) * 7.6,
        Math.sin(mAngle) * 0.65,
        Math.sin(mAngle) * 7.6
      );
    }

    // ISS LEO orbit (51.6° inclination, ~7.66 km/s)
    if (issRef.current) {
      const a = t * 0.52;
      const r = 2.68;
      issRef.current.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      issRef.current.rotation.y = -a;
    }

    // Sun-Synchronous Polar LEO Satellite (~7.51 km/s)
    if (polarSatRef.current) {
      const b = t * 0.38 + 2.1;
      const r = 3.05;
      polarSatRef.current.position.set(Math.cos(b) * r, 0, Math.sin(b) * r);
    }
  });

  return (
    <group>
      {/* Earth axial tilt 23.4° */}
      <group rotation={[0, 0, THREE.MathUtils.degToRad(-23.44)]}>
        <mesh ref={earthRef} material={earthMat}>
          <sphereGeometry
            args={[2.25, quality.sphereSegments, quality.sphereSegments]}
          />
        </mesh>

        {/* Outer Rayleigh Atmosphere Shell (Balanced & Ultra) */}
        {quality.enableRimShaders && (
          <mesh material={atmoMat}>
            <sphereGeometry
              args={[2.39, quality.sphereSegments, quality.sphereSegments]}
            />
          </mesh>
        )}
      </group>

      {/* Real SGP4 Propagated Earth Satellite Constellations */}
      <LiveSatellitesLayer
        enabled={liveSatellitesEnabled}
        subToggles={satelliteToggles}
        quality={quality}
        selectedSat={selectedSatellite}
        onSelectSat={onSelectSatellite}
        cinematicMode={cinematicMode}
        onSourceLoaded={onSatellitesLoaded}
      />

      {/* Default Stylized ISS & SSO-LEO Tracks when Live Satellites toggle is OFF */}
      {!liveSatellitesEnabled && (
        <>
          {/* ISS Orbit Plane (51.6° Inclination · 408 km LEO · 7.66 km/s) */}
          <group rotation={[THREE.MathUtils.degToRad(51.6), 0.35, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.68, 0.008, 8, 128]} />
              <meshBasicMaterial color="#D4A373" transparent opacity={0.48} />
            </mesh>

            <group ref={issRef}>
              <mesh>
                <boxGeometry args={[0.14, 0.03, 0.04]} />
                <meshBasicMaterial color="#F1F5F9" />
              </mesh>
              <mesh position={[-0.1, 0, 0]}>
                <boxGeometry args={[0.04, 0.005, 0.22]} />
                <meshBasicMaterial color="#D4A373" />
              </mesh>
              <mesh position={[0.1, 0, 0]}>
                <boxGeometry args={[0.04, 0.005, 0.22]} />
                <meshBasicMaterial color="#D4A373" />
              </mesh>

              {!cinematicMode && (
                <Html position={[0, 0.28, 0]} center distanceFactor={11}>
                  <div className="pointer-events-none whitespace-nowrap rounded-full border border-[#D4A373]/50 bg-[#020308]/85 px-2 py-0.5 font-mono text-[9px] text-[#F1F5F9] backdrop-blur-md">
                    <span className="text-[#D4A373]">ISS</span> · 408 km · 7.66 km/s
                  </div>
                </Html>
              )}
            </group>
          </group>

          {/* Sun-Synchronous Polar LEO Satellite Track (97.4° Inclination · 685 km) */}
          <group rotation={[THREE.MathUtils.degToRad(97.4), -0.6, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[3.05, 0.006, 8, 128]} />
              <meshBasicMaterial color="#94A3B8" transparent opacity={0.28} />
            </mesh>

            <group ref={polarSatRef}>
              <mesh>
                <octahedronGeometry args={[0.055, 0]} />
                <meshBasicMaterial color="#93C5FD" />
              </mesh>
              {!cinematicMode && (
                <Html position={[0, 0.22, 0]} center distanceFactor={12}>
                  <div className="pointer-events-none whitespace-nowrap rounded-full border border-white/15 bg-[#020308]/80 px-2 py-0.5 font-mono text-[8.5px] text-[#94A3B8] backdrop-blur-md">
                    SSO-LEO · 685 km · 7.51 km/s
                  </div>
                </Html>
              )}
            </group>
          </group>
        </>
      )}

      {/* Lunar Orbit Path & Moon */}
      <mesh rotation={[Math.PI / 2 - 0.085, 0, 0]}>
        <torusGeometry args={[7.6, 0.009, 8, 128]} />
        <meshBasicMaterial color="#94A3B8" transparent opacity={0.16} />
      </mesh>

      <group ref={moonGroupRef}>
        <mesh material={moonMat}>
          <sphereGeometry
            args={[0.58, Math.max(20, quality.sphereSegments - 12), Math.max(20, quality.sphereSegments - 12)]}
          />
        </mesh>
        {!cinematicMode && (
          <Html position={[0, 0.85, 0]} center distanceFactor={15}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-white/15 bg-[#020308]/80 px-2 py-0.5 font-mono text-[9px] text-[#94A3B8]">
              LUNA · 384,400 km
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
