"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  EARTH_SITES,
  getLiveSubSolarTelemetry,
  latLonToVec3,
  type EarthSite,
} from "@/data/earthSites";
import type { QualityProfile } from "./qualityConfig";
import {
  LiveSatellitesLayer,
  type SatelliteSubToggles,
  type SelectedSatelliteInfo,
} from "./LiveSatellitesLayer";

const EARTH_RADIUS = 2.25;

const EARTH_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  void main() {
    vLocalPos = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

// Multi-Layer Photorealistic Earth Shader:
// Live UTC solar terminator + normal-perturbed mountain topography relief +
// ocean specular mask + dark-hemisphere golden city lights + sunset Rayleigh scatter.
const EARTH_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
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
    return mix(
      mix(
        mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      v += amp * noise3(p);
      p = p * 2.08 + vec3(1.7, 9.2, 4.3);
      amp *= 0.5;
    }
    return v;
  }

  // Approximate geographical continental macro-mask + procedural topography
  float continentElevation(vec3 p) {
    float lat = asin(clamp(p.y, -1.0, 1.0));
    float lon = atan(-p.z, p.x);

    // Subtle geographical macro-basins so major landmasses (Eurasia, Americas, Africa, India) feel familiar
    float eurasia = exp(-pow((lat - 0.72) * 2.2, 2.0) - pow((lon - 1.35) * 0.9, 2.0));
    float india = exp(-pow((lat - 0.34) * 4.5, 2.0) - pow((lon - 1.38) * 5.2, 2.0)) * 0.9;
    float africa = exp(-pow((lat - 0.05) * 2.2, 2.0) - pow((lon - 0.35) * 2.5, 2.0)) * 0.85;
    float namerica = exp(-pow((lat - 0.78) * 2.3, 2.0) - pow((lon + 1.72) * 1.6, 2.0)) * 0.88;
    float samerica = exp(-pow((lat + 0.35) * 2.1, 2.0) - pow((lon + 1.08) * 2.9, 2.0)) * 0.85;
    float aus = exp(-pow((lat + 0.44) * 4.2, 2.0) - pow((lon - 2.35) * 3.2, 2.0)) * 0.75;

    float macro = clamp(eurasia + india + africa + namerica + samerica + aus, 0.0, 1.0);
    float fine = fbm(p * 3.15);
    return macro * 0.46 + fine * 0.68;
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sun = normalize(uSunDir);
    vec3 view = normalize(vViewDir);

    float elev = continentElevation(vLocalPos);
    float landMask = smoothstep(0.54, 0.585, elev);
    float mountainMask = smoothstep(0.67, 0.85, elev);
    float polarMask = smoothstep(0.79, 0.91, abs(vLocalPos.y) + (elev - 0.55) * 0.16);

    // Topography bump normal perturbation on land (visible Himalayas / Andes relief near terminator)
    vec3 bumpedN = n;
    if (uDetail > 0.5 && landMask > 0.05) {
      float eps = 0.014;
      float ex = continentElevation(normalize(vLocalPos + vec3(eps, 0.0, 0.0))) - elev;
      float ey = continentElevation(normalize(vLocalPos + vec3(0.0, eps, 0.0))) - elev;
      float ez = continentElevation(normalize(vLocalPos + vec3(0.0, 0.0, eps))) - elev;
      bumpedN = normalize(n - vec3(ex, ey, ez) * (2.6 + mountainMask * 2.8) * landMask);
    }

    // Ocean bathymetry albedo
    vec3 abyssOcean = vec3(0.012, 0.05, 0.125);
    vec3 shelfOcean = vec3(0.025, 0.13, 0.24);
    vec3 oceanCol = mix(abyssOcean, shelfOcean, smoothstep(0.38, 0.55, elev));

    // Continental biome albedo (temperate forest -> arid desert -> alpine snow)
    float aridBelt = exp(-pow((abs(vLocalPos.y) - 0.36) * 4.2, 2.0));
    vec3 forest = vec3(0.075, 0.165, 0.085);
    vec3 desert = vec3(0.33, 0.26, 0.175);
    vec3 alpine = vec3(0.62, 0.61, 0.59);
    vec3 landCol = mix(forest, desert, clamp(aridBelt * 0.8 + (elev - 0.58) * 1.4, 0.0, 1.0));
    landCol = mix(landCol, alpine, mountainMask * 0.78);

    vec3 surface = mix(oceanCol, landCol, landMask);
    surface = mix(surface, vec3(0.86, 0.9, 0.94), polarMask);

    // Harsh physical solar illumination across live UTC terminator
    float ndotlSmooth = dot(n, sun);
    float ndotlBump = dot(bumpedN, sun);
    float diffuse = max(ndotlBump, 0.0);
    float daylight = smoothstep(-0.06, 0.14, ndotlSmooth);

    // Ocean specular mask (sunlight glints off water, strictly matte over land)
    vec3 halfVec = normalize(sun + view);
    float oceanSpec = pow(max(dot(n, halfVec), 0.0), 48.0) * (1.0 - landMask) * (1.0 - polarMask) * daylight;

    vec3 dayColor = surface * (diffuse * 1.2 + 0.012) + vec3(0.82, 0.9, 1.0) * oceanSpec * 0.52;

    // Night-side city lights masked strictly to dark hemisphere coastlines & mid-latitudes
    float nightMask = smoothstep(0.03, -0.16, ndotlSmooth);
    float popBelt = 1.0 - smoothstep(0.55, 0.82, abs(vLocalPos.y));
    float urbanNoise = noise3(vLocalPos * 26.0) * noise3(vLocalPos * 62.0);
    float cities = smoothstep(0.38, 0.64, urbanNoise) * landMask * (1.0 - polarMask) * popBelt;
    vec3 nightLights = vec3(1.0, 0.76, 0.38) * cities * nightMask * 1.75;

    // Rayleigh blue atmospheric scattering on sunlit limb + warm amber sunset terminator
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 3.2);
    float sunLimb = smoothstep(-0.2, 0.4, ndotlSmooth);
    vec3 rayleighBlue = vec3(0.24, 0.58, 1.0) * fresnel * sunLimb * 0.85 * uEnableRim;
    float sunsetBand = exp(-pow(ndotlSmooth * 7.2, 2.0));
    vec3 sunsetAmber = vec3(0.95, 0.45, 0.18) * sunsetBand * (0.14 + fresnel * 0.45) * uEnableRim;

    gl_FragColor = vec4(dayColor + nightLights + rayleighBlue + sunsetAmber, 1.0);
  }
