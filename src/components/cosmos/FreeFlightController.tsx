"use client";

import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";

export interface FlightSpeedPreset {
  id: string;
  label: string;
  unitsPerSecond: number;
}

export const FLIGHT_SPEED_PRESETS: FlightSpeedPreset[] = [
  { id: "sublight", label: "Sub-light km/s", unitsPerSecond: 3.5 },
  { id: "c", label: "1c", unitsPerSecond: 9.0 },
  { id: "100lys", label: "100 ly/s", unitsPerSecond: 20.0 },
  { id: "10000lys", label: "10,000 ly/s", unitsPerSecond: 42.0 },
];

interface FreeFlightControllerProps {
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
  /** Index 0..3 into FLIGHT_SPEED_PRESETS (or continuous slider 0..3) */
  speedLevel: number;
  /** Minimum radial distance clamp from origin (e.g. Black Hole horizon safety) */
  minOriginDistance?: number;
  /** Maximum radial distance clamp from origin */
  maxOriginDistance?: number;
  enabled?: boolean;
  onUserFly?: () => void;
}

export function FreeFlightController({
  controlsRef,
  speedLevel,
  minOriginDistance = 0,
  maxOriginDistance = 120,
  enabled = true,
  onUserFly,
}: FreeFlightControllerProps) {
  const { camera } = useThree();
  const keysRef = React.useRef<Set<string>>(new Set());
  const velocityRef = React.useRef(new THREE.Vector3());
  const forwardVec = React.useMemo(() => new THREE.Vector3(), []);
  const rightVec = React.useMemo(() => new THREE.Vector3(), []);
  const upVec = React.useMemo(() => new THREE.Vector3(), []);
  const moveDir = React.useMemo(() => new THREE.Vector3(), []);

  React.useEffect(() => {
    const isInputFocused = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isInputFocused(e.target)) return;
      const code = e.code;
      if (
        code === "KeyW" ||
        code === "KeyA" ||
        code === "KeyS" ||
        code === "KeyD" ||
        code === "KeyQ" ||
        code === "KeyE" ||
        code === "ShiftLeft" ||
        code === "ShiftRight"
      ) {
        keysRef.current.add(code);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useFrame((_, delta) => {
    if (!enabled) return;
    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;

    moveDir.set(0, 0, 0);
    camera.getWorldDirection(forwardVec).normalize();
    rightVec.crossVectors(forwardVec, camera.up).normalize();
    upVec.copy(camera.up).normalize();

    if (keys.has("KeyW")) moveDir.add(forwardVec);
    if (keys.has("KeyS")) moveDir.sub(forwardVec);
    if (keys.has("KeyD")) moveDir.add(rightVec);
    if (keys.has("KeyA")) moveDir.sub(rightVec);
    if (keys.has("KeyE")) moveDir.add(upVec);
    if (keys.has("KeyQ")) moveDir.sub(upVec);

    // Smooth logarithmic speed interpolation across slider [0..3]
    const baseSpeed = 3.2 * Math.pow(2.35, speedLevel);
    const boost =
      keys.has("ShiftLeft") || keys.has("ShiftRight") ? 2.8 : 1.0;

    if (moveDir.lengthSq() > 0.0001) {
      moveDir.normalize().multiplyScalar(baseSpeed * boost);
      velocityRef.current.lerp(moveDir, Math.min(1, dt * 8.5));
      onUserFly?.();
    } else {
      // Smooth space inertia damping
      velocityRef.current.multiplyScalar(Math.exp(-dt * 7.5));
    }

    if (velocityRef.current.lengthSq() > 0.00001) {
      const step = velocityRef.current.clone().multiplyScalar(dt);
      const nextPos = camera.position.clone().add(step);

      // Optional radial safety clamps
      const nextDist = nextPos.length();
      if (minOriginDistance > 0 && nextDist < minOriginDistance) {
        nextPos.normalize().multiplyScalar(minOriginDistance);
        step.subVectors(nextPos, camera.position);
      } else if (nextDist > maxOriginDistance) {
        nextPos.normalize().multiplyScalar(maxOriginDistance);
        step.subVectors(nextPos, camera.position);
      }

      camera.position.add(step);
      if (controlsRef.current) {
        controlsRef.current.target.add(step);
        controlsRef.current.update();
      }
    }
  });

  return null;
}
