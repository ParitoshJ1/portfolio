"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { SolarPlanetSpec } from "@/data/cosmosCatalog";
import { NAMED_MINOR_BODIES } from "@/data/cosmosPhenomena";
import type { QualityProfile } from "./qualityConfig";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createIrregularRockGeometry(): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(0.062, 0);
  const pos = geo.attributes.position;
  const rand = mulberry32(4242);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const jitter = 0.72 + rand() * 0.56;
    v.multiplyScalar(jitter);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function keplerPos(
  a: number,
  e: number,
  incDeg: number,
  periodDays: number,
  initialAnomaly: number,
  simDays: number,
  out: THREE.Vector3
) {
  const M = initialAnomaly + (simDays / periodDays) * Math.PI * 2;
  let E = M + e * Math.sin(M);
  E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const b = a * Math.sqrt(1 - e * e);
  const x = a * (Math.cos(E) - e);
  const zOrb = b * Math.sin(E);
  const inc = THREE.MathUtils.degToRad(incDeg);
  out.set(x, zOrb * Math.sin(inc), zOrb * Math.cos(inc));
}

interface BeltInstanceData {
  radius: number;
  angle: number;
  yOffset: number;
  scale: number;
  rotSpeed: number;
  orbitalRate: number;
}

function InstancedBelt({
  count,
  minR,
  maxR,
  verticalSpread,
  palette,
  seed,
  simDaysRef,
}: {
  count: number;
  minR: number;
  maxR: number;
  verticalSpread: number;
  palette: string[];
  seed: number;
  simDaysRef: React.MutableRefObject<number>;
}) {
  const meshRef = React.useRef<THREE.InstancedMesh>(null);
  const dummy = React.useMemo(() => new THREE.Object3D(), []);
  const rockGeo = React.useMemo(() => createIrregularRockGeometry(), []);

  const instances = React.useMemo<BeltInstanceData[]>(() => {
    const rand = mulberry32(seed);
    const arr: BeltInstanceData[] = [];
    for (let i = 0; i < count; i++) {
      const r = minR + rand() * (maxR - minR);
      const angle = rand() * Math.PI * 2;
      const yOffset = (rand() + rand() - 1.0) * verticalSpread;
      const scale = 0.45 + Math.pow(rand(), 2.2) * 1.9;
      const rotSpeed = 0.2 + rand() * 0.9;
      // Keplerian angular rate: inner belt rocks move faster
      const orbitalRate = 0.032 / Math.pow(r / 12.0, 1.5);
      arr.push({ radius: r, angle, yOffset, scale, rotSpeed, orbitalRate });
    }
    return arr;
  }, [count, minR, maxR, verticalSpread, seed]);

  React.useEffect(() => {
    if (!meshRef.current) return;
    const rand = mulberry32(seed + 77);
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      col.set(palette[Math.floor(rand() * palette.length)]);
      meshRef.current.setColorAt(i, col);
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [count, palette, seed]);

  React.useEffect(() => {
    return () => {
      rockGeo.dispose();
    };
  }, [rockGeo]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const simDays = simDaysRef.current;
    const t = state.clock.getElapsedTime();

    for (let i = 0; i < instances.length; i++) {
      const d = instances[i];
      const a = d.angle + simDays * d.orbitalRate * 0.04;
      dummy.position.set(Math.cos(a) * d.radius, d.yOffset, Math.sin(a) * d.radius);
      dummy.rotation.set(t * d.rotSpeed * 0.3, a + t * d.rotSpeed * 0.2, 0);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      key={`belt-${seed}-${count}`}
      ref={meshRef}
      args={[rockGeo, undefined, count]}
      frustumCulled={false}
    >
      <meshStandardMaterial roughness={0.92} metalness={0.08} />
    </instancedMesh>
  );
}

/** Active Elliptical Comet with Glowing Icy Coma + Dual Anti-Solar Tails */
function ActiveEllipticalComet({
  simDaysRef,
  cinematicMode,
}: {
  simDaysRef: React.MutableRefObject<number>;
  cinematicMode: boolean;
}) {
  const cometRef = React.useRef<THREE.Group>(null);
  const ionTailRef = React.useRef<THREE.Mesh>(null);
  const dustTailRef = React.useRef<THREE.Mesh>(null);
  const pos = React.useMemo(() => new THREE.Vector3(), []);
  const prevPos = React.useMemo(() => new THREE.Vector3(), []);
  const velDir = React.useMemo(() => new THREE.Vector3(), []);
  const antiSolar = React.useMemo(() => new THREE.Vector3(), []);
  const dustDir = React.useMemo(() => new THREE.Vector3(), []);
  const upAxis = React.useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const quat = React.useMemo(() => new THREE.Quaternion(), []);

  // Comet elliptical orbit path
  const orbitObj = React.useMemo(() => {
    const pts: number[] = [];
    const a = 16.5;
    const e = 0.72;
    const b = a * Math.sqrt(1 - e * e);
    const inc = THREE.MathUtils.degToRad(22);
    for (let i = 0; i <= 160; i++) {
      const E = (i / 160) * Math.PI * 2;
      const x = a * (Math.cos(E) - e);
      const zOrb = b * Math.sin(E);
      pts.push(x, zOrb * Math.sin(inc), zOrb * Math.cos(inc));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: "#93C5FD",
      transparent: true,
      opacity: 0.18,
    });
    return { line: new THREE.Line(geo, mat), geo, mat };
  }, []);

  React.useEffect(() => {
    return () => {
      orbitObj.geo.dispose();
      orbitObj.mat.dispose();
    };
  }, [orbitObj]);

  useFrame(() => {
    const d = simDaysRef.current;
    keplerPos(16.5, 0.72, 22, 1850, 0.9, d, pos);
    keplerPos(16.5, 0.72, 22, 1850, 0.9, d - 1.5, prevPos);

    if (cometRef.current) {
      cometRef.current.position.copy(pos);
    }

    // Dynamic solar-wind outgassing strength: intensifies dramatically near perihelion
    const distFromSun = Math.max(2.6, pos.length());
    const tailScale = THREE.MathUtils.clamp(11.5 / distFromSun, 0.45, 2.35);

    // Ionized blue plasma tail points STRICTLY away from the Sun
    antiSolar.copy(pos).normalize();
    if (ionTailRef.current) {
      quat.setFromUnitVectors(upAxis, antiSolar);
      ionTailRef.current.quaternion.copy(quat);
      ionTailRef.current.scale.set(1, tailScale, 1);
    }

    // Bright warm-white dust tail lags slightly behind orbital trajectory
    velDir.subVectors(pos, prevPos).normalize();
    dustDir.copy(antiSolar).multiplyScalar(0.82).addScaledVector(velDir, -0.35).normalize();
    if (dustTailRef.current) {
      quat.setFromUnitVectors(upAxis, dustDir);
      dustTailRef.current.quaternion.copy(quat);
      dustTailRef.current.scale.set(1, tailScale * 0.85, 1);
    }
  });

  return (
    <group>
      <primitive object={orbitObj.line} />

      <group ref={cometRef}>
        {/* Icy Nucleus + Glowing Coma */}
        <mesh>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.38, 16, 16]} />
          <meshBasicMaterial
            color="#BAE6FD"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Blue Ionized Plasma Tail (strictly anti-solar) */}
        <mesh ref={ionTailRef}>
          <coneGeometry args={[0.24, 3.8, 14, 1, true]} />
          <meshBasicMaterial
            color="#60A5FA"
            transparent
            opacity={0.34}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Bright Warm-White Dust Tail (slightly lagged along orbit) */}
        <mesh ref={dustTailRef}>
          <coneGeometry args={[0.42, 3.1, 14, 1, true]} />
          <meshBasicMaterial
            color="#FDE68A"
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {!cinematicMode && (
          <Html position={[0, 0.65, 0]} center distanceFactor={28}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-[#93C5FD]/40 bg-[#020308]/80 px-2 py-0.5 font-mono text-[9px] text-[#93C5FD] backdrop-blur-md">
              Comet C/2023 A3
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

interface SolarSystemExtrasProps {
  quality: QualityProfile;
  simDaysRef: React.MutableRefObject<number>;
  selectedPlanet: SolarPlanetSpec | null;
  onSelectPlanet: (planet: SolarPlanetSpec) => void;
  lockedTargetRef: React.MutableRefObject<THREE.Vector3>;
  cinematicMode: boolean;
}

export function SolarSystemExtras({
  quality,
  simDaysRef,
  selectedPlanet,
  onSelectPlanet,
  lockedTargetRef,
  cinematicMode,
}: SolarSystemExtrasProps) {
  const mainBeltCount =
    quality.id === "lite" ? 400 : quality.id === "balanced" ? 1200 : 2500;
  const kuiperCount =
    quality.id === "lite" ? 240 : quality.id === "balanced" ? 650 : 1300;

  const minorRefs = React.useRef<Map<string, THREE.Group>>(new Map());
  const charonRef = React.useRef<THREE.Mesh>(null);
  const posVec = React.useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const d = simDaysRef.current;
    NAMED_MINOR_BODIES.forEach((body) => {
      const grp = minorRefs.current.get(body.id);
      if (!grp) return;
      keplerPos(
        body.sceneSemiMajor,
        body.eccentricity,
        body.inclinationDeg,
        body.periodDays,
        body.initialAnomaly,
        d,
        posVec
      );
      grp.position.copy(posVec);
      if (selectedPlanet?.id === body.id) {
        lockedTargetRef.current.copy(posVec);
      }
    });

    if (charonRef.current) {
      const a = state.clock.getElapsedTime() * 1.4;
      charonRef.current.position.set(Math.cos(a) * 0.48, 0.08, Math.sin(a) * 0.48);
    }
  });

  return (
    <group>
      {/* Main Asteroid Belt (2.2 - 3.2 AU, between Mars & Jupiter) */}
      <InstancedBelt
        count={mainBeltCount}
        minR={12.5}
        maxR={14.8}
        verticalSpread={0.65}
        palette={["#6B655E", "#8A8177", "#534E49", "#A3998E"]}
        seed={2232}
        simDaysRef={simDaysRef}
      />

      {/* Kuiper Belt (30 - 50 AU, beyond Neptune) */}
      <InstancedBelt
        count={kuiperCount}
        minR={35.2}
        maxR={43.5}
        verticalSpread={1.9}
        palette={["#64748B", "#94A3B8", "#8B7D6B", "#CBD5E1"]}
        seed={3050}
        simDaysRef={simDaysRef}
      />

      {/* Clickable Named Minor Bodies: 1 Ceres, 4 Vesta, 101955 Bennu, Pluto-Charon */}
      {NAMED_MINOR_BODIES.map((body) => {
        const isSel = selectedPlanet?.id === body.id;
        return (
          <group
            key={body.id}
            ref={(el) => {
              if (el) minorRefs.current.set(body.id, el);
              else minorRefs.current.delete(body.id);
            }}
          >
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectPlanet(body);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
            >
              <dodecahedronGeometry args={[body.sceneRadius, body.id === "pluto-charon" ? 2 : 0]} />
              <meshStandardMaterial
                color={body.colorB}
                roughness={0.85}
                emissive={isSel ? "#D4A373" : "#000000"}
                emissiveIntensity={isSel ? 0.35 : 0}
              />
            </mesh>

            {/* Charon orbiting Pluto */}
            {body.id === "pluto-charon" && (
              <mesh ref={charonRef}>
                <sphereGeometry args={[0.1, 14, 14]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.9} />
              </mesh>
            )}

            {!cinematicMode && (
              <Html position={[0, body.sceneRadius + 0.45, 0]} center distanceFactor={28}>
                <button
                  type="button"
                  onClick={() => onSelectPlanet(body)}
                  className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9px] backdrop-blur-md transition-colors cursor-pointer ${
                    isSel
                      ? "border-[#D4A373] bg-[#04060C]/95 text-[#F1F5F9]"
                      : "border-white/15 bg-[#020308]/75 text-[#CBD5E1] hover:border-[#D4A373] hover:text-[#F1F5F9]"
                  }`}
                >
                  {body.name}
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* Active Dual-Tail Elliptical Comet */}
      <ActiveEllipticalComet
        simDaysRef={simDaysRef}
        cinematicMode={cinematicMode}
      />
    </group>
  );
}
