"use client";

import * as React from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

export function TiltCard({ children, className = "" }: TiltCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [transform, setTransform] = React.useState(
    "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)"
  );
  const [glowPos, setGlowPos] = React.useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = React.useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 7.5;
    const rotateX = (0.5 - y) * 7.5;
    setGlowPos({ x: x * 100, y: y * 100 });
    setTransform(
      `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`
    );
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setTransform(
      "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)"
    );
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{
        transform,
        transition: isHovered
          ? "transform 110ms ease-out, box-shadow 220ms ease, border-color 220ms ease"
          : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, border-color 260ms ease",
        willChange: "transform",
      }}
      className={`relative ${className} ${
        isHovered
          ? "border-[rgba(125,211,252,0.38)] shadow-[0_18px_50px_-14px_rgba(3,5,10,0.85),0_0_28px_-8px_rgba(125,211,252,0.22)]"
          : "shadow-[0_12px_36px_-18px_rgba(0,0,0,0.65)]"
      }`}
    >
      {/* Cursor-Tracking Specular Border & Surface Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(420px circle at ${glowPos.x}% ${glowPos.y}%, rgba(125, 211, 252, 0.14), rgba(167, 139, 250, 0.06) 42%, transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}
