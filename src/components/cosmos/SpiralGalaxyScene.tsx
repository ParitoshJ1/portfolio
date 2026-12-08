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

const GALAXY_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    vTwinkle = 0.72 + 0.28 * sin(uTime * 1.6 + aPhase);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (150.0 / max(-mvPosition.z, 1.5));
    gl_PointSize = clamp(gl_PointSize, 1.1, 14.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const GALAXY_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float core = smoothstep(0.5, 0.08, dist);
    float halo = pow(1.0 - dist * 2.0, 2.3);
    gl_FragColor = vec4(vColor, (core * 0.75 + halo * 0.5) * vTwinkle);
  }
`;

export function SpiralGalaxyScene({ isMobile }: { isMobile: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const count = isMobile ? 10500 : 18500;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(2026);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const branches = 4;
    const maxRadius = 11.2;
    const spinFactor = 1.18;

    const cCoreWhite = new THREE.Color("#FFFBEB");
    const cCoreGold = new THREE.Color("#F59E0B");
    const cMidCyan = new THREE.Color("#7DD3FC");
    const cOuterViolet = new THREE.Color("#A78BFA");
    const cDeepBlue = new THREE.Color("#3B82F6");
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const isBulge = i < count * 0.16;

      if (isBulge) {
        // Dense luminous galactic bulge
        const r = Math.pow(rand(), 2.1) * 2.4;
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);

        positions[i3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = r * Math.cos(phi) * 0.55;
        positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

        tmp.copy(cCoreWhite).lerp(cCoreGold, Math.min(r / 2.2, 1));
        sizes[i] = 1.2 + rand() * 2.2;
      } else {
        // Logarithmic-inspired spiral arms
        const u = Math.pow(rand(), 1.35);
        const radius = 0.55 + u * maxRadius;
        const branchAngle = ((i % branches) / branches) * Math.PI * 2;
        const spinAngle = Math.log(radius + 1.0) * spinFactor * 2.45;

        // Gaussian-like arm spread widening slightly with radius
        const spread = 0.35 + u * 1.45;
        const rx = (rand() + rand() - 1.0) * spread;
        const ry = (rand() + rand() - 1.0) * (0.22 + (1.0 - u) * 0.42);
        const rz = (rand() + rand() - 1.0) * spread;

        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + rx;
        positions[i3 + 1] = ry;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + rz;

        const t = radius / maxRadius;
        if (t < 0.24) {
          tmp.copy(cCoreWhite).lerp(cCoreGold, t / 0.24);
        } else if (t < 0.58) {
          tmp.copy(cCoreGold).lerp(cMidCyan, (t - 0.24) / 0.34);
        } else if (t < 0.82) {
          tmp.copy(cMidCyan).lerp(cOuterViolet, (t - 0.58) / 0.24);
        } else {
          tmp.copy(cOuterViolet).lerp(cDeepBlue, (t - 0.82) / 0.18);
        }

        sizes[i] = 0.75 + Math.pow(rand(), 2.2) * 2.4;
      }

      colors[i3] = tmp.r;
      colors[i3 + 1] = tmp.g;
      colors[i3 + 2] = tmp.b;
      phases[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: GALAXY_VERTEX,
      fragmentShader: GALAXY_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.5) : 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  React.useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    material.uniforms.uTime.value = t;
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.085;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.28, 0, 0.12]}>
      {/* Soft Luminous Galactic Core Glow */}
      <mesh>
        <sphereGeometry args={[0.95, 24, 24]} />
        <meshBasicMaterial
          color="#FEF3C7"
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <points geometry={geometry} material={material} />
    </group>
  );
}
