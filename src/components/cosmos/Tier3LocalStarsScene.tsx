"use client";

import * as React from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  REAL_NEARBY_STARS,
  CONSTELLATION_SETS,
  bvToHex,
  starToCartesian,
  type RealStarEntry,
} from "@/data/cosmosCatalog";
import type { QualityProfile } from "./qualityConfig";
import { InterstellarPhenomena } from "./InterstellarPhenomena";
import type { InterstellarPhenomenonMeta } from "@/data/cosmosPhenomena";

interface Tier3LocalStarsSceneProps {
  quality: QualityProfile;
  showConstellations: boolean;
  selectedStar: RealStarEntry | null;
  onSelectStar: (star: RealStarEntry) => void;
  selectedPhenomenon: InterstellarPhenomenonMeta | null;
  onSelectPhenomenon: (meta: InterstellarPhenomenonMeta) => void;
  novaTriggerCount: number;
  onPulsarBeat?: (intensity: number) => void;
  onNovaFluxUpdate?: (flux: number) => void;
  cinematicMode: boolean;
}

export function Tier3LocalStarsScene({
  quality,
  showConstellations,
  selectedStar,
  onSelectStar,
  selectedPhenomenon,
  onSelectPhenomenon,
  novaTriggerCount,
  onPulsarBeat,
  onNovaFluxUpdate,
  cinematicMode,
}: Tier3LocalStarsSceneProps) {
  // Precompute 3D Cartesian coordinates for all catalog stars
  const starPositions = React.useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    REAL_NEARBY_STARS.forEach((star) => {
      map.set(star.id, starToCartesian(star.raHours, star.decDeg, star.distanceLy));
    });
    return map;
  }, []);

  // Build 3D LineSegments geometries for Orion, Ursa Major, and Cassiopeia
  const constellationLines = React.useMemo(() => {
    return CONSTELLATION_SETS.map((constellation) => {
      const pts: number[] = [];
      constellation.edges.forEach(([aId, bId]) => {
        const a = starPositions.get(aId);
        const b = starPositions.get(bId);
        if (a && b) {
          pts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: constellation.color,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      return { id: constellation.id, obj: new THREE.LineSegments(geo, mat), geo, mat };
    });
  }, [starPositions]);

  React.useEffect(() => {
    return () => {
      constellationLines.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
    };
  }, [constellationLines]);

  return (
    <group>
      {/* Subtle Concentric Astrometric Distance Shells around Sol (10 ly, 50 ly, 250 ly) */}
      {[
        { ly: 10, r: 3.8 * Math.log(1 + 10 * 0.9) },
        { ly: 50, r: 3.8 * Math.log(1 + 50 * 0.9) },
        { ly: 250, r: 3.8 * Math.log(1 + 250 * 0.9) },
      ].map(({ ly, r }) => (
        <mesh key={ly} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.014, 8, 128]} />
          <meshBasicMaterial color="#64748B" transparent opacity={0.14} />
        </mesh>
      ))}

      {/* 3D Constellation Vectors (warp & break apart as camera orbits away from Sol!) */}
      {showConstellations &&
        constellationLines.map(({ id, obj }) => (
          <primitive key={id} object={obj} />
        ))}

      {/* Real Catalog Stars plotted in true 3D Cartesian coordinates */}
      {REAL_NEARBY_STARS.map((star) => {
        const pos = starPositions.get(star.id) ?? [0, 0, 0];
        const color = bvToHex(star.bv);
        const isSelected = selectedStar?.id === star.id;
        const isSol = star.id === "sol";
        const coreRadius = isSol ? 0.36 : star.prominent ? 0.28 : 0.19;

        return (
          <group key={star.id} position={pos}>
            {/* Star Photosphere Core */}
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectStar(star);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
            >
              <sphereGeometry args={[coreRadius, 18, 18]} />
              <meshBasicMaterial color={color} />
            </mesh>

            {/* Selective / Full Halo Glow */}
            {quality.bloomLayers >= 1 && (
              <mesh>
                <sphereGeometry args={[coreRadius * 2.1, 16, 16]} />
                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={isSelected || isSol ? 0.28 : 0.14}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Selection / Sol Reference Reticle */}
            {(isSelected || isSol) && (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[coreRadius * 2.4, coreRadius * 2.65, 36]} />
                <meshBasicMaterial
                  color={isSol ? "#D4A373" : "#F1F5F9"}
                  side={THREE.DoubleSide}
                  transparent
                  opacity={0.7}
                />
              </mesh>
            )}

            {/* Labels for Prominent Stars & Selected Star */}
            {!cinematicMode && (star.prominent || isSelected) && (
              <Html
                position={[0, coreRadius + 0.45, 0]}
                center
                distanceFactor={26}
                zIndexRange={[10, 0]}
              >
                <button
                  type="button"
                  onClick={() => onSelectStar(star)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9.5px] backdrop-blur-md transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#D4A373] bg-[#04060C]/95 text-[#F1F5F9]"
                      : isSol
                      ? "border-[#D4A373]/55 bg-[#04060C]/90 text-[#D4A373]"
                      : "border-white/15 bg-[#020308]/75 text-[#94A3B8] hover:border-white/40 hover:text-[#F1F5F9]"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span>{star.name}</span>
                  {star.distanceLy > 0 && (
                    <span className="text-[8.5px] opacity-70">
                      {star.distanceLy >= 100
                        ? `${Math.round(star.distanceLy)} ly`
                        : `${star.distanceLy.toFixed(1)} ly`}
                    </span>
                  )}
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* High-Energy Interstellar Phenomena: Supernova Remnant, Spinning Pulsar & Classical Nova */}
      <InterstellarPhenomena
        quality={quality}
        selectedPhenomenon={selectedPhenomenon}
        onSelectPhenomenon={onSelectPhenomenon}
        novaTriggerCount={novaTriggerCount}
        onPulsarBeat={onPulsarBeat}
        onNovaFluxUpdate={onNovaFluxUpdate}
        cinematicMode={cinematicMode}
      />
    </group>
  );
}
