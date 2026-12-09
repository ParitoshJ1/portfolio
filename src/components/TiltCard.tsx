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
    const rotateY = (x - 0.5) * 6;
    const rotateX = (0.5 - y) * 6;
    setGlowPos({ x: x * 100, y: y * 100 });
    setTransform(
      `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`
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
          ? "transform 115ms ease-out, box-shadow 220ms ease, border-color 220ms ease"
          : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, border-color 260ms ease",
        willChange: "transform",
      }}
      className={`relative ${className} ${
        isHovered
          ? "border-[rgba(212,163,115,0.34)] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]"
          : "shadow-[0_12px_36px_-18px_rgba(0,0,0,0.75)]"
      }`}
    >
      {/* Subtle Celestial-Gold & Starlight Specular Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${glowPos.x}% ${glowPos.y}%, rgba(212, 163, 115, 0.1), rgba(241, 245, 249, 0.04) 44%, transparent 72%)`,
        }}
      />
      {children}
    </div>
  );
}
