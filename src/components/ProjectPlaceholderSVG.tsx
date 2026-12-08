"use client";

import * as React from "react";
import type { ProjectPlaceholderType } from "@/data/portfolio";

interface ProjectPlaceholderSVGProps {
  type: ProjectPlaceholderType;
}

export function ProjectPlaceholderSVG({ type }: ProjectPlaceholderSVGProps) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-background editorial-grid">
      {/* Subtle Blueprint Corner Marks */}
      <span className="pointer-events-none absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-accent/60" />
      <span className="pointer-events-none absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-accent/60" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-accent/60" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-accent/60" />

      {type === "uav" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Reference axes */}
          <line x1="28" y1="95" x2="332" y2="95" stroke="var(--border)" strokeDasharray="3 4" />
          <line x1="180" y1="18" x2="180" y2="172" stroke="var(--border)" strokeDasharray="3 4" />

          {/* Quadrotor X-Arms */}
          <line x1="115" y1="45" x2="245" y2="145" stroke="var(--text-secondary)" strokeWidth="2.2" />
          <line x1="245" y1="45" x2="115" y2="145" stroke="var(--text-secondary)" strokeWidth="2.2" />

          {/* Four Rotor Discs */}
          {[
            [115, 45],
            [245, 45],
            [115, 145],
            [245, 145],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r="26"
                stroke="var(--accent)"
                strokeWidth="1.2"
                strokeDasharray="6 4"
                opacity="0.85"
              />
              <circle cx={cx} cy={cy} r="5" fill="var(--accent)" opacity="0.9" />
            </g>
          ))}

          {/* Central Avionics Hub */}
          <rect
            x="160"
            y="77"
            width="40"
            height="36"
            rx="6"
            fill="var(--surface)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
          <circle cx="180" cy="95" r="7" stroke="var(--accent)" strokeWidth="1.5" />

          {/* OpenCV Detection Reticle */}
          <rect
            x="274"
            y="68"
            width="52"
            height="54"
            stroke="var(--accent)"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x="277"
            y="63"
            fill="var(--accent)"
            fontSize="8"
            fontFamily="var(--font-jetbrains-mono)"
          >
            OBJ 0.94
          </text>
          <text
            x="24"
            y="176"
            fill="var(--text-secondary)"
            fontSize="8"
            fontFamily="var(--font-jetbrains-mono)"
          >
            BLUEPRINT // QUAD-UAV + CV
          </text>
        </svg>
      )}

      {type === "fluid" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Pipe Conduit */}
          <path
            d="M28 68 H135 L155 56 H205 L225 68 H332"
            stroke="var(--text-secondary)"
            strokeWidth="1.6"
          />
          <path
            d="M28 122 H135 L155 134 H205 L225 122 H332"
            stroke="var(--text-secondary)"
            strokeWidth="1.6"
          />

          {/* Filter Membrane Chamber */}
          <rect
            x="156"
            y="60"
            width="48"
            height="70"
            rx="4"
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth="1.4"
          />
          {[166, 176, 186, 196].map((x) => (
            <line
              key={x}
              x1={x}
              y1="62"
              x2={x}
              y2="128"
              stroke="var(--accent)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          ))}

          {/* Streamlines */}
          {[80, 95, 110].map((y) => (
            <path
              key={y}
              d={`M38 ${y} C90 ${y}, 115 ${y}, 152 ${y} M208 ${y} C250 ${y}, 280 ${y}, 322 ${y}`}
              stroke="var(--accent)"
              strokeWidth="1.2"
              opacity="0.75"
            />
          ))}

          {/* Differential Pressure Gauge */}
          <path d="M126 68 V34 H234 V68" stroke="var(--text-primary)" strokeWidth="1.2" />
          <circle
            cx="180"
            cy="34"
            r="14"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <text
            x="172"
            y="37"
            fill="var(--text-primary)"
            fontSize="9"
            fontFamily="var(--font-jetbrains-mono)"
          >
            ΔP
          </text>

          <text
            x="24"
            y="176"
            fill="var(--text-secondary)"
            fontSize="8"
            fontFamily="var(--font-jetbrains-mono)"
          >
            BLUEPRINT // DARCY PERMEABILITY
          </text>
        </svg>
      )}

      {type === "astronomy" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Elliptical Orbit */}
          <ellipse
            cx="120"
            cy="88"
            rx="78"
            ry="34"
            transform="rotate(-14 120 88)"
            stroke="var(--text-secondary)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          {/* Host Star */}
          <circle cx="120" cy="88" r="18" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.6" />
          <circle cx="120" cy="88" r="6" fill="var(--accent)" />
          {/* Orbiting Exoplanet */}
          <circle cx="192" cy="70" r="5" fill="var(--text-primary)" stroke="var(--accent)" strokeWidth="1.5" />

          {/* Transit Light-Curve Plot */}
          <rect
            x="218"
            y="40"
            width="116"
            height="92"
            rx="6"
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth="1.2"
          />
          <path
            d="M228 64 H254 L264 106 H288 L298 64 H324"
            stroke="var(--accent)"
            strokeWidth="1.8"
          />
          {/* Data Points */}
          {[
            [236, 63],
            [248, 65],
            [268, 104],
            [276, 108],
            [284, 105],
            [308, 63],
            [318, 65],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2" fill="var(--text-primary)" />
          ))}

          <text
            x="228"
            y="53"
            fill="var(--text-secondary)"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            FLUX // TRANSIT
          </text>
          <text
            x="24"
            y="176"
            fill="var(--text-secondary)"
            fontSize="8"
            fontFamily="var(--font-jetbrains-mono)"
          >
            BLUEPRINT // ASTRO-ML PIPELINE
          </text>
        </svg>
      )}

      {type === "glider" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Glider Fuselage */}
          <line x1="65" y1="95" x2="295" y2="95" stroke="var(--text-primary)" strokeWidth="2.2" />
          {/* Main Swept Wing Planform */}
          <path
            d="M155 95 L182 28 L208 32 L192 95 L208 158 L182 162 Z"
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          {/* Tailplane */}
          <path
            d="M266 95 L280 66 L292 68 L286 95 L292 122 L280 124 Z"
            fill="var(--surface)"
            stroke="var(--text-secondary)"
            strokeWidth="1.4"
          />

          {/* Center of Gravity Marker */}
          <circle cx="174" cy="95" r="5" stroke="var(--text-primary)" strokeWidth="1.3" fill="var(--background)" />
          <path d="M174 90 A5 5 0 0 1 179 95 L174 95 Z" fill="var(--accent)" />
          <path d="M174 100 A5 5 0 0 1 169 95 L174 95 Z" fill="var(--accent)" />

          {/* Airfoil Section Inset */}
          <path
            d="M44 46 C62 32, 92 34, 114 46 C92 50, 62 50, 44 46 Z"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="1.4"
          />
          <text
            x="44"
            y="62"
            fill="var(--text-secondary)"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            CL/CD TRIM
          </text>

          <text
            x="24"
            y="176"
            fill="var(--text-secondary)"
            fontSize="8"
            fontFamily="var(--font-jetbrains-mono)"
          >
            BLUEPRINT // FREE-FLIGHT GLIDER
          </text>
        </svg>
      )}
    </div>
  );
}
