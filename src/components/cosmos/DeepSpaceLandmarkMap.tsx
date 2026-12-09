"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  deepSpaceLandmarks,
  type DeepSpaceLandmark,
  type WavelengthBand,
} from "@/data/cosmos";

function bandTint(band: WavelengthBand, fallback: string) {
  switch (band) {
    case "infrared":
      return "#D4A373";
    case "radio":
      return "#F59E0B";
    case "xray":
      return "#93C5FD";
    case "optical":
    default:
      return fallback;
  }
}

function LandmarkVisual({
  landmark,
  wavelength,
  isSelected,
}: {
  landmark: DeepSpaceLandmark;
  wavelength: WavelengthBand;
  isSelected: boolean;
}) {
  const ref = React.useRef<THREE.Group>(null);
  const tint = bandTint(wavelength, landmark.highlightColor);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!ref.current) return;
    if (landmark.visualKind === "pulsar") {
      ref.current.rotation.y += dt * 3.5;
    } else if (landmark.visualKind === "galaxy") {
      ref.current.rotation.y += dt * 0.25;
    } else {
      ref.current.rotation.y += dt * 0.4;
    }
    const pulse = isSelected ? 1.15 + Math.sin(state.clock.getElapsedTime() * 2.5) * 0.04 : 1;
    ref.current.scale.setScalar(pulse);
  });

  return (
    <group ref={ref}>
      {landmark.visualKind === "smbh" && (
        <group rotation={[0.3, 0, -0.2]}>
          <mesh>
            <sphereGeometry args={[1.05, 28, 28]} />
            <meshBasicMaterial color="#020308" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.65, 0.14, 12, 64]} />
            <meshBasicMaterial color={tint} transparent opacity={0.85} />
          </mesh>
          <mesh>
            <torusGeometry args={[1.25, 0.05, 10, 64]} />
            <meshBasicMaterial color="#FFF7E8" transparent opacity={0.65} />
          </mesh>
        </group>
      )}

      {landmark.visualKind === "galaxy" && (
        <group rotation={[0.45, 0, 0.25]}>
          <mesh>
            <sphereGeometry args={[0.48, 20, 20]} />
            <meshBasicMaterial color="#FFF7E8" />
          </mesh>
          {[1.1, 1.75, 2.35].map((r, i) => (
            <mesh key={i} rotation={[Math.PI / 2, 0, i * 0.6]}>
              <torusGeometry args={[r, 0.055 - i * 0.012, 8, 64]} />
              <meshBasicMaterial
                color={tint}
                transparent
                opacity={0.62 - i * 0.14}
              />
            </mesh>
          ))}
        </group>
      )}

      {landmark.visualKind === "nebula" && (
        <group>
          <mesh position={[-0.45, 0.1, 0]} rotation={[0, 0, 0.15]}>
            <coneGeometry args={[0.42, 2.1, 14]} />
            <meshBasicMaterial color={tint} transparent opacity={0.45} wireframe />
          </mesh>
          <mesh position={[0.2, -0.15, 0.2]} rotation={[0.1, 0, -0.1]}>
            <coneGeometry args={[0.34, 1.65, 14]} />
            <meshBasicMaterial color="#F1F5F9" transparent opacity={0.35} wireframe />
          </mesh>
          <mesh position={[0.68, -0.35, -0.15]}>
            <coneGeometry args={[0.26, 1.2, 12]} />
            <meshBasicMaterial color={tint} transparent opacity={0.55} />
          </mesh>
        </group>
      )}

      {landmark.visualKind === "pulsar" && (
        <group rotation={[0.35, 0, 0.4]}>
          <mesh>
            <sphereGeometry args={[0.36, 20, 20]} />
            <meshBasicMaterial color="#F8FAFC" />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.04, 0.18, 3.8, 12, 1, true]} />
            <meshBasicMaterial
              color={tint}
              transparent
              opacity={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.3, 0.03, 8, 48]} />
            <meshBasicMaterial color={tint} transparent opacity={0.45} />
          </mesh>
        </group>
      )}

      {landmark.visualKind === "exoplanet" && (
        <group rotation={[0.25, 0, 0.12]}>
          <mesh>
            <sphereGeometry args={[0.78, 28, 28]} />
            <meshBasicMaterial color={tint} wireframe transparent opacity={0.55} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.66, 24, 24]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.35, 0.02, 8, 64]} />
            <meshBasicMaterial color="#D4A373" transparent opacity={0.6} />
          </mesh>
        </group>
      )}

      {landmark.visualKind === "quasar" && (
        <group rotation={[0.2, 0, -0.3]}>
          <mesh>
            <sphereGeometry args={[0.92, 28, 28]} />
            <meshBasicMaterial color="#FFFBEB" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.95, 0.12, 12, 64]} />
            <meshBasicMaterial color={tint} transparent opacity={0.9} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.05, 0.35, 5.5, 12, 1, true]} />
            <meshBasicMaterial
              color={tint}
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {landmark.visualKind === "probe" && (
        <group rotation={[0.4, 0.5, 0]}>
          {/* High-gain parabolic dish */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.85, 0.28, 24, 1, true]} />
            <meshBasicMaterial
              color="#F1F5F9"
              wireframe
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Magnetometer boom */}
          <mesh position={[0, 0, -1.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 2.2, 8]} />
            <meshBasicMaterial color="#D4A373" />
          </mesh>
          <mesh position={[0, 0, 0.3]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshBasicMaterial color="#D4A373" wireframe />
          </mesh>
        </group>
      )}
    </group>
  );
}

