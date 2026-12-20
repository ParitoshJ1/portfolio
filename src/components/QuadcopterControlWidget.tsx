"use client";

import * as React from "react";
import { Wind, Lock, RotateCcw, Sliders, Cpu } from "lucide-react";

type FlightMode = "pid" | "raw";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

function rotY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

function rotZ(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function wrapDeg(rad: number): number {
  let d = ((rad * 180) / Math.PI) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

// X-Frame motor geometry in body coordinates (x: right, y: up, z: forward)
const MOTORS = [
  { id: "M1", label: "M1 FL · CW", short: "M1", dir: 1, x: -0.78, z: 0.78 },
  { id: "M2", label: "M2 FR · CCW", short: "M2", dir: -1, x: 0.78, z: 0.78 },
  { id: "M3", label: "M3 RL · CCW", short: "M3", dir: -1, x: -0.78, z: -0.78 },
  { id: "M4", label: "M4 RR · CW", short: "M4", dir: 1, x: 0.78, z: -0.78 },
] as const;

const MASS_KG = 2.0;
const GRAVITY = 9.81;
const MAX_TOTAL_THRUST_N = MASS_KG * GRAVITY * 2.0; // 50% throttle = hover equilibrium

export function QuadcopterControlWidget() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const stickRef = React.useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = React.useState<FlightMode>("pid");
  const modeRef = React.useRef<FlightMode>("pid");

  // PID command state
  const [throttle, setThrottle] = React.useState(52);
  const [yawCmd, setYawCmd] = React.useState(0);
  const [stickPos, setStickPos] = React.useState({ x: 0, y: 0 }); // x=roll, y=pitch (-1..1)
  const [hoverLock, setHoverLock] = React.useState(true);

  // Raw motor sliders (0-100%)
  const [rawMotors, setRawMotors] = React.useState<[number, number, number, number]>([
    50, 50, 50, 50,
  ]);

  const [gustFlash, setGustFlash] = React.useState(false);

  const [telemetry, setTelemetry] = React.useState({
    thrustN: 19.6,
    thrustPct: 50,
    altitude: 3.2,
    pitch: 0,
    roll: 0,
    yaw: 0,
    motors: [50, 50, 50, 50] as [number, number, number, number],
  });

  const cmdRef = React.useRef({
    throttle: 0.52,
    yawRate: 0,
    pitchTarget: 0,
    rollTarget: 0,
    hoverLock: true,
    rawMotors: [0.5, 0.5, 0.5, 0.5] as [number, number, number, number],
    keys: new Set<string>(),
  });

  const physRef = React.useRef({
    alt: 3.2,
    vz: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    pitch: 0,
    roll: 0,
    yaw: 0.32,
    wp: 0,
    wr: 0,
    wy: 0,
    motors: [0.5, 0.5, 0.5, 0.5] as [number, number, number, number],
    propAngles: [0, 0.9, 1.8, 2.7],
    gustTimer: 0,
  });

  React.useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  React.useEffect(() => {
    cmdRef.current.throttle = throttle / 100;
  }, [throttle]);

  React.useEffect(() => {
    cmdRef.current.yawRate = (yawCmd / 100) * 1.8;
  }, [yawCmd]);

  React.useEffect(() => {
    cmdRef.current.rollTarget = stickPos.x * 0.42;
    cmdRef.current.pitchTarget = stickPos.y * 0.42;
  }, [stickPos]);

  React.useEffect(() => {
    cmdRef.current.hoverLock = hoverLock;
  }, [hoverLock]);

  React.useEffect(() => {
    cmdRef.current.rawMotors = [
      rawMotors[0] / 100,
      rawMotors[1] / 100,
      rawMotors[2] / 100,
      rawMotors[3] / 100,
    ];
  }, [rawMotors]);

  const handleHoverLock = () => {
    setMode("pid");
    setHoverLock(true);
    setThrottle(50);
    setYawCmd(0);
    setStickPos({ x: 0, y: 0 });
  };

  const handleWindGust = () => {
    const p = physRef.current;
    const signR = Math.random() > 0.5 ? 1 : -1;
    const signP = Math.random() > 0.5 ? 1 : -1;
    p.wr += signR * 3.1;
    p.wp += signP * 2.5;
    p.wy += (Math.random() - 0.5) * 2.2;
    p.vz -= 1.6;
    p.gustTimer = 0.65;
    setGustFlash(true);
    window.setTimeout(() => setGustFlash(false), 650);
  };

  const handleReset = () => {
    const p = physRef.current;
    p.alt = 3.0;
    p.vz = 0;
    p.x = 0;
    p.y = 0;
    p.vx = 0;
    p.vy = 0;
    p.pitch = 0;
    p.roll = 0;
    p.yaw = 0.32;
    p.wp = 0;
    p.wr = 0;
    p.wy = 0;
    p.motors = [0.5, 0.5, 0.5, 0.5];
    setRawMotors([50, 50, 50, 50]);
    setThrottle(50);
    setYawCmd(0);
    setStickPos({ x: 0, y: 0 });
  };

  const updateStickFromPointer = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = (clientX - cx) / maxR;
    let dy = (clientY - cy) / maxR;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    setHoverLock(false);
    setStickPos({ x: dx, y: dy });
  };

  const stickDraggingRef = React.useRef(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (modeRef.current !== "pid") return;
    const k = e.key.toLowerCase();
    if (["w", "a", "s", "d", "arrowup", "arrowdown"].includes(k)) {
      e.preventDefault();
      cmdRef.current.keys.add(k);
      if (k === "arrowup") {
        setHoverLock(false);
        setThrottle((t) => clamp(t + 3, 0, 100));
      } else if (k === "arrowdown") {
        setHoverLock(false);
        setThrottle((t) => clamp(t - 3, 0, 100));
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    cmdRef.current.keys.delete(e.key.toLowerCase());
  };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let telemetryTimer = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.035);
      lastTime = now;

      const p = physRef.current;
      const c = cmdRef.current;

      // Keyboard overrides when focused in PID mode
      let pitchTarget = c.pitchTarget;
      let rollTarget = c.rollTarget;
      if (modeRef.current === "pid" && c.keys.size > 0) {
        if (c.keys.has("w")) pitchTarget = -0.35;
        if (c.keys.has("s")) pitchTarget = 0.35;
        if (c.keys.has("a")) rollTarget = -0.35;
        if (c.keys.has("d")) rollTarget = 0.35;
      }

      if (modeRef.current === "pid") {
        // Simulated PID Attitude & Altitude Mixer
        let baseThrottle = c.throttle;
        if (c.hoverLock) {
          const targetAlt = 3.5;
          const altErr = targetAlt - p.alt;
          baseThrottle = clamp(0.5 + altErr * 0.08 - p.vz * 0.09, 0.15, 0.92);
        }

        const rollErr = rollTarget - p.roll;
        const pitchErr = pitchTarget - p.pitch;
        const yawErr = c.yawRate - p.wy;

        const uRoll = clamp(rollErr * 0.55 - p.wr * 0.18, -0.32, 0.32);
        const uPitch = clamp(pitchErr * 0.55 - p.wp * 0.18, -0.32, 0.32);
        const uYaw = clamp(yawErr * 0.22, -0.25, 0.25);

        // X-frame mixer:
        // M1 FL CW (+roll, +pitch, +yaw)
        // M2 FR CCW (-roll, +pitch, -yaw)
        // M3 RL CCW (+roll, -pitch, -yaw)
        // M4 RR CW (-roll, -pitch, +yaw)
        const targetMotors: [number, number, number, number] = [
          clamp(baseThrottle + uRoll + uPitch + uYaw, 0, 1),
          clamp(baseThrottle - uRoll + uPitch - uYaw, 0, 1),
          clamp(baseThrottle + uRoll - uPitch - uYaw, 0, 1),
          clamp(baseThrottle - uRoll - uPitch + uYaw, 0, 1),
        ];

        for (let i = 0; i < 4; i++) {
          p.motors[i] += (targetMotors[i] - p.motors[i]) * Math.min(1, dt * 16);
        }
      } else {
        // Raw Motor Mixer mode: direct user motor throttles
        for (let i = 0; i < 4; i++) {
          p.motors[i] += (c.rawMotors[i] - p.motors[i]) * Math.min(1, dt * 14);
        }
      }

      // Compute individual motor forces F_i (N)
      const F = p.motors.map((m) => m * (MAX_TOTAL_THRUST_N / 4));
      const totalThrust = F[0] + F[1] + F[2] + F[3];

      // Rigid-body torques from physical motor layout
      const rollTorque = (F[0] + F[2] - (F[1] + F[3])) * 0.42;
      const pitchTorque = (F[0] + F[1] - (F[2] + F[3])) * 0.42;
      const yawTorque = (F[0] + F[3] - (F[1] + F[2])) * 0.28;

      const angDamp = modeRef.current === "pid" ? 2.6 : 1.35;
      p.wr += (rollTorque - p.wr * angDamp) * dt;
      p.wp += (pitchTorque - p.wp * angDamp) * dt;
      p.wy += (yawTorque - p.wy * (angDamp * 0.8)) * dt;

      p.roll += p.wr * dt;
      p.pitch += p.wp * dt;
      p.yaw += p.wy * dt;

      // Vertical projection of thrust vector
      const tiltCos = Math.cos(p.pitch) * Math.cos(p.roll);
      const az = (totalThrust * tiltCos) / MASS_KG - GRAVITY - p.vz * 0.55;
      p.vz += az * dt;
      p.alt += p.vz * dt;

      if (p.alt <= 0) {
        p.alt = 0;
        if (p.vz < 0) p.vz = -p.vz * 0.15;
        // Ground friction stabilizes attitude slowly when landed
        p.roll *= Math.pow(0.2, dt);
        p.pitch *= Math.pow(0.2, dt);
        p.wr *= 0.8;
        p.wp *= 0.8;
      } else if (p.alt > 12) {
        p.alt = 12;
        if (p.vz > 0) p.vz = 0;
      }

      // Visual lateral sway from tilt (bounded inside viewport)
      const axLat = Math.sin(p.roll) * 2.2 - p.x * 1.6 - p.vx * 1.9;
      const ayLat = Math.sin(p.pitch) * 2.2 - p.y * 1.6 - p.vy * 1.9;
      p.vx += axLat * dt;
      p.vy += ayLat * dt;
      p.x = clamp(p.x + p.vx * dt, -0.55, 0.55);
      p.y = clamp(p.y + p.vy * dt, -0.45, 0.45);

      if (p.gustTimer > 0) {
        p.gustTimer = Math.max(0, p.gustTimer - dt);
      }

      // Spin propellers according to individual motor speeds
      for (let i = 0; i < 4; i++) {
        p.propAngles[i] += MOTORS[i].dir * (2 + p.motors[i] * 34) * dt;
      }

      // ================= RENDER 2.5D ISOMETRIC QUADCOPTER =================
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = w / 2;
      const baseGroundY = h * 0.78;
      const scale = Math.min(w, h) * 0.34;

      ctx.clearRect(0, 0, w, h);

      // Perspective ground grid + artificial horizon
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.09)";
      ctx.lineWidth = 1;
      const horizonY = h * 0.34;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

      for (let gx = -4; gx <= 4; gx++) {
        ctx.beginPath();
        ctx.moveTo(cx + gx * 24, horizonY);
        ctx.lineTo(cx + gx * 78, h);
        ctx.stroke();
      }
      for (let gy = 1; gy <= 5; gy++) {
        const t = gy / 5;
        const yLine = horizonY + (h - horizonY) * (t * t);
        ctx.beginPath();
        ctx.moveTo(0, yLine);
        ctx.lineTo(w, yLine);
        ctx.stroke();
      }
      ctx.restore();

      // Wind gust streak feedback
      if (p.gustTimer > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(125, 211, 252, ${p.gustTimer * 0.75})`;
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 5; i++) {
          const yOff = h * (0.2 + i * 0.14);
          const xStart = ((1 - p.gustTimer) * w * 1.4 + i * 55) % (w + 80) - 80;
          ctx.beginPath();
          ctx.moveTo(xStart, yOff);
          ctx.lineTo(xStart + 58, yOff + 5);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Drone center screen position (altitude lifts upward)
      const altNorm = p.alt / 12;
      const droneScreenX = cx + p.x * scale * 0.9;
      const droneScreenY = baseGroundY - 22 - altNorm * (h * 0.44);

      // Ground shadow under drone
      const shadowScale = Math.max(0.32, 1 - altNorm * 0.58);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(
        droneScreenX,
        baseGroundY,
        scale * 0.65 * shadowScale,
        scale * 0.22 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(0, 0, 0, ${0.48 * shadowScale})`;
      ctx.fill();
      ctx.restore();

      // Isometric camera projection helper
      const camPitch = 0.56; // 32 deg top-angled view
      const toScreen = (local: Vec3) => {
        // Body attitude: Roll (Z) -> Pitch (X) -> Yaw (Y)
        let v = rotZ(local, -p.roll);
        v = rotX(v, p.pitch);
        v = rotY(v, p.yaw);
        // Camera tilt
        v = rotX(v, camPitch);
        const fov = 5.0;
        const persp = fov / Math.max(1.5, fov - v.z);
        return {
          x: droneScreenX + v.x * scale * persp,
          y: droneScreenY - v.y * scale * persp,
          depth: v.z,
          persp,
        };
      };

      const hub = toScreen({ x: 0, y: 0, z: 0 });
      const nose = toScreen({ x: 0, y: 0, z: 0.48 });

      // Sort motors back-to-front by camera depth
      const motorDrawList = MOTORS.map((m, idx) => {
        const pos = toScreen({ x: m.x, y: 0.06, z: m.z });
        const plumeEnd = toScreen({
          x: m.x,
          y: 0.06 - (0.18 + p.motors[idx] * 0.65),
          z: m.z,
        });
        return { m, idx, pos, plumeEnd };
      }).sort((a, b) => a.pos.depth - b.pos.depth);

      // Draw thrust plumes + arms
      for (const item of motorDrawList) {
        const mThrottle = p.motors[item.idx];

        // Downward thrust vector plume
        if (mThrottle > 0.04) {
          const grad = ctx.createLinearGradient(
            item.pos.x,
            item.pos.y,
            item.plumeEnd.x,
            item.plumeEnd.y
          );
          grad.addColorStop(
            0,
            item.m.dir === 1
              ? `rgba(212, 163, 115, ${0.25 + mThrottle * 0.55})`
              : `rgba(125, 211, 252, ${0.22 + mThrottle * 0.5})`
          );
          grad.addColorStop(1, "rgba(2, 3, 8, 0)");

          ctx.beginPath();
          ctx.moveTo(item.pos.x, item.pos.y);
          ctx.lineTo(item.plumeEnd.x, item.plumeEnd.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 4 + mThrottle * 7;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // X-frame carbon arm
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.lineTo(item.pos.x, item.pos.y);
        ctx.strokeStyle = "#94A3B8";
        ctx.lineWidth = 3.2 * item.pos.persp;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // Central flight-controller fuselage + nose heading indicator
      ctx.save();
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, 11 * hub.persp, 0, Math.PI * 2);
      ctx.fillStyle = "#0F172A";
      ctx.strokeStyle = "#F1F5F9";
      ctx.lineWidth = 1.6;
      ctx.fill();
      ctx.stroke();

      // Forward nose chevron
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.lineTo(nose.x, nose.y);
      ctx.strokeStyle = "#D4A373";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(nose.x, nose.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#D4A373";
      ctx.fill();
      ctx.restore();

      // Draw spinning rotors + blur discs + motor tags
      for (const item of motorDrawList) {
        const mThrottle = p.motors[item.idx];
        const r = 24 * item.pos.persp;
        const rY = r * 0.52;
        const accentColor = item.m.dir === 1 ? "#D4A373" : "#7DD3FC";

        // Rotor blur disc
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(item.pos.x, item.pos.y, r, rY, 0, 0, Math.PI * 2);
        ctx.fillStyle =
          item.m.dir === 1
            ? `rgba(212, 163, 115, ${0.06 + mThrottle * 0.16})`
            : `rgba(125, 211, 252, ${0.06 + mThrottle * 0.15})`;
        ctx.fill();
        ctx.strokeStyle =
          item.m.dir === 1
            ? `rgba(212, 163, 115, ${0.35 + mThrottle * 0.55})`
            : `rgba(125, 211, 252, ${0.35 + mThrottle * 0.55})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Spinning propeller blade
        const a = p.propAngles[item.idx];
        const bx = Math.cos(a) * r * 0.92;
        const by = Math.sin(a) * rY * 0.92;
        ctx.beginPath();
        ctx.moveTo(item.pos.x - bx, item.pos.y - by);
        ctx.lineTo(item.pos.x + bx, item.pos.y + by);
        ctx.strokeStyle = "#F8FAFC";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Motor hub dot
        ctx.beginPath();
        ctx.arc(item.pos.x, item.pos.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = accentColor;
        ctx.fill();

        // Tiny M1..M4 label
        ctx.font = "600 9px monospace";
        ctx.fillStyle = "rgba(226, 232, 240, 0.82)";
        ctx.fillText(item.m.short, item.pos.x - 8, item.pos.y - rY - 5);
        ctx.restore();
      }

      telemetryTimer += dt;
      if (telemetryTimer >= 0.08) {
        telemetryTimer = 0;
        const avgPct = Math.round(
          ((p.motors[0] + p.motors[1] + p.motors[2] + p.motors[3]) / 4) * 100
        );
        setTelemetry({
          thrustN: Number(totalThrust.toFixed(1)),
          thrustPct: avgPct,
          altitude: Number(p.alt.toFixed(1)),
          pitch: Math.round(wrapDeg(p.pitch)),
          roll: Math.round(wrapDeg(p.roll)),
          yaw: Math.round(wrapDeg(p.yaw)),
          motors: [
            Math.round(p.motors[0] * 100),
            Math.round(p.motors[1] * 100),
            Math.round(p.motors[2] * 100),
            Math.round(p.motors[3] * 100),
          ],
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#080A10]/65 p-6 backdrop-blur-md outline-none focus-within:border-accent/40"
    >
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>X-Frame Flight Mixer</span>
          </div>
          <h3 className="mt-1.5 font-display text-xl font-bold text-primary">
            Quadcopter Control Lab
          </h3>
        </div>

        {/* Mode Toggle */}
        <div
          role="tablist"
          aria-label="Quadcopter flight mode"
          className="inline-flex rounded-full border border-white/[0.08] bg-[#04060C] p-0.5 font-mono text-[10px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "pid"}
            onClick={() => setMode("pid")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
              mode === "pid"
                ? "bg-primary font-semibold text-[#020308]"
                : "text-secondary hover:text-primary"
            }`}
          >
            <Cpu className="h-3 w-3" />
            <span>PID Stabilized</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "raw"}
            onClick={() => {
              setMode("raw");
              setHoverLock(false);
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
              mode === "raw"
                ? "bg-primary font-semibold text-[#020308]"
                : "text-secondary hover:text-primary"
            }`}
          >
            <Sliders className="h-3 w-3" />
            <span>Raw Mixer</span>
          </button>
        </div>
      </div>

      {/* 2.5D Isometric Quadcopter Canvas */}
      <div className="relative mt-4 h-[215px] w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#04060C]/90">
        <canvas
          ref={canvasRef}
          className="h-full w-full"
          aria-label="Interactive X-frame quadcopter physics simulation"
        />
        <div className="pointer-events-none absolute left-3 top-2.5 flex items-center gap-3 font-mono text-[9.5px] text-secondary/80">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4A373]" />
            CW (M1, M4)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7DD3FC]" />
            CCW (M2, M3)
          </span>
        </div>
        {gustFlash && (
          <div className="pointer-events-none absolute right-3 top-2.5 rounded-full border border-sky-400/40 bg-sky-400/15 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
            WIND GUST
          </div>
        )}
      </div>

      {/* Mode Controls */}
      {mode === "pid" ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
          {/* Throttle & Yaw Sliders */}
          <div className="space-y-2.5 sm:col-span-7">
            <div>
              <div className="flex justify-between font-mono text-[10px] text-secondary">
                <span>THROTTLE (↑/↓)</span>
                <span className="text-primary">{throttle}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={throttle}
                onChange={(e) => {
                  setHoverLock(false);
                  setThrottle(Number(e.target.value));
                }}
                aria-label="Throttle percentage"
                className="mt-1 h-1.5 w-full cursor-pointer accent-[#D4A373]"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono text-[10px] text-secondary">
                <span>YAW RATE</span>
                <span className="text-primary">{yawCmd > 0 ? `+${yawCmd}` : yawCmd}%</span>
              </div>
              <input
                type="range"
                min={-100}
                max={100}
                value={yawCmd}
                onChange={(e) => setYawCmd(Number(e.target.value))}
                aria-label="Yaw rate"
                className="mt-1 h-1.5 w-full cursor-pointer accent-[#D4A373]"
              />
            </div>

            <div className="flex gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleHoverLock}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                  hoverLock
                    ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                    : "border-white/[0.08] bg-white/[0.03] text-primary hover:border-white/25"
                }`}
              >
                <Lock className="h-3 w-3" />
                <span>Hover Lock</span>
              </button>
              <button
                type="button"
                onClick={handleWindGust}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-primary transition-colors hover:border-sky-400/50 hover:bg-sky-400/10 cursor-pointer"
              >
                <Wind className="h-3 w-3 text-sky-300" />
                <span>Wind Gust</span>
              </button>
            </div>
          </div>

          {/* Draggable Virtual Pitch / Roll Stick */}
          <div className="flex flex-col items-center justify-center sm:col-span-5">
            <div
              ref={stickRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                stickDraggingRef.current = true;
                updateStickFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!stickDraggingRef.current) return;
                updateStickFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                stickDraggingRef.current = false;
                setStickPos({ x: 0, y: 0 });
              }}
              onPointerCancel={() => {
                stickDraggingRef.current = false;
                setStickPos({ x: 0, y: 0 });
              }}
              className="relative h-24 w-24 touch-none rounded-full border border-white/10 bg-[#04060C] cursor-grab active:cursor-grabbing"
              aria-label="Virtual pitch and roll joystick"
            >
              <div className="pointer-events-none absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-white/[0.08]" />
              <div className="pointer-events-none absolute inset-y-3 left-1/2 w-px -translate-x-1/2 bg-white/[0.08]" />
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent bg-accent/30 shadow-[0_0_12px_rgba(212,163,115,0.45)]"
                style={{
                  transform: `translate(calc(-50% + ${stickPos.x * 28}px), calc(-50% + ${stickPos.y * 28}px))`,
                }}
              />
            </div>
            <span className="mt-1.5 font-mono text-[9.5px] uppercase tracking-wider text-secondary/80">
              Pitch / Roll (WASD)
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {MOTORS.map((m, idx) => (
              <div key={m.id}>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className={m.dir === 1 ? "text-accent" : "text-sky-300"}>
                    {m.label}
                  </span>
                  <span className="text-primary">{rawMotors[idx]}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={rawMotors[idx]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setRawMotors((prev) => {
                      const next: [number, number, number, number] = [...prev];
                      next[idx] = val;
                      return next;
                    });
                  }}
                  aria-label={`${m.label} throttle`}
                  className="mt-0.5 h-1.5 w-full cursor-pointer accent-[#D4A373]"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-primary transition-colors hover:border-accent/50 hover:bg-accent/10 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3 text-accent" />
            <span>Reset / Re-Level Drone</span>
          </button>
        </div>
      )}

      {/* Live Flight Telemetry + M1-M4 RPM Bars */}
      <div className="mt-4 border-t border-white/[0.06] pt-3.5 font-mono">
        <div className="grid grid-cols-4 gap-2">
          <div>
            <span className="block text-[9.5px] uppercase tracking-wider text-secondary/75">
              Thrust
            </span>
            <span className="mt-0.5 block text-xs font-semibold text-accent">
              {telemetry.thrustN}N · {telemetry.thrustPct}%
            </span>
          </div>
          <div>
            <span className="block text-[9.5px] uppercase tracking-wider text-secondary/75">
              Altitude
            </span>
            <span className="mt-0.5 block text-xs font-medium text-primary">
              {telemetry.altitude.toFixed(1)} m
            </span>
          </div>
          <div>
            <span className="block text-[9.5px] uppercase tracking-wider text-secondary/75">
              Pitch / Roll
            </span>
            <span className="mt-0.5 block text-xs font-medium text-primary">
              {telemetry.pitch}° / {telemetry.roll}°
            </span>
          </div>
          <div>
            <span className="block text-[9.5px] uppercase tracking-wider text-secondary/75">
              Yaw
            </span>
            <span className="mt-0.5 block text-xs font-medium text-primary">
              {telemetry.yaw}°
            </span>
          </div>
        </div>

        {/* Individual M1-M4 RPM % Bars */}
        <div className="mt-3 grid grid-cols-4 gap-2">
          {MOTORS.map((m, idx) => (
            <div key={m.id}>
              <div className="flex justify-between text-[9px] text-secondary">
                <span>{m.short}</span>
                <span className="text-primary">{telemetry.motors[idx]}%</span>
              </div>
              <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className={`h-full rounded-full transition-[width] duration-75 ${
                    m.dir === 1 ? "bg-[#D4A373]" : "bg-[#7DD3FC]"
                  }`}
                  style={{ width: `${telemetry.motors[idx]}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
