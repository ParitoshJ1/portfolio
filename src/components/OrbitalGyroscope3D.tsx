"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTheme } from "next-themes";
import * as THREE from "three";

interface GyroSceneProps {
  isDark: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function GyroscopeSculpture({ isDark, isMobile, pointerRef }: GyroSceneProps) {
  const rootRef = React.useRef<THREE.Group>(null);
  const outerRingRef = React.useRef<THREE.Mesh>(null);
  const midRingRef = React.useRef<THREE.Mesh>(null);
  const innerRingRef = React.useRef<THREE.Mesh>(null);
  const coreRef = React.useRef<THREE.Mesh>(null);
  const satelliteARef = React.useRef<THREE.Mesh>(null);
  const satelliteBRef = React.useRef<THREE.Mesh>(null);

  const primaryColor = isDark ? "#D48642" : "#B56B2D";
  const secondaryColor = isDark ? "#B8ABA0" : "#5F544B";
  const highlightColor = isDark ? "#E59A54" : "#8F501D";

  const radialSegs = isMobile ? 8 : 12;
  const tubularSegs = isMobile ? 48 : 80;

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (rootRef.current) {
      const targetY = pointerRef.current.x * 0.45;
      const targetX = -pointerRef.current.y * 0.35;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetY + t * 0.12,
        dt * 3
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetX + 0.22,
        dt * 3
      );
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.14;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.x = Math.PI / 3 + t * 0.22;
      midRingRef.current.rotation.y = t * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = -t * 0.32;
      innerRingRef.current.rotation.z = Math.PI / 4 + t * 0.16;
    }
    if (coreRef.current) {
      coreRef.current.rotation.x = t * 0.28;
      coreRef.current.rotation.y = t * 0.38;
    }
    if (satelliteARef.current) {
      const a = t * 0.75;
      satelliteARef.current.position.set(
        Math.cos(a) * 2.05,
        Math.sin(a) * 0.75,
        Math.sin(a) * 1.9
      );
    }
    if (satelliteBRef.current) {
      const b = -t * 0.55 + 1.4;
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
        <torusGeometry args={[2.15, 0.016, radialSegs, tubularSegs]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.55} />
      </mesh>

      {/* Mid Inclined Orbital Trajectory Ring */}
      <mesh ref={midRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.72, 0.02, radialSegs, tubularSegs]} />
        <meshBasicMaterial color={primaryColor} transparent opacity={0.85} />
      </mesh>

      {/* Inner Gyroscopic Ring */}
      {!isMobile && (
        <mesh ref={innerRingRef} rotation={[0.4, Math.PI / 4, 0]}>
          <torusGeometry args={[1.25, 0.014, radialSegs, tubularSegs]} />
          <meshBasicMaterial color={highlightColor} transparent opacity={0.65} />
        </mesh>
      )}

      {/* Central Wireframe Icosahedron Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.72, isMobile ? 0 : 1]} />
        <meshBasicMaterial
          color={primaryColor}
          wireframe
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Inner Solid Core Point */}
      <mesh>
        <octahedronGeometry args={[0.2, 0]} />
        <meshBasicMaterial color={highlightColor} wireframe />
      </mesh>

      {/* Orbiting Telemetry Nodes */}
      <mesh ref={satelliteARef}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshBasicMaterial color={highlightColor} />
      </mesh>

      {!isMobile && (
        <mesh ref={satelliteBRef}>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshBasicMaterial color={secondaryColor} />
        </mesh>
      )}
    </group>
  );
}

export default function OrbitalGyroscope3D() {
  const { resolvedTheme } = useTheme();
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

  const isDark = mounted && resolvedTheme === "dark";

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
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          gl={{ alpha: true, antialias: !isMobile, powerPreference: "high-performance" }}
          style={{ background: "transparent" }}
        >
          <GyroscopeSculpture
            isDark={isDark}
            isMobile={isMobile}
            pointerRef={pointerRef}
          />
        </Canvas>
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div className="h-36 w-36 animate-pulse rounded-full border border-dashed border-accent/40" />
        </div>
      )}
    </div>
  );
}
