"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EVENT_HORIZON_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const EVENT_HORIZON_FRAGMENT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = max(dot(vNormal, vViewDir), 0.0);
    float rim = pow(1.0 - ndotv, 5.5);
    // Pitch-black shadow core with thin razor-sharp fiery photon-sphere edge
    vec3 photonEdge = mix(vec3(1.0, 0.72, 0.25), vec3(0.99, 0.96, 0.86), rim);
    vec3 col = photonEdge * rim * 1.45;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const ACCRETION_VERTEX = /* glsl */ `
  attribute float aRadius;
  attribute float aAngle;
  attribute float aHeight;
  attribute float aSize;
  attribute float aSpeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float angle = aAngle + uTime * aSpeed;
    // Slight relativistic spiral perturbation
    float r = aRadius + sin(angle * 3.0 + uTime * 0.5) * 0.06;
    vec3 pos = vec3(cos(angle) * r, aHeight, sin(angle) * r);

    // Subtle Doppler beaming boost on left approaching side
    float doppler = 0.82 + 0.34 * clamp(-pos.x / max(r, 0.1), -1.0, 1.0);
    vColor = aColor * doppler;

    // Fade gently near outer disk edge
    vAlpha = smoothstep(8.2, 3.0, r) * 0.92;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (145.0 / max(-mvPosition.z, 1.5));
    gl_PointSize = clamp(gl_PointSize, 1.2, 16.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const ACCRETION_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.0);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

const LENSING_VERTEX = /* glsl */ `
  attribute float aRadius;
  attribute float aAngle;
  attribute float aDepth;
  attribute float aSize;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float angle = aAngle + uTime * 0.42;
    // Vertical relativistic Einstein ring wrapping over top & bottom of the shadow
    vec3 pos = vec3(cos(angle) * aRadius, sin(angle) * aRadius, aDepth);
    vColor = aColor;
    vAlpha = 0.52 + 0.25 * abs(sin(angle));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (135.0 / max(-mvPosition.z, 1.5));
    gl_PointSize = clamp(gl_PointSize, 1.0, 12.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export function BlackHoleScene({ isMobile }: { isMobile: boolean }) {
  const diskCount = isMobile ? 6500 : 12500;
  const haloCount = isMobile ? 2000 : 4200;

  const eventHorizonMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EVENT_HORIZON_VERTEX,
        fragmentShader: EVENT_HORIZON_FRAGMENT,
      }),
    []
  );

  // Accretion Disk Particles
  const { diskGeo, diskMat } = React.useMemo(() => {
    const rand = mulberry32(1337);
    const positions = new Float32Array(diskCount * 3);
    const radii = new Float32Array(diskCount);
    const angles = new Float32Array(diskCount);
    const heights = new Float32Array(diskCount);
    const sizes = new Float32Array(diskCount);
    const speeds = new Float32Array(diskCount);
    const colors = new Float32Array(diskCount * 3);

    const cInner = new THREE.Color("#FFFBEB"); // Scorching white-gold
    const cAmber = new THREE.Color("#F59E0B"); // Starlight amber
    const cOrange = new THREE.Color("#EA580C"); // Fiery plasma
    const cViolet = new THREE.Color("#A78BFA"); // Nebula violet
    const cCyan = new THREE.Color("#38BDF8"); // Outer cool plasma
    const tmp = new THREE.Color();

    for (let i = 0; i < diskCount; i++) {
      const u = Math.pow(rand(), 1.55); // denser near ISCO
      const r = 2.45 + u * 5.75;
      const angle = rand() * Math.PI * 2;
      const thickness = (0.06 + u * 0.48) * (rand() - 0.5) * 2.0;

      radii[i] = r;
      angles[i] = angle;
      heights[i] = thickness;
      sizes[i] = 0.9 + rand() * 2.2 * (1.15 - u * 0.45);
      // Keplerian orbital angular velocity: inner disk spins faster
      speeds[i] = 2.35 / Math.pow(r, 1.28);

      if (u < 0.16) {
        tmp.copy(cInner).lerp(cAmber, u / 0.16);
      } else if (u < 0.48) {
        tmp.copy(cAmber).lerp(cOrange, (u - 0.16) / 0.32);
      } else if (u < 0.78) {
        tmp.copy(cOrange).lerp(cViolet, (u - 0.48) / 0.3);
      } else {
        tmp.copy(cViolet).lerp(cCyan, (u - 0.78) / 0.22);
      }

      const i3 = i * 3;
      colors[i3] = tmp.r;
      colors[i3 + 1] = tmp.g;
      colors[i3 + 2] = tmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    geo.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
    geo.setAttribute("aHeight", new THREE.BufferAttribute(heights, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader: ACCRETION_VERTEX,
      fragmentShader: ACCRETION_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.5) : 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { diskGeo: geo, diskMat: mat };
  }, [diskCount]);

  // Relativistic Gravitational-Lensing Halo Ring
  const { haloGeo, haloMat } = React.useMemo(() => {
    const rand = mulberry32(7711);
    const positions = new Float32Array(haloCount * 3);
    const radii = new Float32Array(haloCount);
    const angles = new Float32Array(haloCount);
    const depths = new Float32Array(haloCount);
    const sizes = new Float32Array(haloCount);
    const colors = new Float32Array(haloCount * 3);

    const cGold = new THREE.Color("#FDE68A");
    const cAmber = new THREE.Color("#F59E0B");
    const cViolet = new THREE.Color("#A78BFA");
    const tmp = new THREE.Color();

    for (let i = 0; i < haloCount; i++) {
      const u = Math.pow(rand(), 1.8);
      radii[i] = 2.38 + u * 1.55;
      angles[i] = rand() * Math.PI * 2;
      depths[i] = (rand() - 0.5) * (0.45 + u * 0.9);
      sizes[i] = 0.85 + rand() * 1.85;

      if (u < 0.5) {
        tmp.copy(cGold).lerp(cAmber, u * 2.0);
      } else {
        tmp.copy(cAmber).lerp(cViolet, (u - 0.5) * 2.0);
      }

      const i3 = i * 3;
      colors[i3] = tmp.r;
      colors[i3 + 1] = tmp.g;
      colors[i3 + 2] = tmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    geo.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
    geo.setAttribute("aDepth", new THREE.BufferAttribute(depths, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader: LENSING_VERTEX,
      fragmentShader: ACCRETION_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.5) : 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { haloGeo: geo, haloMat: mat };
  }, [haloCount]);

  React.useEffect(() => {
    return () => {
      eventHorizonMat.dispose();
      diskGeo.dispose();
      diskMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
    };
  }, [eventHorizonMat, diskGeo, diskMat, haloGeo, haloMat]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    diskMat.uniforms.uTime.value = t;
    haloMat.uniforms.uTime.value = t;
  });

  return (
    <group rotation={[0.16, 0, -0.14]}>
      {/* Event Horizon Shadow Sphere */}
      <mesh material={eventHorizonMat}>
        <sphereGeometry args={[2.12, 48, 48]} />
      </mesh>

      {/* Luminous Inner Photon Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.32, 0.032, 16, 96]} />
        <meshBasicMaterial color="#FEF3C7" transparent opacity={0.85} />
      </mesh>

      {/* Primary Equatorial Swirling Particle Accretion Disk */}
      <points geometry={diskGeo} material={diskMat} />

      {/* Upper & Lower Relativistic Gravitational-Lensing Arch */}
      <points geometry={haloGeo} material={haloMat} />

      {/* Subtle Secondary Lensed Halo Cross-Plane */}
      <points geometry={haloGeo} material={haloMat} rotation={[0, Math.PI / 2, 0]} />
    </group>
  );
}
