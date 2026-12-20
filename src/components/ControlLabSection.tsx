"use client";

import * as React from "react";
import { Reveal } from "./MotionPrimitives";
import { GyroFidgetWidget } from "./GyroFidgetWidget";
import { QuadcopterControlWidget } from "./QuadcopterControlWidget";

export function ControlLabSection() {
  return (
    <section
      id="control-lab"
      className="border-b border-white/[0.06] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              Interactive Control Lab
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Dynamics &amp; Flight Sandboxes
            </h2>
            <p className="mx-auto mt-3.5 max-w-[56ch] text-base leading-[1.7] text-secondary">
              Lightweight 60 FPS rigid-body rigs—flick the 3-axis gyroscope to
              feel precession, or switch the quadcopter between PID stabilization
              and raw individual motor mixing.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Reveal delay={0.04}>
            <GyroFidgetWidget />
          </Reveal>
          <Reveal delay={0.1}>
            <QuadcopterControlWidget />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
