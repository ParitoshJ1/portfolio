"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import * as satellite from "satellite.js";
import type {
  SatelliteGroupId,
  SatelliteTleRecord,
  SatellitesApiResponse,
} from "@/app/api/satellites/route";
import type { QualityProfile } from "./qualityConfig";

export interface SelectedSatelliteInfo {
  id: string;
  name: string;
  group: SatelliteGroupId;
  altitudeKm: number;
  velocityKms: number;
  inclinationDeg: number;
  periodMin: number;
}

export interface SatelliteSubToggles {
  stations: boolean;
  gps: boolean;
  starlink: boolean;
  geo: boolean;
}

const EARTH_RADIUS_KM = 6371;
const EARTH_SCENE_RADIUS = 2.25;

/**
 * Convert ECI (km) to visually navigable 3D Earth-centered scene coordinates.
 * Preserves authentic 3D orbital planes & ECI direction while gently log-compressing
 * MEO (20,200 km) & GEO (35,786 km) so all shells fit crisply around Earth.
 */
function eciKmToScene(
  eci: { x: number; y: number; z: number },
  out: THREE.Vector3
) {
  const rKm = Math.sqrt(eci.x * eci.x + eci.y * eci.y + eci.z * eci.z);
  const altKm = Math.max(150, rKm - EARTH_RADIUS_KM);
  const sceneR = EARTH_SCENE_RADIUS + 0.16 + Math.log1p(altKm / 850) * 1.38;
  const scale = rKm > 0 ? sceneR / rKm : 0;
  // Map ECI (x, y equatorial, z polar) -> Three.js (x, z equatorial, y polar)
  out.set(eci.x * scale, eci.z * scale, -eci.y * scale);
}

interface ParsedSat {
  rec: SatelliteTleRecord;
  satrec: satellite.SatRec;
  inclinationDeg: number;
  periodMin: number;
}

function getStarlinkCap(quality: QualityProfile): number {
  if (quality.id === "lite") return 40;
  if (quality.id === "balanced") return 120;
  return 250;
}

const GROUP_COLORS: Record<SatelliteGroupId, string> = {
  stations: "#D4A373",
  gps: "#93C5FD",
  starlink: "#E2E8F0",
  geo: "#A78BFA",
};

interface LiveSatellitesLayerProps {
  enabled: boolean;
  subToggles: SatelliteSubToggles;
  quality: QualityProfile;
  selectedSat: SelectedSatelliteInfo | null;
  onSelectSat: (sat: SelectedSatelliteInfo | null) => void;
  cinematicMode: boolean;
  onSourceLoaded?: (source: "live" | "fallback", total: number) => void;
}