`;

// Independent Elevated Translucent Cloud Sphere Shader
const CLOUDS_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uTime;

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
    return mix(
      mix(
        mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.15 + vec3(3.1, 7.4, 2.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sun = normalize(uSunDir);
    float c = fbm(vLocalPos * 4.2 + vec3(uTime * 0.012, 0.0, -uTime * 0.008));
    float alpha = smoothstep(0.53, 0.78, c) * 0.62;
    if (alpha < 0.02) discard;

    float ndotl = dot(n, sun);
    float diff = smoothstep(-0.14, 0.35, ndotl);
    // Warm amber cloud-top illumination right along sunset terminator
    float sunset = exp(-pow(ndotl * 6.5, 2.0));
    vec3 col = mix(vec3(0.02, 0.025, 0.04), vec3(0.94, 0.96, 0.99), diff);
    col += vec3(0.92, 0.48, 0.22) * sunset * 0.32;
    gl_FragColor = vec4(col, alpha * (0.18 + diff * 0.82));
  }
`;

// Outer BackSide Rayleigh Atmosphere Halo (Day Blue -> Terminator Amber)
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
    vec3 s = normalize(uSunDir);
    float rim = pow(clamp(0.7 - dot(n, v), 0.0, 1.0), 3.1);
    float ndots = dot(n, s);
    float dayMask = smoothstep(-0.26, 0.42, ndots);
    float sunset = exp(-pow(ndots * 5.2, 2.0));

    vec3 dayBlue = vec3(0.28, 0.64, 1.0);
    vec3 duskAmber = vec3(0.98, 0.52, 0.22);
    vec3 col = mix(dayBlue, duskAmber, sunset * 0.72) * rim * dayMask * 1.25;
    gl_FragColor = vec4(col, rim * dayMask * 0.68);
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
    return mix(
      mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    float mare = noise3(vLocalPos * 3.5) * 0.6 + noise3(vLocalPos * 10.0) * 0.4;
    vec3 regolith = mix(vec3(0.24, 0.24, 0.25), vec3(0.58, 0.57, 0.55), smoothstep(0.35, 0.72, mare));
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
  showEarthSites: boolean;
  selectedEarthSite: EarthSite | null;
  onSelectEarthSite: (site: EarthSite | null, worldPos?: [number, number, number]) => void;
}

