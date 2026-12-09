"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { WavelengthBand } from "@/data/cosmos";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface BlackHoleParams {
  /** Log10 solar masses: 6.63 = Sgr A* (~4.3M M☉), 9.81 = M87* (~6.5B M☉) */
  massLog: number;
  /** Kerr dimensionless spin parameter a* in [0, 0.998] */
  kerrSpin: number;
  /** Accretion velocity multiplier [0.2, 2.8] */
  accretionVelocity: number;
  /** Gravitational lensing halo intensity [0.2, 2.0] */
  lensingIntensity: number;
}

function getSpectralPalette(band: WavelengthBand) {
  switch (band) {
    case "infrared":
      return {
        inner: new THREE.Color("#FFEAD0"),
        mid: new THREE.Color("#D4A373"),
        outer: new THREE.Color("#7C2D12"),
        rim: new THREE.Color("#F59E0B"),
      };
    case "radio":
      return {
        inner: new THREE.Color("#FFFBEB"),
        mid: new THREE.Color("#F59E0B"),
        outer: new THREE.Color("#B45309"),
        rim: new THREE.Color("#FBBF24"),
      };
    case "xray":
      return {
        inner: new THREE.Color("#F0F9FF"),
        mid: new THREE.Color("#7DD3FC"),
        outer: new THREE.Color("#2563EB"),
        rim: new THREE.Color("#93C5FD"),
      };
    case "optical":
    default:
      return {
        inner: new THREE.Color("#FFFDF7"),
        mid: new THREE.Color("#E5C79E"),
        outer: new THREE.Color("#64748B"),
        rim: new THREE.Color("#F8FAFC"),
      };
  }
}

const HORIZON_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HORIZON_FRAGMENT = /* glsl */ `
  uniform vec3 uRimColor;
  uniform float uLensing;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = max(dot(vNormal, vViewDir), 0.0);
    float rim = pow(1.0 - ndotv, 6.2);
    vec3 col = uRimColor * rim * (0.9 + uLensing * 0.9);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DISK_VERTEX = /* glsl */ `
  attribute float aNormRadius;
  attribute float aAngle;
  attribute float aHeight;
  attribute float aSize;

  uniform float uTime;
  uniform float uSpin;
  uniform float uVelocity;
  uniform float uMassScale;
  uniform float uPixelRatio;
  uniform vec3 uColorInner;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Higher Kerr spin pulls the Innermost Stable Circular Orbit (ISCO) closer
    float isco = mix(2.75, 2.18, uSpin) * uMassScale;
    float outerR = 8.4 * uMassScale;
    float r = mix(isco, outerR, aNormRadius);

    // Keplerian angular velocity enhanced by spin frame-dragging near ISCO
    float omega = (2.35 * uVelocity) / pow(max(r / uMassScale, 1.2), 1.32);
    omega += (uSpin * 0.85 * uVelocity) / pow(max(r / uMassScale, 1.2), 2.1);

    float angle = aAngle + uTime * omega;
    float spiralRipple = sin(angle * 2.0 - r * 1.4 + uTime * 0.4) * 0.05 * uMassScale;
    vec3 pos = vec3(
      cos(angle) * (r + spiralRipple),
      aHeight * uMassScale * (0.35 + aNormRadius * 0.95),
      sin(angle) * (r + spiralRipple)
    );

    // Relativistic Doppler beaming: approaching side (-x) brightens strongly with spin
    float approach = clamp(-pos.x / max(r, 0.1), -1.0, 1.0);
    float doppler = 0.72 + (0.32 + uSpin * 0.42) * approach;

    vec3 col = aNormRadius < 0.35
      ? mix(uColorInner, uColorMid, aNormRadius / 0.35)
      : mix(uColorMid, uColorOuter, (aNormRadius - 0.35) / 0.65);

    vColor = col * max(doppler, 0.25);
    vAlpha = smoothstep(1.0, 0.14, aNormRadius) * 0.9;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (145.0 / max(-mvPosition.z, 1.5));
    gl_PointSize = clamp(gl_PointSize, 1.0, 14.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DISK_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.1);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