export function LiveSatellitesLayer({
  enabled,
  subToggles,
  quality,
  selectedSat,
  onSelectSat,
  cinematicMode,
  onSourceLoaded,
}: LiveSatellitesLayerProps) {
  const [rawSats, setRawSats] = React.useState<SatelliteTleRecord[]>([]);

  React.useEffect(() => {
    if (!enabled || rawSats.length > 0) return;
    let active = true;
    fetch("/api/satellites")
      .then((res) => res.json())
      .then((json: SatellitesApiResponse) => {
        if (!active) return;
        setRawSats(json.satellites || []);
        onSourceLoaded?.(json.source, (json.satellites || []).length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [enabled, rawSats.length, onSourceLoaded]);

  // Parse TLEs into SGP4 satrecs respecting quality caps & group toggles
  const activeSats = React.useMemo<ParsedSat[]>(() => {
    if (!enabled || rawSats.length === 0) return [];
    const starlinkCap = getStarlinkCap(quality);
    let starlinkCount = 0;
    const parsed: ParsedSat[] = [];

    for (const rec of rawSats) {
      if (!subToggles[rec.group]) continue;
      if (rec.group === "starlink") {
        if (starlinkCount >= starlinkCap) continue;
        starlinkCount++;
      }
      try {
        const satrec = satellite.twoline2satrec(rec.line1, rec.line2);
        const incDeg = THREE.MathUtils.radToDeg(satrec.inclo || 0);
        // satrec.no is mean motion in radians/minute
        const periodMin = satrec.no > 0 ? (2 * Math.PI) / satrec.no : 92.6;
        parsed.push({
          rec,
          satrec,
          inclinationDeg: Number(incDeg.toFixed(2)),
          periodMin: Number(periodMin.toFixed(1)),
        });
      } catch {
        // Skip malformed TLE entries
      }
    }
    return parsed;
  }, [enabled, rawSats, subToggles, quality]);

  // Separate stations (rendered as individual interactive meshes + trajectory arcs)
  // vs constellation shells (rendered via GPU InstancedMesh for 60 FPS!)
  const stationSats = React.useMemo(
    () => activeSats.filter((s) => s.rec.group === "stations"),
    [activeSats]
  );

  const shellSats = React.useMemo(
    () => activeSats.filter((s) => s.rec.group !== "stations"),
    [activeSats]
  );

  // Build predicted orbital trajectory arcs for Stations & Selected Satellite
  const trajectoryArcs = React.useMemo(() => {
    const targets: ParsedSat[] = [...stationSats.slice(0, 4)];
    if (selectedSat) {
      const found = shellSats.find((s) => s.rec.id === selectedSat.id);
      if (found) targets.push(found);
    }

    const nowMs = Date.now();
    const tmp = new THREE.Vector3();

    return targets.map((sat) => {
      const steps = 96;
      const pts: number[] = [];
      const periodMs = sat.periodMin * 60 * 1000;
      for (let i = 0; i <= steps; i++) {
        const t = new Date(nowMs + (i / steps) * periodMs);
        const pv = satellite.propagate(sat.satrec, t);
        if (pv && pv.position && typeof pv.position !== "boolean") {
          eciKmToScene(pv.position, tmp);
          pts.push(tmp.x, tmp.y, tmp.z);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color:
          selectedSat?.id === sat.rec.id
            ? "#F8FAFC"
            : GROUP_COLORS[sat.rec.group],
        transparent: true,
        opacity: selectedSat?.id === sat.rec.id ? 0.65 : 0.34,
        depthWrite: false,
      });
      return { id: sat.rec.id, line: new THREE.Line(geo, mat), geo, mat };
    });
  }, [stationSats, shellSats, selectedSat]);

  React.useEffect(() => {
    return () => {
      trajectoryArcs.forEach((a) => {
        a.geo.dispose();
        a.mat.dispose();
      });
    };
  }, [trajectoryArcs]);

  // InstancedMesh for GPS + Starlink + GEO constellations
  const instancedRef = React.useRef<THREE.InstancedMesh>(null);
  const stationRefs = React.useRef<Map<string, THREE.Group>>(new Map());
  const dummy = React.useMemo(() => new THREE.Object3D(), []);
  const posVec = React.useMemo(() => new THREE.Vector3(), []);
  const simOffsetMsRef = React.useRef(0);

  // Assign per-instance constellation colors whenever shell list changes
  React.useEffect(() => {
    if (!instancedRef.current) return;
    const color = new THREE.Color();
    shellSats.forEach((sat, idx) => {
      color.set(
        selectedSat?.id === sat.rec.id
          ? "#D4A373"
          : GROUP_COLORS[sat.rec.group]
      );
      instancedRef.current?.setColorAt(idx, color);
    });
    if (instancedRef.current.instanceColor) {
      instancedRef.current.instanceColor.needsUpdate = true;
    }
  }, [shellSats, selectedSat]);

  const computeSatTelemetry = React.useCallback(
    (sat: ParsedSat): SelectedSatelliteInfo => {
      const now = new Date(Date.now() + simOffsetMsRef.current);
      const pv = satellite.propagate(sat.satrec, now);
      let altitudeKm = 420;
      let velocityKms = 7.66;
      if (
        pv &&
        pv.position &&
        pv.velocity &&
        typeof pv.position !== "boolean" &&
        typeof pv.velocity !== "boolean"
      ) {
        const gmst = satellite.gstime(now);
        const geo = satellite.eciToGeodetic(pv.position, gmst);
        altitudeKm = Math.round(geo.height);
        const v = pv.velocity;
        velocityKms = Number(
          Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z).toFixed(2)
        );
      }
      return {
        id: sat.rec.id,
        name: sat.rec.name,
        group: sat.rec.group,
        altitudeKm,
        velocityKms,
        inclinationDeg: sat.inclinationDeg,
        periodMin: sat.periodMin,
      };
    },
    []
  );

  // Propagate real SGP4 positions gently accelerated (30x real time so orbital motion is visibly alive!)
  useFrame((_, delta) => {
    if (!enabled) return;
    const dt = Math.min(delta, 0.05);
    simOffsetMsRef.current += dt * 30 * 1000;
    const now = new Date(Date.now() + simOffsetMsRef.current);

    // Propagate Space Stations
    for (const sat of stationSats) {
      const grp = stationRefs.current.get(sat.rec.id);
      if (!grp) continue;
      const pv = satellite.propagate(sat.satrec, now);
      if (pv && pv.position && typeof pv.position !== "boolean") {
        eciKmToScene(pv.position, posVec);
        grp.position.copy(posVec);
      }
    }

    // Propagate Constellation Shells (InstancedMesh)
    if (instancedRef.current && shellSats.length > 0) {
      for (let i = 0; i < shellSats.length; i++) {
        const pv = satellite.propagate(shellSats[i].satrec, now);
        if (pv && pv.position && typeof pv.position !== "boolean") {
          eciKmToScene(pv.position, posVec);
          dummy.position.copy(posVec);
          const scale =
            selectedSat?.id === shellSats[i].rec.id
              ? 1.9
              : shellSats[i].rec.group === "starlink"
              ? 0.72
              : 1.05;
          dummy.scale.setScalar(scale);
          dummy.updateMatrix();
          instancedRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  if (!enabled) return null;

  return (
    <group>
      {/* Orbital Trajectory Arcs */}
      {trajectoryArcs.map((arc) => (
        <primitive key={arc.id} object={arc.line} />
      ))}

      {/* Space Stations (ISS, Tiangong, Hubble) */}
      {stationSats.map((sat) => {
        const isSel = selectedSat?.id === sat.rec.id;
        return (
          <group
            key={sat.rec.id}
            ref={(el) => {
              if (el) stationRefs.current.set(sat.rec.id, el);
              else stationRefs.current.delete(sat.rec.id);
            }}
          >
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectSat(computeSatTelemetry(sat));
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
            >
              <octahedronGeometry args={[isSel ? 0.095 : 0.068, 0]} />
              <meshBasicMaterial color={isSel ? "#F8FAFC" : "#D4A373"} />
            </mesh>

            {!cinematicMode && (
              <Html position={[0, 0.19, 0]} center distanceFactor={13}>
                <button
                  type="button"
                  onClick={() => onSelectSat(computeSatTelemetry(sat))}
                  className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[8.5px] backdrop-blur-md transition-colors cursor-pointer ${
                    isSel
                      ? "border-[#D4A373] bg-[#04060C]/95 text-[#F1F5F9]"
                      : "border-[#D4A373]/40 bg-[#020308]/80 text-[#D4A373] hover:text-[#F1F5F9]"
                  }`}
                >
                  {sat.rec.name}
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* Instanced Constellation Shells (GPS, Starlink, GEO) */}
      {shellSats.length > 0 && (
        <instancedMesh
          key={`shell-${shellSats.length}`}
          ref={instancedRef}
          args={[undefined, undefined, shellSats.length]}
          onClick={(e) => {
            e.stopPropagation();
            if (typeof e.instanceId === "number" && shellSats[e.instanceId]) {
              onSelectSat(computeSatTelemetry(shellSats[e.instanceId]));
            }
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[0.042, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" />
        </instancedMesh>
      )}
    </group>
  );
}
