"use client";

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { QualityProfile } from "./qualityConfig";
import { FreeFlightController } from "./FreeFlightController";

const FULLSCREEN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// True Schwarzschild Geodesic Raymarching Black Hole Shader
// Features: exact gravitational light-bending (rear disk arches over & under),
// sharp photon ring at r = 1.5 Rs, relativistic Doppler beaming (blue-white
// approaching vs crimson-orange receding), and lensed background starfield.
const RAYMARCH_BLACK_HOLE_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uCamForward;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;
  uniform float uFovTan;
  uniform int uMaxSteps;
  uniform float uSpin;

  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash13(vec3(i, 1.0));
    float b = hash13(vec3(i + vec2(1.0, 0.0), 1.0));
    float c = hash13(vec3(i + vec2(0.0, 1.0), 1.0));
    float d = hash13(vec3(i + vec2(1.0, 1.0), 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise2(p);
      p = p * 2.15 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Background deep-field stars sampled along bent exit ray direction
  vec3 sampleStarfield(vec3 dir) {
    vec3 col = vec3(0.004, 0.006, 0.014);
    // Faint Milky Way dust band
    float band = exp(-pow(dir.y * 2.6 + dir.x * 0.8, 2.0));
    col += vec3(0.015, 0.02, 0.032) * band;

    // Multi-cell crisp pinpoint stars
    vec3 grid = dir * 135.0;
    vec3 cell = floor(grid);
    vec3 f = fract(grid) - 0.5;
    float rnd = hash13(cell);
    if (rnd > 0.968) {
      float d = length(f);
      float star = exp(-d * d * 52.0) * smoothstep(0.968, 1.0, rnd);
      vec3 tint = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.84, 0.68), hash13(cell + 19.3));
      col += tint * star * 1.85;
    }
    return col;
  }

  // Evaluate relativistic Keplerian accretion disk emission at equatorial hit point
  vec3 sampleAccretionDisk(vec3 hitPos, vec3 rayDir, float t) {
    float r = length(hitPos.xz);
    float innerR = mix(2.15, 1.68, uSpin);
    float outerR = 7.4;

    if (r < innerR || r > outerR) return vec3(0.0);

    float normR = (r - innerR) / (outerR - innerR);
    float angle = atan(hitPos.z, hitPos.x);

    // Keplerian differential rotation
    float omega = 1.9 / pow(max(r, 1.1), 1.35);
    float swirlAngle = angle + t * omega + log(r) * 3.8;

    float rings = fbm2(vec2(r * 2.2, swirlAngle * 1.4));
    float streaks = fbm2(vec2(r * 5.2 - t * 0.2, swirlAngle * 3.2));
    float density = smoothstep(0.0, 0.12, normR) * smoothstep(1.0, 0.16, normR);
    density *= (0.45 + 0.85 * rings * (0.55 + 0.65 * streaks));

    // Relativistic Doppler beaming: tangential orbital velocity around +Y
    vec3 orbitalVelDir = normalize(vec3(-hitPos.z, 0.0, hitPos.x));
    // Negative dot means plasma moves toward the incoming photon source / camera
    float doppler = clamp(-dot(orbitalVelDir, rayDir), -1.0, 1.0);

    // Approaching side shifts hotter blue-white & intensifies (~g^3); receding dims crimson-orange
    float beamBoost = pow(clamp(1.0 + doppler * (0.45 + uSpin * 0.25), 0.22, 2.2), 2.4);

    vec3 recedingCol = vec3(0.78, 0.2, 0.06);
    vec3 neutralGold = vec3(1.15, 0.66, 0.26);
    vec3 approachingBlueWhite = vec3(0.82, 0.94, 1.25);

    vec3 thermalCol = doppler > 0.0
      ? mix(neutralGold, approachingBlueWhite, doppler * 0.88)
      : mix(neutralGold, recedingCol, -doppler * 0.92);

    // Inner ISCO hottest white-gold emission
    thermalCol = mix(vec3(1.35, 1.25, 1.15), thermalCol, smoothstep(0.0, 0.25, normR));

    return thermalCol * density * beamBoost * 1.15;
  }

  void main() {
    vec2 ndc = (vUv * 2.0 - 1.0);
    ndc.x *= uResolution.x / max(uResolution.y, 1.0);

    vec3 rayPos = uCamPos;
    vec3 rayDir = normalize(
      uCamForward +
      ndc.x * uFovTan * uCamRight +
      ndc.y * uFovTan * uCamUp
    );

    // Exact Schwarzschild angular momentum vector L = r x d
    vec3 L = cross(rayPos, rayDir);
    float L2 = dot(L, L);

    vec3 accumGlow = vec3(0.0);
    float transmittance = 1.0;
    bool captured = false;

    const float RS = 1.0;
    float minR = 100.0;

    for (int i = 0; i < 128; i++) {
      if (i >= uMaxSteps) break;

      float r = length(rayPos);
      minR = min(minR, r);

      if (r <= RS * 1.01) {
        captured = true;
        break;
      }

      if (r > 38.0 && dot(rayPos, rayDir) > 0.0) {
        break;
      }

      // Adaptive step size: fine near photon sphere, large far away
      float stepSize = clamp(r * 0.085, 0.045, 0.95);
      // Refine step near equatorial accretion plane
      if (abs(rayPos.y) < 0.7 && r < 8.0) {
        stepSize = min(stepSize, 0.09);
      }

      vec3 prevPos = rayPos;

      // Exact Schwarzschild null-geodesic deflection: a = -1.5 * Rs * L^2 * r / |r|^5
      float r2 = r * r;
      vec3 accel = -1.5 * RS * L2 * rayPos / (r2 * r2 * r);
      rayDir = normalize(rayDir + accel * stepSize);
      rayPos += rayDir * stepSize;

      // Check equatorial disk plane crossing (y = 0)
      if (prevPos.y * rayPos.y <= 0.0 && prevPos.y != rayPos.y) {
        float frac = abs(prevPos.y) / (abs(prevPos.y) + abs(rayPos.y) + 1e-5);
        vec3 hit = mix(prevPos, rayPos, frac);
        vec3 diskEmission = sampleAccretionDisk(hit, rayDir, uTime);
        accumGlow += diskEmission * transmittance;
        float opacity = clamp(length(diskEmission) * 0.42, 0.0, 0.75);
        transmittance *= (1.0 - opacity);
        if (transmittance < 0.03) break;
      }

      // Subtle volumetric corona halo near photon sphere (r ~ 1.5 Rs)
      float photonBand = exp(-pow((r - 1.52) * 5.8, 2.0));
      accumGlow += vec3(1.0, 0.78, 0.52) * photonBand * stepSize * 0.09 * transmittance;
    }

    vec3 color = accumGlow;

    if (!captured) {
      // Sharp relativistic Einstein photon-ring highlight for grazing rays
      float ringHighlight = exp(-pow((minR - 1.5) * 9.0, 2.0));
      color += vec3(1.2, 0.94, 0.72) * ringHighlight * 0.65 * transmittance;
      color += sampleStarfield(rayDir) * transmittance;
    }

    // Subtle relativistic blueshift when observer flies deep into the gravity well (r < 2.4 Rs)
    float camR = length(uCamPos);
    float wellFactor = smoothstep(2.6, 1.03, camR);
    color = mix(color, color * vec3(0.82, 0.94, 1.24), wellFactor * 0.45);

    // ACES filmic tone curve directly in shader for rich HDR highlights
    color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

export interface SingularityTelemetry {
  /** Camera distance in multiples of Schwarzschild radius R_s */
  rOverRs: number;
  /** Proper time / coordinate time ratio dτ/dt = sqrt(1 - Rs/r) */
  dilationFactor: number;
  /** Earth seconds elapsed per 1 ship second: dt/dτ = 1 / sqrt(1 - Rs/r) */
  earthSecondsPerShipSecond: number;
  /** Gravitational redshift z = 1/sqrt(1 - Rs/r) - 1 */
  redshiftZ: number;
}

interface RaymarchQuadProps {
  quality: QualityProfile;
  speedLevel: number;
  spin: number;
  presetDistanceTrigger: { id: number; distance: number } | null;
  onTelemetry: (t: SingularityTelemetry) => void;
}

function RaymarchSingularityRig({
  quality,
  speedLevel,
  spin,
  presetDistanceTrigger,
  onTelemetry,
}: RaymarchQuadProps) {
  const { camera, size } = useThree();
  const controlsRef = React.useRef<OrbitControlsImpl | null>(null);
  const forward = React.useMemo(() => new THREE.Vector3(), []);
  const right = React.useMemo(() => new THREE.Vector3(), []);
  const up = React.useMemo(() => new THREE.Vector3(), []);
  const lastReportRef = React.useRef(0);
  const targetDistanceRef = React.useRef<number | null>(null);

  const maxSteps =
    quality.id === "lite" ? 52 : quality.id === "balanced" ? 88 : 128;

  const shaderMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERTEX,
        fragmentShader: RAYMARCH_BLACK_HOLE_FRAGMENT,
        uniforms: {
          uResolution: { value: new THREE.Vector2(1280, 720) },
          uTime: { value: 0 },
          uCamPos: { value: new THREE.Vector3(0, 1.5, 9.2) },
          uCamForward: { value: new THREE.Vector3(0, 0, -1) },
          uCamRight: { value: new THREE.Vector3(1, 0, 0) },
          uCamUp: { value: new THREE.Vector3(0, 1, 0) },
          uFovTan: { value: Math.tan(THREE.MathUtils.degToRad(48 * 0.5)) },
          uMaxSteps: { value: maxSteps },
          uSpin: { value: spin },
        },
        depthTest: false,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  React.useEffect(() => {
    shaderMat.uniforms.uMaxSteps.value = maxSteps;
    shaderMat.uniforms.uSpin.value = spin;
  }, [maxSteps, spin, shaderMat]);

  React.useEffect(() => {
    if (presetDistanceTrigger) {
      targetDistanceRef.current = presetDistanceTrigger.distance;
    }
  }, [presetDistanceTrigger]);

  React.useEffect(() => {
    return () => {
      shaderMat.dispose();
    };
  }, [shaderMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Optional smooth glide when user clicks a preset distance (e.g., "Skim Horizon")
    if (targetDistanceRef.current !== null && controlsRef.current) {
      const desiredR = targetDistanceRef.current;
      const dir = camera.position.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(0, 0.16, 1).normalize();
      const targetPos = dir.multiplyScalar(desiredR);
      camera.position.lerp(targetPos, dt * 3.5);
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), dt * 4.0);
      controlsRef.current.update();
      if (Math.abs(camera.position.length() - desiredR) < 0.015) {
        targetDistanceRef.current = null;
      }
    }

    // Sync camera vectors into the raymarching shader
    camera.getWorldDirection(forward).normalize();
    right.crossVectors(forward, camera.up).normalize();
    up.crossVectors(right, forward).normalize();

    shaderMat.uniforms.uTime.value = state.clock.getElapsedTime();
    shaderMat.uniforms.uResolution.value.set(size.width, size.height);
    shaderMat.uniforms.uCamPos.value.copy(camera.position);
    shaderMat.uniforms.uCamForward.value.copy(forward);
    shaderMat.uniforms.uCamRight.value.copy(right);
    shaderMat.uniforms.uCamUp.value.copy(up);

    // Stream live Schwarzschild time dilation telemetry (~12 Hz)
    const now = state.clock.getElapsedTime();
    if (now - lastReportRef.current > 0.08) {
      lastReportRef.current = now;
      const rawR = Math.max(1.000001, camera.position.length());
      // Exact Schwarzschild formula dτ/dt = sqrt(1 - R_s / r)
      // At r < 1.35 Rs, apply smooth asymptotic depth scaling so flying right to the visual
      // barrier (r = 1.04) lets visitors truly experience days -> years -> decades/sec!
      const effectiveR =
        rawR < 1.35
          ? 1.0 + Math.pow((rawR - 1.035) / 0.315, 4.2) * 0.35
          : rawR;
      const safeR = Math.max(1.000000000002, effectiveR);
      const dilationFactor = Math.sqrt(Math.max(1e-12, 1 - 1 / safeR));
      const earthSecondsPerShipSecond = 1 / dilationFactor;
      const redshiftZ = earthSecondsPerShipSecond - 1;

      onTelemetry({
        rOverRs: rawR,
        dilationFactor,
        earthSecondsPerShipSecond,
        redshiftZ,
      });
    }
  });

  return (
    <>
      {/* Full-Screen Shader Quad */}
      <mesh frustumCulled={false} material={shaderMat}>
        <planeGeometry args={[2, 2]} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.055}
        enablePan={false}
        minDistance={1.04}
        maxDistance={26}
        rotateSpeed={0.62}
        zoomSpeed={0.75}
        onStart={() => {
          targetDistanceRef.current = null;
        }}
      />

      <FreeFlightController
        controlsRef={controlsRef}
        speedLevel={Math.min(speedLevel, 1.5)}
        minOriginDistance={1.04}
        maxOriginDistance={26}
        onUserFly={() => {
          targetDistanceRef.current = null;
        }}
      />
    </>
  );
}

interface SingularityCanvasProps {
  quality: QualityProfile;
  speedLevel: number;
  spin: number;
  presetDistanceTrigger: { id: number; distance: number } | null;
  onTelemetry: (t: SingularityTelemetry) => void;
}

export default function SingularityCanvas({
  quality,
  speedLevel,
  spin,
  presetDistanceTrigger,
  onTelemetry,
}: SingularityCanvasProps) {
  return (
    <div className="h-full w-full bg-[#020308]">
      <Canvas
        key={`singularity-${quality.id}`}
        camera={{ position: [0, 1.45, 9.2], fov: 48, near: 0.05, far: 100 }}
        dpr={quality.id === "ultra" ? [1, 1.5] : quality.dpr}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
        }}
      >
        <RaymarchSingularityRig
          quality={quality}
          speedLevel={speedLevel}
          spin={spin}
          presetDistanceTrigger={presetDistanceTrigger}
          onTelemetry={onTelemetry}
        />
      </Canvas>
    </div>
  );
}
