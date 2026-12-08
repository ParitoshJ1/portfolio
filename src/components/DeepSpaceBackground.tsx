"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Seeded PRNG for deterministic starfield layout
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    vTwinkle = 0.65 + 0.35 * sin(uTime * 1.4 + aPhase);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (180.0 / max(-mvPosition.z, 1.0));
    gl_PointSize = clamp(gl_PointSize, 1.0, 14.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float core = smoothstep(0.5, 0.06, dist);
    float halo = pow(1.0 - dist * 2.0, 2.2);
    float alpha = (core * 0.85 + halo * 0.45) * vTwinkle;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

const NEBULA_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec3 pos = position;
    pos.x += sin(uTime * 0.08 + position.y * 0.25) * 0.6;
    pos.y += cos(uTime * 0.06 + position.x * 0.2) * 0.45;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (130.0 / max(-mvPosition.z, 2.0));
    gl_PointSize = clamp(gl_PointSize, 6.0, 150.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float falloff = pow(1.0 - dist * 2.0, 2.6);
    gl_FragColor = vec4(vColor, falloff * vAlpha);
  }
`;

const PLANET_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLANET_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.0);
    vec3 shadowBase = vec3(0.02, 0.04, 0.09);
    vec3 cyanRim = vec3(0.49, 0.83, 0.99);
    vec3 violetRim = vec3(0.65, 0.55, 0.98);
    vec3 rimColor = mix(cyanRim, violetRim, smoothstep(-0.4, 0.8, vNormal.y));
    vec3 finalColor = shadowBase + rimColor * fresnel * 0.85;
    gl_FragColor = vec4(finalColor, 0.96);
  }
`;

function MultiDepthStarfield({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 1300 : 2600;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(4219);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const palette = [
      new THREE.Color("#F8FAFC"), // Starlight white
      new THREE.Color("#F8FAFC"),
      new THREE.Color("#7DD3FC"), // Ice cyan (O/B star)
      new THREE.Color("#BAE6FD"),
      new THREE.Color("#A78BFA"), // Nebula violet
      new THREE.Color("#F59E0B"), // Starlight amber (K/M star)
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (rand() - 0.5) * 68;
      positions[i3 + 1] = (rand() - 0.5) * 44;
      positions[i3 + 2] = -64 + rand() * 78;

      const c = palette[Math.floor(rand() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      sizes[i] = 0.7 + Math.pow(rand(), 2.4) * 3.1;
      phases[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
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

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return <points geometry={geometry} material={material} />;
}

function CosmicNebulaFog({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 160 : 340;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(9001);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);

    const palette = [
      new THREE.Color("#0D1B35"),
      new THREE.Color("#1E3A8A"),
      new THREE.Color("#4C1D95"),
      new THREE.Color("#0E7490"),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (rand() - 0.5) * 62;
      positions[i3 + 1] = (rand() - 0.5) * 38;
      positions[i3 + 2] = -58 + rand() * 58;

      const c = palette[Math.floor(rand() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      sizes[i] = 16 + rand() * 34;
      alphas[i] = 0.035 + rand() * 0.065;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX_SHADER,
      fragmentShader: NEBULA_FRAGMENT_SHADER,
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

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return <points geometry={geometry} material={material} />;
}

function DistantCelestialRing() {
  const groupRef = React.useRef<THREE.Group>(null);
  const ringRef = React.useRef<THREE.Mesh>(null);

  const planetMaterial = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX_SHADER,
        fragmentShader: PLANET_FRAGMENT_SHADER,
        transparent: true,
      }),
    []
  );

  React.useEffect(() => {
    return () => {
      planetMaterial.dispose();
    };
  }, [planetMaterial]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.03;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.025;
    }
  });

  return (
    <group ref={groupRef} position={[12, 4.8, -32]} rotation={[0.25, -0.3, -0.22]}>
      {/* Planet Silhouette with Rim Glow */}
      <mesh material={planetMaterial}>
        <sphereGeometry args={[3.4, 36, 36]} />
      </mesh>

      {/* Primary Translucent Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.25, 0, 0]}>
        <ringGeometry args={[4.4, 6.9, 80]} />
        <meshBasicMaterial
          color="#7DD3FC"
          side={THREE.DoubleSide}
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>

      {/* Thin Amber Orbital Accent Ring */}
      <mesh rotation={[Math.PI / 2.25, 0, 0]}>
        <torusGeometry args={[5.8, 0.025, 8, 96]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.32} />
      </mesh>
    </group>
  );
}

function ScrollParallaxCamera({
  scrollRef,
  mouseRef,
}: {
  scrollRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetZ = 10 - scrollRef.current * 24;
    const targetY = -scrollRef.current * 3.2 - mouseRef.current.y * 1.1;
    const targetX = mouseRef.current.x * 1.65;

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, dt * 2.8);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 2.4);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 2.4);

    camera.lookAt(
      mouseRef.current.x * 0.4,
      -scrollRef.current * 2.5 - mouseRef.current.y * 0.35,
      camera.position.z - 20
    );
  });

  return null;
}

export default function DeepSpaceBackground() {
  const [mounted, setMounted] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const scrollRef = React.useRef(0);
  const mouseRef = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();

    const handleScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollRef.current = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    const handlePointerMove = (e: PointerEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };

    handleScroll();
    window.addEventListener("resize", checkMobile);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("resize", checkMobile);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 nebula-backdrop"
      aria-hidden="true"
    >
      {mounted && (
        <Canvas
          camera={{ position: [0, 0, 10], fov: 56, near: 0.1, far: 140 }}
          dpr={[1, 1.5]}
          gl={{
            alpha: true,
            antialias: false,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
        >
          <ScrollParallaxCamera scrollRef={scrollRef} mouseRef={mouseRef} />
          <CosmicNebulaFog isMobile={isMobile} />
          <MultiDepthStarfield isMobile={isMobile} />
          <DistantCelestialRing />
        </Canvas>
      )}
    </div>
  );
}