interface DeepSpaceLandmarkMapProps {
  selectedLandmark: DeepSpaceLandmark;
  onSelectLandmark: (landmark: DeepSpaceLandmark) => void;
  wavelength: WavelengthBand;
  cinematicMode: boolean;
}

export function DeepSpaceLandmarkMap({
  selectedLandmark,
  onSelectLandmark,
  wavelength,
  cinematicMode,
}: DeepSpaceLandmarkMapProps) {
  // Subtle coordinate reference lines connecting landmarks to Galactic Center (Sgr A*)
  const constellationLinesGeo = React.useMemo(() => {
    const pts: number[] = [];
    deepSpaceLandmarks.forEach((lm) => {
      if (lm.id === "sgr-a") return;
      pts.push(0, 0, 0, lm.position[0], lm.position[1], lm.position[2]);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, []);

  React.useEffect(() => {
    return () => {
      constellationLinesGeo.dispose();
    };
  }, [constellationLinesGeo]);

  return (
    <group>
      {/* Subtle Astrometric Vector Lines */}
      <lineSegments geometry={constellationLinesGeo}>
        <lineBasicMaterial
          color="#94A3B8"
          transparent
          opacity={0.1}
          depthWrite={false}
        />
      </lineSegments>

      {/* 7 Real Astronomical Targets */}
      {deepSpaceLandmarks.map((landmark) => {
        const isSelected = selectedLandmark.id === landmark.id;
        return (
          <group
            key={landmark.id}
            position={landmark.position}
            onClick={(e) => {
              e.stopPropagation();
              onSelectLandmark(landmark);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
            }}
          >
            <LandmarkVisual
              landmark={landmark}
              wavelength={wavelength}
              isSelected={isSelected}
            />

            {/* Target Reticle Ring */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.1, 2.18, 48]} />
              <meshBasicMaterial
                color={isSelected ? "#D4A373" : "#94A3B8"}
                transparent
                opacity={isSelected ? 0.65 : 0.16}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Interactive Astrometric Pin */}
            {!cinematicMode && (
              <Html
                position={[0, 2.35, 0]}
                center
                distanceFactor={26}
                zIndexRange={[10, 0]}
              >
                <button
                  type="button"
                  onClick={() => onSelectLandmark(landmark)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wide backdrop-blur-md transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#D4A373] bg-[#06080E]/95 text-[#F1F5F9] shadow-[0_0_16px_rgba(212,163,115,0.3)]"
                      : "border-white/15 bg-[#020308]/80 text-[#94A3B8] hover:border-white/35 hover:text-[#F1F5F9]"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isSelected ? "#D4A373" : landmark.highlightColor,
                    }}
                  />
                  <span>{landmark.name}</span>
                  <span className="text-[9px] opacity-70">{landmark.distance}</span>
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}
