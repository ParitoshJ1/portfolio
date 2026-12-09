"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface GyroSceneProps {
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function GyroscopeSculpture({ isMobile, pointerRef }: GyroSceneProps) {
  const rootRef = React.useRef<THREE.Group>(null);
  const outerRingRef = React.useRef<THREE.Mesh>(null);
  const midRingRef = React.useRef<THREE.Mesh>(null);
  const innerRingRef = React.useRef<THREE.Mesh>(null);
  const coreRef = React.useRef<THREE.Mesh>(null);
  const satelliteARef = React.useRef<THREE.Mesh>(null);
  const satelliteBRef = React.useRef<THREE.Mesh>(null);

  // Restrained NASA/SpaceX mission-telemetry palette
  const silverColor = "#94A3B8";
  const starlightColor = "#E2E8F0";
  const goldColor = "#D4A373";

  const radialSegs = isMobile ? 8 : 12;
  const tubularSegs = isMobile ? 48 : 88;

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (rootRef.current) {
      const targetY = pointerRef.current.x * 0.42;
      const targetX = -pointerRef.current.y * 0.32;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetY + t * 0.1,
        dt * 2.6
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetX + 0.24,
        dt * 2.6
      );
    }

    if (outerRingRef.current) outerRingRef.current.rotation.z = t * 0.1;
    if (midRingRef.current) {
      midRingRef.current.rotation.x = Math.PI / 3 + t * 0.16;
      midRingRef.current.rotation.y = t * 0.13;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = -t * 0.22;
      innerRingRef.current.rotation.z = Math.PI / 4 + t * 0.12;
    }
    if (coreRef.current) {
      coreRef.current.rotation.x = t * 0.18;
      coreRef.current.rotation.y = t * 0.24;
    }
    if (satelliteARef.current) {
      const a = t * 0.62;
      satelliteARef.current.position.set(
        Math.cos(a) * 2.08,
        Math.sin(a) * 0.72,
        Math.sin(a) * 1.9
      );
    }
    if (satelliteBRef.current) {
      const b = -t * 0.44 + 1.4;
      satelliteBRef.current.position.set(
        Math.cos(b) * 1.55,
        Math.sin(b) * 1.55,
        Math.cos(b) * 0.45
      );
    }
  });

  return (
    <group ref={rootRef} scale={isMobile ? 0.86 : 1}>
      {/* Outer Equatorial Gimbal Ring */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.16, 0.012, radialSegs, tubularSegs]} />
        <meshBasicMaterial color={silverColor} transparent opacity={0.42} />
      </mesh>

      {/* Mid Inclined Orbital Trajectory Ring (Celestial Gold) */}
      <mesh ref={midRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.72, 0.016, radialSegs, tubularSegs]} />
        <meshBasicMaterial color={goldColor} transparent opacity={0.78} />
      </mesh>

      {/* Inner Gyroscopic Ring */}
      {!isMobile && (
        <mesh ref={innerRingRef} rotation={[0.4, Math.PI / 4, 0]}>
          <torusGeometry args={[1.24, 0.011, radialSegs, tubularSegs]} />
          <meshBasicMaterial color={starlightColor} transparent opacity={0.48} />
        </mesh>
      )}

      {/* Central Wireframe Icosahedron Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.7, isMobile ? 0 : 1]} />
        <meshBasicMaterial color={silverColor} wireframe transparent opacity={0.45} />
      </mesh>

      {/* Inner Celestial Gold Reference Node */}
      <mesh>
        <octahedronGeometry args={[0.18, 0]} />
        <meshBasicMaterial color={goldColor} wireframe />
      </mesh>

      {/* Orbiting Telemetry Satellites */}
      <mesh ref={satelliteARef}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color={goldColor} />
      </mesh>

      {!isMobile && (
        <mesh ref={satelliteBRef}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshBasicMaterial color={starlightColor} />
        </mesh>
      )}
    </group>
  );
}

export default function OrbitalGyroscope3D() {
  const [mounted, setMounted] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const pointerRef = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D orbital telemetry gyroscope"
    >
      {mounted ? (
        <Canvas
          camera={{ position: [0, 0, 5.6], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: !isMobile, powerPreference: "high-performance" }}
          style={{ background: "transparent" }}
        >
          <GyroscopeSculpture isMobile={isMobile} pointerRef={pointerRef} />
        </Canvas>
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div className="h-36 w-36 animate-pulse rounded-full border border-dashed border-white/20" />
        </div>
      )}
    </div>
  );
}