export function Tier1OrbitalScene({
  quality,
  cinematicMode,
  liveSatellitesEnabled,
  satelliteToggles,
  selectedSatellite,
  onSelectSatellite,
  onSatellitesLoaded,
  showEarthSites,
  selectedEarthSite,
  onSelectEarthSite,
}: Tier1OrbitalSceneProps) {
  const earthGroupRef = React.useRef<THREE.Group>(null);
  const cloudsRef = React.useRef<THREE.Mesh>(null);
  const moonGroupRef = React.useRef<THREE.Group>(null);
  const issRef = React.useRef<THREE.Group>(null);
  const polarSatRef = React.useRef<THREE.Group>(null);

  // Compute live UTC sub-solar vector once on mount & refresh every 60s
  const sunDirRef = React.useRef(
    new THREE.Vector3(...getLiveSubSolarTelemetry().sunDir).normalize()
  );

  const earthMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERTEX,
        fragmentShader: EARTH_FRAGMENT,
        uniforms: {
          uSunDir: { value: sunDirRef.current.clone() },
          uDetail: { value: 1.0 },
          uEnableRim: { value: 1.0 },
        },
      }),
    []
  );

  const cloudsMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERTEX,
        fragmentShader: CLOUDS_FRAGMENT,
        uniforms: {
          uSunDir: { value: sunDirRef.current.clone() },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  const atmoMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        uniforms: {
          uSunDir: { value: sunDirRef.current.clone() },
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
          uSunDir: { value: sunDirRef.current.clone() },
        },
      }),
    []
  );

  React.useEffect(() => {
    earthMat.uniforms.uDetail.value = quality.id === "lite" ? 0.0 : 1.0;
    earthMat.uniforms.uEnableRim.value = quality.enableRimShaders ? 1.0 : 0.4;
  }, [quality, earthMat]);

  React.useEffect(() => {
    const syncSun = () => {
      const live = getLiveSubSolarTelemetry();
      sunDirRef.current.set(...live.sunDir).normalize();
      earthMat.uniforms.uSunDir.value.copy(sunDirRef.current);
      cloudsMat.uniforms.uSunDir.value.copy(sunDirRef.current);
      atmoMat.uniforms.uSunDir.value.copy(sunDirRef.current);
      moonMat.uniforms.uSunDir.value.copy(sunDirRef.current);
    };
    const interval = window.setInterval(syncSun, 60000);
    return () => {
      window.clearInterval(interval);
      earthMat.dispose();
      cloudsMat.dispose();
      atmoMat.dispose();
      moonMat.dispose();
    };
  }, [earthMat, cloudsMat, atmoMat, moonMat]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    cloudsMat.uniforms.uTime.value = t;

    // Very gentle sidereal spin so surface pins remain effortless to click
    if (earthGroupRef.current && !selectedEarthSite) {
      earthGroupRef.current.rotation.y += dt * 0.018;
    }

    // Independent cloud sphere rotates slightly faster than the surface
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += dt * 0.026;
    }

    if (moonGroupRef.current) {
      const mAngle = t * 0.08 + 0.8;
      moonGroupRef.current.position.set(
        Math.cos(mAngle) * 7.8,
        Math.sin(mAngle) * 0.65,
        Math.sin(mAngle) * 7.8
      );
    }

    if (issRef.current) {
      const a = t * 0.52;
      const r = 2.68;
      issRef.current.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      issRef.current.rotation.y = -a;
    }

    if (polarSatRef.current) {
      const b = t * 0.38 + 2.1;
      const r = 3.05;
      polarSatRef.current.position.set(Math.cos(b) * r, 0, Math.sin(b) * r);
    }
  });

  const handleSiteClick = (site: EarthSite, localPos: [number, number, number]) => {
    const worldVec = new THREE.Vector3(...localPos);
    if (earthGroupRef.current) {
      earthGroupRef.current.localToWorld(worldVec);
    }
    onSelectEarthSite(site, [worldVec.x, worldVec.y, worldVec.z]);
  };

  return (
    <group>
      {/* Earth axial tilt 23.44° */}
      <group rotation={[0, 0, THREE.MathUtils.degToRad(-23.44)]}>
        <group ref={earthGroupRef}>
          {/* Multi-Layer Earth Surface */}
          <mesh material={earthMat}>
            <sphereGeometry
              args={[EARTH_RADIUS, quality.sphereSegments, quality.sphereSegments]}
            />
          </mesh>

          {/* Interactive Spaceport & Observatory Surface Pins (Earth Sites layer) */}
          {showEarthSites &&
            EARTH_SITES.map((site) => {
              const pos = latLonToVec3(site.lat, site.lon, EARTH_RADIUS + 0.03);
              const isSelected = selectedEarthSite?.id === site.id;
              return (
                <group key={site.id} position={pos}>
                  <mesh
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSiteClick(site, pos);
                    }}
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      document.body.style.cursor = "pointer";
                    }}
                    onPointerOut={() => {
                      document.body.style.cursor = "auto";
                    }}
                  >
                    <sphereGeometry args={[isSelected ? 0.055 : 0.036, 12, 12]} />
                    <meshBasicMaterial
                      color={
                        isSelected
                          ? "#F8FAFC"
                          : site.category === "Spaceport"
                          ? "#D4A373"
                          : "#93C5FD"
                      }
                    />
                  </mesh>

                  {!cinematicMode && (
                    <Html position={[0, 0.11, 0]} center distanceFactor={10} zIndexRange={[12, 0]}>
                      <button
                        type="button"
                        onClick={() => handleSiteClick(site, pos)}
                        className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[8.5px] backdrop-blur-md transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#D4A373] bg-[#04060C]/95 text-[#F1F5F9]"
                            : "border-white/20 bg-[#020308]/80 text-[#CBD5E1] hover:border-[#D4A373] hover:text-[#F1F5F9]"
                        }`}
                      >
                        {site.shortName}
                      </button>
                    </Html>
                  )}
                </group>
              );
            })}
        </group>

        {/* Independent Elevated Translucent Cloud Sphere */}
        <mesh ref={cloudsRef} material={cloudsMat}>
          <sphereGeometry
            args={[
              EARTH_RADIUS + 0.038,
              Math.max(24, quality.sphereSegments - 6),
              Math.max(24, quality.sphereSegments - 6),
            ]}
          />
        </mesh>

        {/* Outer Rayleigh Atmosphere Shell (Balanced & Ultra) */}
        {quality.enableRimShaders && (
          <mesh material={atmoMat}>
            <sphereGeometry
              args={[
                EARTH_RADIUS + 0.145,
                quality.sphereSegments,
                quality.sphereSegments,
              ]}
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
        <torusGeometry args={[7.8, 0.009, 8, 128]} />
        <meshBasicMaterial color="#94A3B8" transparent opacity={0.16} />
      </mesh>
      <group ref={moonGroupRef}>
        <mesh material={moonMat}>
          <sphereGeometry
            args={[
              0.58,
              Math.max(20, quality.sphereSegments - 12),
              Math.max(20, quality.sphereSegments - 12),
            ]}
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
