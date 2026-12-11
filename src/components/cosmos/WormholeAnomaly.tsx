"use client";

import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface WormholeNode {
  id: string;
  name: string;
  position: [number, number, number];
  destinationGalaxy: "andromeda" | "milky-way";
}

export const MILKY_WAY_WORMHOLES: WormholeNode[] = [
  {
    id: "er-bridge-orion",
    name: "Einstein-Rosen Anomaly · Orion Rim",
    position: [13.5, 1.2, -9.8],
    destinationGalaxy: "andromeda",
  },
  {
    id: "er-bridge-perseus",
    name: "Morris-Thorne Throat · Perseus Arm",
    position: [-14.2, -1.8, 10.6],
    destinationGalaxy: "andromeda",
  },
  {
    id: "er-bridge-halo",
    name: "Galactic Halo Metric Fold",
    position: [3.2, 8.4, 14.5],
    destinationGalaxy: "andromeda",
  },
];

export const ANDROMEDA_RETURN_WORMHOLE: WormholeNode = {
  id: "er-bridge-m31-return",
  name: "Return Bridge → Milky Way",
  position: [11.8, 1.6, 9.4],
  destinationGalaxy: "milky-way",
};

const WORMHOLE_LENS_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// Subtle, realistic gravitational-lens sphere distorting background light (not neon!)
const WORMHOLE_LENS_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float ndotv = clamp(dot(n, v), 0.0, 1.0);

    // Refracted dark throat center + crisp shimmering Einstein ring on grazing limb
    float einsteinRing = pow(1.0 - ndotv, 4.2);
    float innerRim = exp(-pow((ndotv - 0.32) * 7.5, 2.0));
    float shimmer = 0.85 + 0.15 * sin(uTime * 2.4 + vLocalPos.y * 12.0 + vLocalPos.x * 9.0);

    // Subtle refracted starlight interior reflection
    vec3 throat = vec3(0.015, 0.025, 0.045) * (1.0 - einsteinRing);
    vec3 lensArc = mix(vec3(0.82, 0.9, 1.0), vec3(0.83, 0.64, 0.45), innerRim);

    vec3 col = throat + lensArc * (einsteinRing * 1.4 + innerRim * 0.45) * shimmer;
    float alpha = clamp(0.45 + einsteinRing * 0.55 + innerRim * 0.25, 0.0, 0.96);
    gl_FragColor = vec4(col, alpha);
  }
`;

export interface AnomalyProximityInfo {
  nearest: WormholeNode;
  distanceUnits: number;
  distanceLyFormatted: string;
  signalStrength: number; // 0..1
}

interface WormholeAnomaliesLayerProps {
  wormholes: WormholeNode[];
  onProximity: (info: AnomalyProximityInfo) => void;
  onEnterWormhole: (wormhole: WormholeNode) => void;
}

export function WormholeAnomaliesLayer({
  wormholes,
  onProximity,
  onEnterWormhole,
}: WormholeAnomaliesLayerProps) {
  const { camera } = useThree();
  const lastReportRef = React.useRef(0);
  const triggeredCooldownRef = React.useRef(0);
  const tmpPos = React.useMemo(() => new THREE.Vector3(), []);

  const lensMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WORMHOLE_LENS_VERTEX,
        fragmentShader: WORMHOLE_LENS_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  React.useEffect(() => {
    return () => {
      lensMat.dispose();
    };
  }, [lensMat]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    lensMat.uniforms.uTime.value = t;
    if (triggeredCooldownRef.current > 0) {
      triggeredCooldownRef.current = Math.max(0, triggeredCooldownRef.current - delta);
    }

    let nearest = wormholes[0];
    let bestDist = Infinity;

    for (const wh of wormholes) {
      tmpPos.set(...wh.position);
      const d = camera.position.distanceTo(tmpPos);
      if (d < bestDist) {
        bestDist = d;
        nearest = wh;
      }
    }

    // Trigger relativistic wormhole transit when flying right into the lens throat!
    if (bestDist < 2.25 && triggeredCooldownRef.current <= 0) {
      triggeredCooldownRef.current = 3.5;
      onEnterWormhole(nearest);
    }

    if (t - lastReportRef.current > 0.14 && nearest) {
      lastReportRef.current = t;
      const ly = bestDist * 1450;
      const distanceLyFormatted =
        ly >= 1000 ? `${(ly / 1000).toFixed(1)}k ly` : `${ly.toFixed(0)} ly`;
      const signalStrength = Math.max(0, Math.min(1, 1 - (bestDist - 2.2) / 22));
      onProximity({
        nearest,
        distanceUnits: bestDist,
        distanceLyFormatted,
        signalStrength,
      });
    }
  });

  return (
    <group>
      {wormholes.map((wh) => (
        <group key={wh.id} position={wh.position}>
          <mesh
            material={lensMat}
            onClick={(e) => {
              e.stopPropagation();
              onEnterWormhole(wh);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
            }}
          >
            <sphereGeometry args={[1.05, 36, 36]} />
          </mesh>

          {/* Subtle refractive outer Einstein halo */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.18, 1.24, 48]} />
            <meshBasicMaterial
              color="#CBD5E1"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
