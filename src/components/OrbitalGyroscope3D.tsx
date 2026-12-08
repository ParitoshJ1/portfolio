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

  const cyanColor = "#7DD3FC";
  const violetColor = "#A78BFA";
  const amberColor = "#F59E0B";

  const radialSegs = isMobile ? 8 : 12;
  const tubularSegs = isMobile ? 48 : 84;

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (rootRef.current) {
      const targetY = pointerRef.current.x * 0.48;
      const targetX = -pointerRef.current.y * 0.36;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetY + t * 0.14,
        dt * 3
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetX + 0.24,
        dt * 3
      );
    }

    if (outerRingRef.current) outerRingRef.current.rotation.z = t * 0.14;
    if (midRingRef.current) {
      midRingRef.current.rotation.x = Math.PI / 3 + t * 0.22;
      midRingRef.current.rotation.y = t * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = -t * 0.3;
      innerRingRef.current.rotation.z = Math.PI / 4 + t * 0.16;
    }
    if (coreRef.current) {
      coreRef.current.rotation.x = t * 0.25;
      coreRef.current.rotation.y = t * 0.35;
    }
    if (satelliteARef.current) {
      const a = t * 0.78;
      satelliteARef.current.position.set(
        Math.cos(a) * 2.08,
        Math.sin(a) * 0.75,
        Math.sin(a) * 1.9
      );
    }
    if (satelliteBRef.current) {
      const b = -t * 0.56 + 1.4;
      satelliteBRef.current.position.set(
        Math.cos(b) * 1.56,
        Math.sin(b) * 1.56,
        Math.cos(b) * 0.45
      );
    }
  });

  return (
    <group ref={rootRef} scale={isMobile ? 0.86 : 1}>
      {/* Outer Equatorial Gimbal Ring (Ice-Cyan) */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.16, 0.016, radialSegs, tubularSegs]} />
        <meshBasicMaterial color={cyanColor} transparent opacity={0.55} />
      </mesh>

      {/* Mid Inclined Orbital Trajectory Ring (Starlight Amber) */}
      <mesh ref={midRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.72, 0.02, radialSegs, tubularSegs]} />
        <meshBasicMaterial color={amberColor} transparent opacity={0.85} />
      </mesh>

      {/* Inner Gyroscopic Ring (Nebula Violet) */}
      {!isMobile && (
        <mesh ref={innerRingRef} rotation={[0.4, Math.PI / 4, 0]}>
          <torusGeometry args={[1.25, 0.015, radialSegs, tubularSegs]} />
          <meshBasicMaterial color={violetColor} transparent opacity={0.75} />
        </mesh>
      )}

      {/* Central Wireframe Icosahedron Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.72, isMobile ? 0 : 1]} />
        <meshBasicMaterial color={cyanColor} wireframe transparent opacity={0.78} />
      </mesh>

      {/* Inner Luminous Amber Core */}
      <mesh>
        <octahedronGeometry args={[0.2, 0]} />
        <meshBasicMaterial color={amberColor} wireframe />
      </mesh>

      {/* Orbiting Telemetry Satellites */}
      <mesh ref={satelliteARef}>
        <sphereGeometry args={[0.068, 12, 12]} />
        <meshBasicMaterial color={amberColor} />
      </mesh>

      {!isMobile && (
        <mesh ref={satelliteBRef}>
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshBasicMaterial color={violetColor} />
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
      aria-label="Interactive 3D wireframe orbital gyroscope"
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
          <div className="h-36 w-36 animate-pulse rounded-full border border-dashed border-accent/40" />
        </div>
      )}
    </div>
  );
}
