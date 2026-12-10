"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  computeLimbDarkenedFlux,
  type LiveTransitSample,
  type TransitLabParams,
} from "@/data/cosmosCatalog";
import type { QualityProfile } from "./qualityConfig";

const HOST_STAR_VERTEX = /* glsl */ `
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

// Physical quadratic stellar limb-darkening shader (bright center, realistically darkened limb)
const HOST_STAR_FRAGMENT = /* glsl */ `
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
    float mu = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    // Quadratic limb darkening law: I(mu) = 1 - u1*(1-mu) - u2*(1-mu)^2
    float limb = 1.0 - 0.44 * (1.0 - mu) - 0.24 * pow(1.0 - mu, 2.0);
    float gran = noise3(vLocalPos * 10.0 + vec3(uTime * 0.14, 0.0, uTime * 0.08)) * 0.65
               + noise3(vLocalPos * 24.0 - vec3(uTime * 0.2)) * 0.35;

    vec3 centerCol = vec3(1.5, 1.4, 1.18);
    vec3 limbCol = vec3(0.88, 0.38, 0.11);
    vec3 col = mix(limbCol, centerCol, clamp(limb * (0.88 + gran * 0.24), 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const EXOPLANET_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// Exoplanet dark silhouette during transit with delicate star-lit atmospheric rim
const EXOPLANET_FRAGMENT = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 toStar = normalize(-vWorldPos);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float ndotl = max(dot(n, toStar), 0.0);
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.6);

    // Pitch-black silhouette on observer side during transit + razor-thin backlit atmospheric refraction ring
    vec3 daySurface = vec3(0.18, 0.22, 0.3) * ndotl;
    vec3 backlitRim = vec3(0.85, 0.62, 0.38) * fresnel * 0.55;
    gl_FragColor = vec4(daySurface + backlitRim, 1.0);
  }
`;

// Box-Muller Gaussian noise
function gaussianRandom(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

interface TransitSceneInnerProps {
  params: TransitLabParams;
  quality: QualityProfile;
  onSample: (sample: LiveTransitSample) => void;
}

function TransitSceneInner({
  params,
  quality,
  onSample,
}: TransitSceneInnerProps) {
  const starRadius = 2.0;
  const planetRef = React.useRef<THREE.Mesh>(null);
  const phaseRef = React.useRef(-0.085);
  const lastSampleTimeRef = React.useRef(0);

  const starMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HOST_STAR_VERTEX,
        fragmentShader: HOST_STAR_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
      }),
    []
  );

  const planetMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EXOPLANET_VERTEX,
        fragmentShader: EXOPLANET_FRAGMENT,
      }),
    []
  );

  React.useEffect(() => {
    return () => {
      starMat.dispose();
      planetMat.dispose();
    };
  }, [starMat, planetMat]);

  // Visual orbital ring geometry
  const orbitLineObj = React.useMemo(() => {
    const pts: number[] = [];
    const orbitR = starRadius * Math.min(params.scaledSemiMajor, 11) * 0.44;
    const incRad = (params.inclinationDeg * Math.PI) / 180;
    const tiltFromEdge = Math.PI / 2 - incRad;

    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      const x = orbitR * Math.sin(a);
      const z0 = orbitR * Math.cos(a);
      const y = z0 * Math.sin(tiltFromEdge);
      const z = z0 * Math.cos(tiltFromEdge);
      pts.push(x, y, z);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: "#94A3B8",
      transparent: true,
      opacity: 0.22,
    });
    return { line: new THREE.Line(geo, mat), geo, mat };
  }, [params.inclinationDeg, params.scaledSemiMajor]);

  React.useEffect(() => {
    return () => {
      orbitLineObj.geo.dispose();
      orbitLineObj.mat.dispose();
    };
  }, [orbitLineObj]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    starMat.uniforms.uTime.value = state.clock.getElapsedTime();

    // Sweep smoothly across the transit window [-0.09, +0.09] so the viewer watches continuous transits
    phaseRef.current += dt * 0.022 * params.orbitalSpeed;
    if (phaseRef.current > 0.09) {
      phaseRef.current = -0.09;
    }

    const phase = phaseRef.current;
    const theta = phase * Math.PI * 2;
    const incRad = (params.inclinationDeg * Math.PI) / 180;
    const aOverR = params.scaledSemiMajor;

    // Position the 3D planet cleanly in front of the stellar disc using physical impact parameter
    const xPos = starRadius * aOverR * Math.sin(theta);
    const yPos = starRadius * aOverR * Math.cos(incRad) * Math.cos(theta);
    const zPos = starRadius * 2.15 * Math.cos(theta);

    if (planetRef.current) {
      planetRef.current.position.set(xPos, yPos, zPos);
      // Keep tiny Earth-analog visibly discernible (minimum visual dot) while faithfully reflecting radius ratio
      const visRadius = Math.max(0.055, starRadius * params.planetRadiusRatio);
      planetRef.current.scale.setScalar(visRadius);
    }

    // Stream live photometric cadence sample (~22 Hz)
    const now = state.clock.getElapsedTime();
    if (now - lastSampleTimeRef.current > 0.045) {
      lastSampleTimeRef.current = now;
      const { flux, inTransit } = computeLimbDarkenedFlux(phase, params);
      const sigmaFlux = params.noisePpm / 1_000_000;
      const observedFlux = flux + gaussianRandom() * sigmaFlux;
      onSample({ phase, trueFlux: flux, observedFlux, inTransit });
    }
  });

  return (
    <group>
      {/* Host Star with Quadratic Limb Darkening */}
      <mesh material={starMat}>
        <sphereGeometry
          args={[starRadius, quality.sphereSegments, quality.sphereSegments]}
        />
      </mesh>

      {/* Subtle Photospheric Corona Halo (Balanced & Ultra) */}
      {quality.bloomLayers >= 1 && (
        <mesh>
          <sphereGeometry args={[starRadius * 1.18, 32, 32]} />
          <meshBasicMaterial
            color="#F59E0B"
            transparent
            opacity={0.11}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      {quality.bloomLayers >= 2 && (
        <mesh>
          <sphereGeometry args={[starRadius * 1.48, 24, 24]} />
          <meshBasicMaterial
            color="#FDE68A"
            transparent
            opacity={0.05}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Faint Inclined Orbital Plane Reference */}
      <primitive object={orbitLineObj.line} />

      {/* Transiting Exoplanet */}
      <mesh ref={planetRef} material={planetMat}>
        <sphereGeometry args={[1, 28, 28]} />
      </mesh>
    </group>
  );
}

interface ExoplanetTransitCanvasProps {
  params: TransitLabParams;
  quality: QualityProfile;
  onSample: (sample: LiveTransitSample) => void;
}

export default function ExoplanetTransitCanvas({
  params,
  quality,
  onSample,
}: ExoplanetTransitCanvasProps) {
  return (
    <div className="h-full w-full bg-[#020308]">
      <Canvas
        key={`transit-${quality.id}`}
        camera={{ position: [0, 0, 8.2], fov: 38, near: 0.1, far: 100 }}
        dpr={quality.dpr}
        gl={{
          antialias: quality.antialias,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#020308"]} />
        <TransitSceneInner
          params={params}
          quality={quality}
          onSample={onSample}
        />
      </Canvas>
    </div>
  );
}
