"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  cosmosScenes,
  type CosmosSceneId,
  type PlanetTelemetry,
} from "@/data/cosmos";
import { BlackHoleScene } from "./BlackHoleScene";
import { SpiralGalaxyScene } from "./SpiralGalaxyScene";
import { PlanetarySystemScene } from "./PlanetarySystemScene";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CameraTelemetry {
  distance: number;
  azimuth: number;
  elevation: number;
}

// Persistent ambient deep-space starfield behind all 3 cosmos scenes
function DeepCosmosBackdrop({ isMobile }: { isMobile: boolean }) {
  const count = isMobile ? 1200 : 2400;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(8080);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color("#F8FAFC"),
      new THREE.Color("#7DD3FC"),
      new THREE.Color("#A78BFA"),
      new THREE.Color("#F59E0B"),
    ];

    for (let i = 0; i < count; i++) {
      const r = 38 + rand() * 75;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const i3 = i * 3;

      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.cos(phi);
      positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[Math.floor(rand() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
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

// Hyperspace radial warp streaks visible during scene transitions
function WarpStreaks({ warpProgressRef }: { warpProgressRef: React.MutableRefObject<number> }) {
  const linesRef = React.useRef<THREE.LineSegments>(null);
  const { camera } = useThree();
  const streakCount = 160;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(5512);
    const positions = new Float32Array(streakCount * 2 * 3);

    for (let i = 0; i < streakCount; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 1.5 + rand() * 14;
      const zStart = -28 + rand() * 32;
      const length = 3.5 + rand() * 7.5;

      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const base = i * 6;

      positions[base] = x;
      positions[base + 1] = y;
      positions[base + 2] = zStart;
      positions[base + 3] = x;
      positions[base + 4] = y;
      positions[base + 5] = zStart - length;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.LineBasicMaterial({
      color: "#7DD3FC",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return { geometry: geo, material: mat };
  }, []);

  React.useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    const w = warpProgressRef.current;
    if (!linesRef.current) return;
    if (w > 0.01) {
      linesRef.current.visible = true;
      linesRef.current.position.copy(camera.position);
      linesRef.current.quaternion.copy(camera.quaternion);
      const bell = Math.sin(w * Math.PI);
      material.opacity = bell * 0.72;
      linesRef.current.scale.set(1, 1, 1 + bell * 2.6);
    } else {
      linesRef.current.visible = false;
      material.opacity = 0;
    }
  });

  return <lineSegments ref={linesRef} geometry={geometry} material={material} visible={false} />;
}

interface CameraControllerProps {
  activeScene: CosmosSceneId;
  warpProgressRef: React.MutableRefObject<number>;
  onTelemetry?: (t: CameraTelemetry) => void;
}

function WarpCameraController({
  activeScene,
  warpProgressRef,
  onTelemetry,
}: CameraControllerProps) {
  const { camera } = useThree();
  const controlsRef = React.useRef<OrbitControlsImpl | null>(null);
  const targetPosRef = React.useRef(new THREE.Vector3(0, 3.1, 13.5));
  const isTransitioningRef = React.useRef(false);
  const transitionElapsedRef = React.useRef(0);
  const startPosRef = React.useRef(new THREE.Vector3());
  const lastTelemetryTimeRef = React.useRef(0);
  const isFirstRenderRef = React.useRef(true);

  React.useEffect(() => {
    const meta = cosmosScenes.find((s) => s.id === activeScene) ?? cosmosScenes[0];
    const nextTarget = new THREE.Vector3(...meta.cameraPosition);
    targetPosRef.current.copy(nextTarget);

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      camera.position.copy(nextTarget);
      return;
    }

    startPosRef.current.copy(camera.position);
    transitionElapsedRef.current = 0;
    isTransitioningRef.current = true;
    warpProgressRef.current = 0.02;
  }, [activeScene, camera, warpProgressRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (isTransitioningRef.current) {
      transitionElapsedRef.current += dt;
      const duration = 1.05;
      const progress = Math.min(transitionElapsedRef.current / duration, 1);
      warpProgressRef.current = progress < 1 ? progress : 0;

      // Smooth ease-in-out cubic fly-through
      const eased =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      const bell = Math.sin(progress * Math.PI);

      // Pull back subtly mid-warp, widen FOV, and settle into the target framing
      const lerped = new THREE.Vector3().lerpVectors(
        startPosRef.current,
        targetPosRef.current,
        eased
      );
      lerped.z += bell * 4.5;
      camera.position.copy(lerped);

      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = 48 + bell * 26;
        camera.updateProjectionMatrix();
      }

      if (controlsRef.current) {
        controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), 0.14);
        controlsRef.current.update();
      }

      if (progress >= 1) {
        isTransitioningRef.current = false;
        warpProgressRef.current = 0;
        if (camera instanceof THREE.PerspectiveCamera) {
          camera.fov = 48;
          camera.updateProjectionMatrix();
        }
      }
    }

    // Throttled live spacecraft telemetry (~6 Hz)
    const now = state.clock.getElapsedTime();
    if (onTelemetry && now - lastTelemetryTimeRef.current > 0.16) {
      lastTelemetryTimeRef.current = now;
      const spherical = new THREE.Spherical().setFromVector3(camera.position);
      onTelemetry({
        distance: Number(spherical.radius.toFixed(1)),
        azimuth: Math.round(((THREE.MathUtils.radToDeg(spherical.theta) % 360) + 360) % 360),
        elevation: Math.round(90 - THREE.MathUtils.radToDeg(spherical.phi)),
      });
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      minDistance={5.2}
      maxDistance={32}
      rotateSpeed={0.68}
      zoomSpeed={0.85}
    />
  );
}

interface CosmosCanvasProps {
  activeScene: CosmosSceneId;
  selectedPlanet: PlanetTelemetry | null;
  onSelectPlanet: (planet: PlanetTelemetry) => void;
  cinematicMode: boolean;
  onTelemetry: (telemetry: CameraTelemetry) => void;
}

export default function CosmosCanvas({
  activeScene,
  selectedPlanet,
  onSelectPlanet,
  cinematicMode,
  onTelemetry,
}: CosmosCanvasProps) {
  const [isMobile, setIsMobile] = React.useState(false);
  const warpProgressRef = React.useRef(0);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div className="fixed inset-0 h-screen w-screen bg-[#03050A]">
      <Canvas
        camera={{ position: [0, 3.1, 13.5], fov: 48, near: 0.1, far: 200 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: !isMobile,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#03050A"]} />
        <DeepCosmosBackdrop isMobile={isMobile} />
        <WarpStreaks warpProgressRef={warpProgressRef} />

        <WarpCameraController
          activeScene={activeScene}
          warpProgressRef={warpProgressRef}
          onTelemetry={onTelemetry}
        />

        {activeScene === "black-hole" && <BlackHoleScene isMobile={isMobile} />}
        {activeScene === "spiral-galaxy" && <SpiralGalaxyScene isMobile={isMobile} />}
        {activeScene === "planetary-system" && (
          <PlanetarySystemScene
            selectedPlanet={selectedPlanet}
            onSelectPlanet={onSelectPlanet}
            cinematicMode={cinematicMode}
          />
        )}
      </Canvas>
    </div>
  );
}