const LENS_HALO_VERTEX = /* glsl */ `
  attribute float aNormRadius;
  attribute float aAngle;
  attribute float aDepth;
  attribute float aSize;

  uniform float uTime;
  uniform float uVelocity;
  uniform float uLensing;
  uniform float uMassScale;
  uniform float uPixelRatio;
  uniform vec3 uColorInner;
  uniform vec3 uColorMid;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float r = (2.15 + aNormRadius * (0.65 + uLensing * 0.95)) * uMassScale;
    float angle = aAngle + uTime * (0.36 * uVelocity);
    vec3 pos = vec3(
      cos(angle) * r,
      sin(angle) * r * (0.94 + uLensing * 0.08),
      aDepth * uMassScale
    );

    vColor = mix(uColorInner, uColorMid, aNormRadius);
    vAlpha = (0.22 + 0.36 * uLensing) * (0.45 + 0.55 * abs(sin(angle)));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (130.0 / max(-mvPosition.z, 1.5));
    gl_PointSize = clamp(gl_PointSize, 1.0, 11.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

interface BlackHoleLabProps {
  params: BlackHoleParams;
  wavelength: WavelengthBand;
  isMobile: boolean;
}

export function BlackHoleLab({
  params,
  wavelength,
  isMobile,
}: BlackHoleLabProps) {
  const diskCount = isMobile ? 7000 : 14000;
  const haloCount = isMobile ? 2200 : 4800;

  // Map massLog [6.0 .. 10.0] to visual radius scale [0.78 .. 1.34]
  const massScale = 0.78 + ((params.massLog - 6.0) / 4.0) * 0.56;

  const horizonMat = React.useMemo(() => {
    const p = getSpectralPalette("optical");
    return new THREE.ShaderMaterial({
      vertexShader: HORIZON_VERTEX,
      fragmentShader: HORIZON_FRAGMENT,
      uniforms: {
        uRimColor: { value: p.rim.clone() },
        uLensing: { value: 1.0 },
      },
    });
  }, []);

  const { diskGeo, diskMat } = React.useMemo(() => {
    const rand = mulberry32(31415);
    const positions = new Float32Array(diskCount * 3);
    const normRadii = new Float32Array(diskCount);
    const angles = new Float32Array(diskCount);
    const heights = new Float32Array(diskCount);
    const sizes = new Float32Array(diskCount);

    for (let i = 0; i < diskCount; i++) {
      normRadii[i] = Math.pow(rand(), 1.65);
      angles[i] = rand() * Math.PI * 2;
      heights[i] = (rand() + rand() - 1.0) * 0.5;
      sizes[i] = 0.8 + rand() * 2.1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aNormRadius", new THREE.BufferAttribute(normRadii, 1));
    geo.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
    geo.setAttribute("aHeight", new THREE.BufferAttribute(heights, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const p = getSpectralPalette("optical");
    const mat = new THREE.ShaderMaterial({
      vertexShader: DISK_VERTEX,
      fragmentShader: DISK_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uSpin: { value: 0.7 },
        uVelocity: { value: 1.0 },
        uMassScale: { value: 1.0 },
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.5) : 1,
        },
        uColorInner: { value: p.inner.clone() },
        uColorMid: { value: p.mid.clone() },
        uColorOuter: { value: p.outer.clone() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { diskGeo: geo, diskMat: mat };
  }, [diskCount]);

  const { haloGeo, haloMat } = React.useMemo(() => {
    const rand = mulberry32(27182);
    const positions = new Float32Array(haloCount * 3);
    const normRadii = new Float32Array(haloCount);
    const angles = new Float32Array(haloCount);
    const depths = new Float32Array(haloCount);
    const sizes = new Float32Array(haloCount);

    for (let i = 0; i < haloCount; i++) {
      normRadii[i] = Math.pow(rand(), 1.9);
      angles[i] = rand() * Math.PI * 2;
      depths[i] = (rand() - 0.5) * 0.75;
      sizes[i] = 0.8 + rand() * 1.75;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aNormRadius", new THREE.BufferAttribute(normRadii, 1));
    geo.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
    geo.setAttribute("aDepth", new THREE.BufferAttribute(depths, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const p = getSpectralPalette("optical");
    const mat = new THREE.ShaderMaterial({
      vertexShader: LENS_HALO_VERTEX,
      fragmentShader: DISK_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uVelocity: { value: 1.0 },
        uLensing: { value: 1.0 },
        uMassScale: { value: 1.0 },
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.5) : 1,
        },
        uColorInner: { value: p.inner.clone() },
        uColorMid: { value: p.mid.clone() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { haloGeo: geo, haloMat: mat };
  }, [haloCount]);

  React.useEffect(() => {
    return () => {
      horizonMat.dispose();
      diskGeo.dispose();
      diskMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
    };
  }, [horizonMat, diskGeo, diskMat, haloGeo, haloMat]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05) * 4.5;
    const targetPalette = getSpectralPalette(wavelength);

    // Smoothly interpolate shader uniforms for silky slider & wavelength transitions
    horizonMat.uniforms.uRimColor.value.lerp(targetPalette.rim, dt);
    horizonMat.uniforms.uLensing.value = THREE.MathUtils.lerp(
      horizonMat.uniforms.uLensing.value,
      params.lensingIntensity,
      dt
    );

    diskMat.uniforms.uTime.value = t;
    diskMat.uniforms.uSpin.value = THREE.MathUtils.lerp(
      diskMat.uniforms.uSpin.value,
      params.kerrSpin,
      dt
    );
    diskMat.uniforms.uVelocity.value = THREE.MathUtils.lerp(
      diskMat.uniforms.uVelocity.value,
      params.accretionVelocity,
      dt
    );
    diskMat.uniforms.uMassScale.value = THREE.MathUtils.lerp(
      diskMat.uniforms.uMassScale.value,
      massScale,
      dt
    );
    diskMat.uniforms.uColorInner.value.lerp(targetPalette.inner, dt);
    diskMat.uniforms.uColorMid.value.lerp(targetPalette.mid, dt);
    diskMat.uniforms.uColorOuter.value.lerp(targetPalette.outer, dt);

    haloMat.uniforms.uTime.value = t;
    haloMat.uniforms.uVelocity.value = THREE.MathUtils.lerp(
      haloMat.uniforms.uVelocity.value,
      params.accretionVelocity,
      dt
    );
    haloMat.uniforms.uLensing.value = THREE.MathUtils.lerp(
      haloMat.uniforms.uLensing.value,
      params.lensingIntensity,
      dt
    );
    haloMat.uniforms.uMassScale.value = THREE.MathUtils.lerp(
      haloMat.uniforms.uMassScale.value,
      massScale,
      dt
    );
    haloMat.uniforms.uColorInner.value.lerp(targetPalette.inner, dt);
    haloMat.uniforms.uColorMid.value.lerp(targetPalette.mid, dt);
  });

  const palette = getSpectralPalette(wavelength);

  return (
    <group rotation={[0.16, 0, -0.12]}>
      {/* Pitch-Black Event Horizon Sphere */}
      <mesh material={horizonMat} scale={massScale}>
        <sphereGeometry args={[2.0, 56, 56]} />
      </mesh>

      {/* Razor-Thin Photon Sphere Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={massScale}>
        <torusGeometry args={[2.16, 0.022, 16, 96]} />
        <meshBasicMaterial
          color={palette.inner}
          transparent
          opacity={Math.min(0.95, 0.35 + params.lensingIntensity * 0.35)}
        />
      </mesh>

      {/* Primary Equatorial Accretion Disk */}
      <points geometry={diskGeo} material={diskMat} />

      {/* Relativistic Gravitational-Lensing Halo Rings */}
      <points geometry={haloGeo} material={haloMat} />
      <points geometry={haloGeo} material={haloMat} rotation={[0, Math.PI / 2, 0]} />

      {/* Subtle Relativistic Polar Jets highlighted in X-Ray & Radio wavelengths */}
      {(wavelength === "xray" || wavelength === "radio") && params.kerrSpin > 0.35 && (
        <group>
          <mesh position={[0, 6.2 * massScale, 0]}>
            <cylinderGeometry args={[0.04, 0.55 * params.kerrSpin, 10 * massScale, 16, 1, true]} />
            <meshBasicMaterial
              color={wavelength === "xray" ? "#93C5FD" : "#F59E0B"}
              transparent
              opacity={0.14 * params.kerrSpin}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -6.2 * massScale, 0]} rotation={[Math.PI, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.55 * params.kerrSpin, 10 * massScale, 16, 1, true]} />
            <meshBasicMaterial
              color={wavelength === "xray" ? "#93C5FD" : "#F59E0B"}
              transparent
              opacity={0.14 * params.kerrSpin}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
