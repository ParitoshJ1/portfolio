"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Physically inspired pinpoint stars with subtle diffraction glint on brightest magnitudes
const DEEPFIELD_STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aBrightness;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vBrightness;
  varying float vIsBright;

  void main() {
    vColor = aColor;
    // Very restrained atmospheric-free scintillation
    float subtleDrift = 0.88 + 0.12 * sin(uTime * 0.65 + aPhase);
    vBrightness = aBrightness * subtleDrift;
    vIsBright = step(2.6, aSize);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (155.0 / max(-mvPosition.z, 2.0));
    gl_PointSize = clamp(gl_PointSize, 0.9, 10.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DEEPFIELD_STAR_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vBrightness;
  varying float vIsBright;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Razor-sharp Gaussian star PSF core
    float core = exp(-dist * dist * 46.0);
    float softHalo = exp(-dist * dist * 10.0) * 0.28;

    // Ultra-delicate 4-point diffraction cross only on the rarest brightest stars
    float spikeX = exp(-abs(uv.y) * 55.0) * exp(-abs(uv.x) * 7.5);
    float spikeY = exp(-abs(uv.x) * 55.0) * exp(-abs(uv.y) * 7.5);
    float spikes = (spikeX + spikeY) * 0.24 * vIsBright;

    float alpha = clamp((core + softHalo + spikes) * vBrightness, 0.0, 1.0);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

// Ultra-subtle volumetric Milky Way dust lane / deep-field haze
const DUST_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;

  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (160.0 / max(-mvPosition.z, 4.0));
    gl_PointSize = clamp(gl_PointSize, 12.0, 180.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DUST_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float falloff = pow(1.0 - dist * 2.0, 3.0);
    gl_FragColor = vec4(vColor, falloff * vAlpha);
  }
`;

function RealisticDeepFieldStars({ isMobile }: { isMobile: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const count = isMobile ? 1700 : 3800;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(7331);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const brightnesses = new Float32Array(count);
    const phases = new Float32Array(count);

    // True blackbody spectral classes (restrained, realistic starlight tints)
    const spectralOB = new THREE.Color("#D6E6FF"); // Pale O/B blue-white
    const spectralAF = new THREE.Color("#F4F7FB"); // Crisp A/F white
    const spectralG = new THREE.Color("#FFF6E5");  // Solar G warm-white
    const spectralKM = new THREE.Color("#E7C39A"); // Subtle K/M pale amber

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // 35% softly concentrated along a diagonal galactic plane, 65% isotropic deep field
      const inGalacticPlane = rand() < 0.35;
      if (inGalacticPlane) {
        const u = (rand() - 0.5) * 90;
        const scatter = (rand() + rand() + rand() - 1.5) * 8.5;
        const tilt = 0.42;
        positions[i3] = u * Math.cos(tilt) - scatter * Math.sin(tilt);
        positions[i3 + 1] = u * Math.sin(tilt) + scatter * Math.cos(tilt);
        positions[i3 + 2] = -74 + rand() * 82;
      } else {
        positions[i3] = (rand() - 0.5) * 86;
        positions[i3 + 1] = (rand() - 0.5) * 58;
        positions[i3 + 2] = -74 + rand() * 84;
      }

      // Realistic astronomical magnitude distribution:
      // many razor-sharp faint pinpoint stars, very few bright stars
      const magRoll = rand();
      const power = Math.pow(magRoll, 4.4);
      sizes[i] = 0.65 + power * 3.1;
      brightnesses[i] = 0.24 + Math.pow(magRoll, 2.1) * 0.76;
      phases[i] = rand() * Math.PI * 2;

      const tempRoll = rand();
      const c =
        tempRoll < 0.22
          ? spectralOB
          : tempRoll < 0.64
          ? spectralAF
          : tempRoll < 0.86
          ? spectralG
          : spectralKM;

      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aBrightness", new THREE.BufferAttribute(brightnesses, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: DEEPFIELD_STAR_VERTEX,
      fragmentShader: DEEPFIELD_STAR_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.5) : 1,
        },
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
    material.uniforms.uTime.value = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Slow, stately sidereal drift
      groupRef.current.rotation.z += Math.min(delta, 0.05) * 0.0028;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} />
    </group>
  );
}

function MilkyWayDustLane({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 90 : 180;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(4099);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);

    // Muted, photorealistic deep-field haze tones (no neon blues/purples)
    const tones = [
      new THREE.Color("#1E293B"), // Cold slate dust
      new THREE.Color("#273449"), // Faint deep-field silver-blue
      new THREE.Color("#332920"), // Warm galactic dust lane
      new THREE.Color("#1F2433"), // Obsidian shadow mist
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const along = (rand() - 0.5) * 95;
      const across = (rand() + rand() - 1.0) * 14;
      const tilt = 0.42;

      positions[i3] = along * Math.cos(tilt) - across * Math.sin(tilt);
      positions[i3 + 1] = along * Math.sin(tilt) + across * Math.cos(tilt);
      positions[i3 + 2] = -68 + rand() * 34;

      const c = tones[Math.floor(rand() * tones.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      sizes[i] = 28 + rand() * 52;
      alphas[i] = 0.018 + rand() * 0.032;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      uniforms: {
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.5) : 1,
        },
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

  return <points geometry={geometry} material={material} />;
}

function ObservatoryScrollCamera({
  scrollRef,
  mouseRef,
}: {
  scrollRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetZ = 10 - scrollRef.current * 18;
    const targetY = -scrollRef.current * 2.1 - mouseRef.current.y * 0.65;
    const targetX = mouseRef.current.x * 0.95;

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, dt * 1.9);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 1.8);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 1.8);

    camera.lookAt(
      mouseRef.current.x * 0.25,
      -scrollRef.current * 1.7 - mouseRef.current.y * 0.2,
      camera.position.z - 22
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
      className="pointer-events-none fixed inset-0 z-0 deepfield-backdrop"
      aria-hidden="true"
    >
      {mounted && (
        <Canvas
          camera={{ position: [0, 0, 10], fov: 54, near: 0.1, far: 150 }}
          dpr={[1, 1.5]}
          gl={{
            alpha: true,
            antialias: false,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
        >
          <ObservatoryScrollCamera scrollRef={scrollRef} mouseRef={mouseRef} />
          <MilkyWayDustLane isMobile={isMobile} />
          <RealisticDeepFieldStars isMobile={isMobile} />
        </Canvas>
      )}
    </div>
  );
}
