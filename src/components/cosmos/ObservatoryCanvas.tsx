"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { DeepSpaceLandmark, WavelengthBand } from "@/data/cosmos";
import { BlackHoleLab, type BlackHoleParams } from "./BlackHoleLab";
import { DeepSpaceLandmarkMap } from "./DeepSpaceLandmarkMap";

export type ObservatoryMode = "black-hole-lab" | "landmark-map";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function DeepFieldStarDome({
  isMobile,
  wavelength,
}: {
  isMobile: boolean;
  wavelength: WavelengthBand;
}) {
  const count = isMobile ? 1400 : 2800;

  const { geometry, material } = React.useMemo(() => {
    const rand = mulberry32(6041);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const ob = new THREE.Color("#DCEBFF");
    const af = new THREE.Color("#F1F5F9");
    const g = new THREE.Color("#FFF6E5");
    const km = new THREE.Color("#D4A373");

    for (let i = 0; i < count; i++) {
      const r = 55 + rand() * 90;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const i3 = i * 3;
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.cos(phi);
      positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const roll = rand();
      const c = roll < 0.2 ? ob : roll < 0.65 ? af : roll < 0.85 ? g : km;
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

  React.useEffect(() => {
    // Subtle spectral tint shift across the deep-field dome
    if (wavelength === "infrared") material.color.set("#FFE4C4");
    else if (wavelength === "radio") material.color.set("#FDE68A");
    else if (wavelength === "xray") material.color.set("#BFDBFE");
    else material.color.set("#FFFFFF");
  }, [wavelength, material]);

  return <points geometry={geometry} material={material} />;
}

interface FlightControllerProps {
  mode: ObservatoryMode;
  selectedLandmark: DeepSpaceLandmark;
  onCameraDistance: (distance: number) => void;
}

function ObservatoryFlightController({
  mode,
  selectedLandmark,
  onCameraDistance,
}: FlightControllerProps) {
  const { camera } = useThree();
  const controlsRef = React.useRef<OrbitControlsImpl | null>(null);
  const desiredCamPosRef = React.useRef(new THREE.Vector3(0, 3.0, 14.2));
  const desiredTargetRef = React.useRef(new THREE.Vector3(0, 0, 0));
  const flyingRef = React.useRef(false);
  const lastReportRef = React.useRef(0);

  // Trigger smooth camera glide whenever mode or landmark target changes
  React.useEffect(() => {
    if (mode === "black-hole-lab") {
      desiredTargetRef.current.set(0, 0, 0);
      desiredCamPosRef.current.set(0, 3.0, 14.2);
      flyingRef.current = true;
    } else {
      const [lx, ly, lz] = selectedLandmark.position;
      desiredTargetRef.current.set(lx, ly, lz);
      desiredCamPosRef.current.set(lx + 4.5, ly + 3.2, lz + 9.8);
      flyingRef.current = true;
    }
  }, [mode, selectedLandmark]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (flyingRef.current && controlsRef.current) {
      camera.position.lerp(desiredCamPosRef.current, dt * 3.2);
      controlsRef.current.target.lerp(desiredTargetRef.current, dt * 3.6);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredCamPosRef.current) < 0.08 &&
        controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.08
      ) {
        flyingRef.current = false;
      }
    }

    // Report live camera distance to Black Hole center (~6 Hz) for time dilation calculation
    const now = state.clock.getElapsedTime();
    if (now - lastReportRef.current > 0.16) {
      lastReportRef.current = now;
      onCameraDistance(camera.position.length());
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.055}
      enablePan={mode === "landmark-map"}
      minDistance={4.8}
      maxDistance={mode === "landmark-map" ? 58 : 28}
      rotateSpeed={0.65}
      zoomSpeed={0.85}
      onStart={() => {
        // Yield immediately if user grabs the camera mid-flight
        flyingRef.current = false;
      }}
    />
  );
}

interface ObservatoryCanvasProps {
  mode: ObservatoryMode;
  bhParams: BlackHoleParams;
  wavelength: WavelengthBand;
  selectedLandmark: DeepSpaceLandmark;
  onSelectLandmark: (landmark: DeepSpaceLandmark) => void;
  cinematicMode: boolean;
  onCameraDistance: (distance: number) => void;
}

export default function ObservatoryCanvas({
  mode,
  bhParams,
  wavelength,
  selectedLandmark,
  onSelectLandmark,
  cinematicMode,
  onCameraDistance,
}: ObservatoryCanvasProps) {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div className="h-full w-full bg-[#020308]">
      <Canvas
        camera={{ position: [0, 3.0, 14.2], fov: 46, near: 0.1, far: 260 }}
        dpr={[1, 1.5]}
        gl={{ antialias: !isMobile, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#020308"]} />
        <DeepFieldStarDome isMobile={isMobile} wavelength={wavelength} />

        <ObservatoryFlightController
          mode={mode}
          selectedLandmark={selectedLandmark}
          onCameraDistance={onCameraDistance}
        />

        {mode === "black-hole-lab" ? (
          <BlackHoleLab
            params={bhParams}
            wavelength={wavelength}
            isMobile={isMobile}
          />
        ) : (
          <DeepSpaceLandmarkMap
            selectedLandmark={selectedLandmark}
            onSelectLandmark={onSelectLandmark}
            wavelength={wavelength}
            cinematicMode={cinematicMode}
          />
        )}
      </Canvas>
    </div>
  );
}
