"use client";

import * as React from "react";
import { RotateCw, Zap, Orbit } from "lucide-react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotateX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

function rotateY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

function rotateZ(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
}

function wrapDeg(rad: number): number {
  let d = ((rad * 180) / Math.PI) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

const OCTA_VERTS: Vec3[] = [
  { x: 0, y: 0.56, z: 0 },
  { x: 0, y: -0.56, z: 0 },
  { x: 0.56, y: 0, z: 0 },
  { x: -0.56, y: 0, z: 0 },
  { x: 0, y: 0, z: 0.56 },
  { x: 0, y: 0, z: -0.56 },
];

const OCTA_EDGES: [number, number][] = [
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [2, 4],
  [4, 3],
  [3, 5],
  [5, 2],
];

export function GyroFidgetWidget() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [zeroG, setZeroG] = React.useState(false);
  const zeroGRef = React.useRef(false);

  const [telemetry, setTelemetry] = React.useState({
    omega: 1.4,
    pitch: 14,
    roll: -8,
    yaw: 0,
  });

  const simRef = React.useRef({
    pitch: 0.28,
    roll: -0.14,
    yaw: 0.2,
    wx: 0.35,
    wy: 0.85,
    wz: 0.45,
    rotorSpin: 2.2,
    rotorAngle: 0,
    satAngle: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    trail: [] as Array<{ x: number; y: number; alpha: number }>,
  });

  React.useEffect(() => {
    zeroGRef.current = zeroG;
  }, [zeroG]);

  const handleSpinUp = () => {
    const s = simRef.current;
    s.rotorSpin = Math.min(18, s.rotorSpin + 5.2);
    s.wy += 2.2;
    s.wz += 1.4;
  };

  const handleImpulseKick = () => {
    const s = simRef.current;
    const signX = Math.random() > 0.5 ? 1 : -1;
    const signY = Math.random() > 0.5 ? 1 : -1;
    s.wx += signX * (2.6 + Math.random() * 1.8);
    s.wy += signY * (2.8 + Math.random() * 2.0);
    s.wz += (Math.random() - 0.5) * 3.0;
    s.rotorSpin = Math.min(18, Math.max(s.rotorSpin, 4.5) + 1.8);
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

    const project = (v: Vec3, cx: number, cy: number, scale: number) => {
      const fov = 4.6;
      const z = fov + v.z;
      const p = fov / Math.max(1.2, z);
      return { x: cx + v.x * scale * p, y: cy - v.y * scale * p, p, z: v.z };
    };

    const drawRing = (
      radius: number,
      segments: number,
      transform: (v: Vec3) => Vec3,
      cx: number,
      cy: number,
      scale: number,
      color: string,
      lineWidth: number,
      glowAlpha: number
    ) => {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const pt = transform({
          x: Math.cos(theta) * radius,
          y: Math.sin(theta) * radius,
          z: 0,
        });
        const pr = project(pt, cx, cy, scale);
        if (i === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      if (glowAlpha > 0.05) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12 * glowAlpha;
      }
      ctx.stroke();
      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const s = simRef.current;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.36;

      // Gyroscopic precession & nutation coupling
      if (!s.dragging) {
        const precession = s.rotorSpin * 0.14;
        const ax = -precession * s.wy * 0.18;
        const ay = precession * s.wx * 0.18;
        s.wx += ax * dt;
        s.wy += ay * dt;

        const damp = zeroGRef.current
          ? Math.pow(0.92, dt)
          : Math.pow(0.32, dt);
        const spinDamp = zeroGRef.current
          ? Math.pow(0.95, dt)
          : Math.pow(0.68, dt);

        s.wx *= damp;
        s.wy = (s.wy - 0.35) * damp + 0.35;
        s.wz *= damp;
        s.rotorSpin = (s.rotorSpin - 1.6) * spinDamp + 1.6;
      }

      s.pitch += s.wx * dt;
      s.yaw += s.wy * dt;
      s.roll += s.wz * dt;
      s.rotorAngle += s.rotorSpin * dt;
      s.satAngle += (0.85 + s.rotorSpin * 0.18) * dt;

      const omegaMag = Math.sqrt(
        s.wx * s.wx + s.wy * s.wy + s.wz * s.wz + s.rotorSpin * s.rotorSpin * 0.35
      );
      const glowFactor = Math.min(1, omegaMag / 8);

      ctx.clearRect(0, 0, w, h);

      // Subtle radial instrument glow scaled by spin speed
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.35);
      grad.addColorStop(0, `rgba(212, 163, 115, ${0.06 + glowFactor * 0.14})`);
      grad.addColorStop(0.55, `rgba(148, 163, 184, ${0.02 + glowFactor * 0.05})`);
      grad.addColorStop(1, "rgba(2, 3, 8, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Fine instrument crosshair
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - scale * 1.28, cy);
      ctx.lineTo(cx + scale * 1.28, cy);
      ctx.moveTo(cx, cy - scale * 1.28);
      ctx.lineTo(cx, cy + scale * 1.28);
      ctx.stroke();

      const applyAttitude = (v: Vec3) =>
        rotateY(rotateX(rotateZ(v, s.roll), s.pitch), s.yaw);

      // Outer Gimbal Ring (Silver)
      drawRing(
        1.14,
        64,
        (v) => applyAttitude(rotateX(v, Math.PI / 2.2)),
        cx,
        cy,
        scale,
        `rgba(148, 163, 184, ${0.42 + glowFactor * 0.25})`,
        1.5,
        glowFactor * 0.4
      );

      // Mid Precession Ring (Celestial Gold)
      drawRing(
        0.92,
        64,
        (v) =>
          applyAttitude(
            rotateY(rotateX(v, Math.PI / 3 + s.rotorAngle * 0.35), s.rotorAngle * 0.22)
          ),
        cx,
        cy,
        scale,
        `rgba(212, 163, 115, ${0.72 + glowFactor * 0.28})`,
        2.1,
        0.35 + glowFactor * 0.65
      );

      // Inner Fast Rotor Ring (Starlight)
      drawRing(
        0.66,
        56,
        (v) =>
          applyAttitude(
            rotateZ(rotateY(v, -s.rotorAngle * 0.9), Math.PI / 4 + s.rotorAngle * 0.4)
          ),
        cx,
        cy,
        scale,
        `rgba(226, 232, 240, ${0.48 + glowFactor * 0.35})`,
        1.35,
        glowFactor * 0.6
      );

      // Central Wireframe Octahedron Core
      const coreProj = OCTA_VERTS.map((v) =>
        project(
          applyAttitude(rotateY(rotateX(v, s.rotorAngle * 0.5), s.rotorAngle * 0.75)),
          cx,
          cy,
          scale
        )
      );
      ctx.strokeStyle = `rgba(212, 163, 115, ${0.55 + glowFactor * 0.35})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (const [a, b] of OCTA_EDGES) {
        ctx.moveTo(coreProj[a].x, coreProj[a].y);
        ctx.lineTo(coreProj[b].x, coreProj[b].y);
      }
      ctx.stroke();

      // Orbiting telemetry node + speed-scaled trail
      const sat3D = applyAttitude({
        x: Math.cos(s.satAngle) * 1.14,
        y: Math.sin(s.satAngle) * 0.45,
        z: Math.sin(s.satAngle) * 1.05,
      });
      const sat2D = project(sat3D, cx, cy, scale);
      s.trail.push({ x: sat2D.x, y: sat2D.y, alpha: 0.9 });
      const maxTrail = Math.round(10 + glowFactor * 18);
      if (s.trail.length > maxTrail) {
        s.trail.splice(0, s.trail.length - maxTrail);
      }

      if (s.trail.length > 1) {
        for (let i = 1; i < s.trail.length; i++) {
          const prev = s.trail[i - 1];
          const curr = s.trail[i];
          const frac = i / s.trail.length;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(212, 163, 115, ${frac * (0.35 + glowFactor * 0.5)})`;
          ctx.lineWidth = 1.2 + frac * 1.6;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(sat2D.x, sat2D.y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = "#F8FAFC";
      ctx.shadowColor = "#D4A373";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      telemetryTimer += dt;
      if (telemetryTimer >= 0.08) {
        telemetryTimer = 0;
        setTelemetry({
          omega: Number(omegaMag.toFixed(1)),
          pitch: Math.round(wrapDeg(s.pitch)),
          roll: Math.round(wrapDeg(s.roll)),
          yaw: Math.round(wrapDeg(s.yaw)),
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

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = simRef.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = simRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;

    s.yaw += dx * 0.012;
    s.pitch += dy * 0.012;
    s.wy = Math.max(-14, Math.min(14, dx * 0.24));
    s.wx = Math.max(-14, Math.min(14, dy * 0.24));
    s.wz = Math.max(-10, Math.min(10, (dx - dy) * 0.08));
    s.rotorSpin = Math.min(
      18,
      s.rotorSpin + Math.min(1.5, Math.hypot(dx, dy) * 0.03)
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    simRef.current.dragging = false;
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#080A10]/65 p-6 backdrop-blur-md">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>Attitude &amp; Precession Rig</span>
          </div>
          <h3 className="mt-1.5 font-display text-xl font-bold text-primary">
            3-Axis Gyroscope
          </h3>
        </div>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-secondary">
          {zeroG ? "ZERO-G DRIFT" : "DAMPED"}
        </span>
      </div>

      {/* Interactive Canvas */}
      <div className="relative mt-4 h-[260px] w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#04060C]/90">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3-axis gyroscope — drag or flick to impart angular impulse"
        />
        <span className="pointer-events-none absolute bottom-3 left-3.5 font-mono text-[10px] text-secondary/75">
          Drag &amp; flick gimbals to impart torque
        </span>
      </div>

      {/* Tactile Controls */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleSpinUp}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2 font-mono text-xs text-primary transition-all hover:border-accent/50 hover:bg-accent/10 cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5 text-accent" />
          <span>Spin Up</span>
        </button>
        <button
          type="button"
          onClick={handleImpulseKick}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2 font-mono text-xs text-primary transition-all hover:border-accent/50 hover:bg-accent/10 cursor-pointer"
        >
          <Zap className="h-3.5 w-3.5 text-accent" />
          <span>Impulse Kick</span>
        </button>
        <button
          type="button"
          onClick={() => setZeroG((prev) => !prev)}
          aria-pressed={zeroG}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-xs transition-all cursor-pointer ${
            zeroG
              ? "border-accent/65 bg-accent/20 text-primary"
              : "border-white/[0.09] bg-white/[0.03] text-secondary hover:border-white/25 hover:text-primary"
          }`}
        >
          <Orbit className="h-3.5 w-3.5 text-accent" />
          <span>Zero-G Drift</span>
        </button>
      </div>

      {/* Live Telemetry Strip */}
      <div className="mt-4 grid grid-cols-4 gap-2 border-t border-white/[0.06] pt-4 font-mono">
        <div>
          <span className="block text-[9.5px] uppercase tracking-wider text-secondary/75">
            ω Speed
          </span>
          <span className="mt-0.5 block text-xs font-semibold text-accent">
            {telemetry.omega.toFixed(1)} rad/s
          </span>
        </div>
        <div>
          <span className="block text-[9.5px] uppercase tracking-wider text-secondary/75">
            Pitch
          </span>
          <span className="mt-0.5 block text-xs font-medium text-primary">
            {telemetry.pitch}°
          </span>
        </div>
        <div>
          <span className="block text-[9.5px] uppercase tracking-wider text-secondary/75">
            Roll
          </span>
          <span className="mt-0.5 block text-xs font-medium text-primary">
            {telemetry.roll}°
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
    </div>
  );
}
