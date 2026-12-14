"use client";

import * as React from "react";
import type { ProjectPlaceholderType } from "@/data/portfolio";

interface ProjectPlaceholderSVGProps {
  type: ProjectPlaceholderType;
}

export function ProjectPlaceholderSVG({ type }: ProjectPlaceholderSVGProps) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#04060B] editorial-grid">
      {/* Hairline Telemetry Registration Marks */}
      <span className="pointer-events-none absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-accent/60" />
      <span className="pointer-events-none absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-white/25" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-white/25" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-accent/60" />

      {type === "nidar-dual" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Vertical Split Divider: Track 01 Outdoor Swarm | Track 02 Indoor SLAM */}
          <line
            x1="180"
            y1="20"
            x2="180"
            y2="162"
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="3 4"
          />

          {/* LEFT: Track 01 RescueSwarm (Outdoor Multi-UAV) */}
          <line x1="62" y1="64" x2="122" y2="112" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="122" y1="64" x2="62" y2="112" stroke="#94A3B8" strokeWidth="1.5" />
          {[
            [62, 64],
            [122, 64],
            [62, 112],
            [122, 112],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r="16"
                stroke="#94A3B8"
                strokeWidth="1"
                strokeDasharray="4 3"
                opacity="0.7"
              />
              <circle cx={cx} cy={cy} r="2.8" fill="#D4A373" />
            </g>
          ))}
          <rect
            x="80"
            y="77"
            width="24"
            height="22"
            rx="4"
            fill="#080A10"
            stroke="#F1F5F9"
            strokeWidth="1.1"
          />
          <circle cx="92" cy="88" r="4.5" stroke="#D4A373" strokeWidth="1.1" />
          {/* Secondary Swarm Scout Marker */}
          <circle cx="148" cy="46" r="6" stroke="#D4A373" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="148" cy="46" r="2" fill="#F1F5F9" />
          <path d="M104 82 Q126 60 143 49" stroke="#D4A373" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.75" />
          <text
            x="24"
            y="34"
            fill="#D4A373"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            01 // RESCUESWARM
          </text>

          {/* RIGHT: Track 02 AirMouse (15m x 15m Indoor SLAM Maze) */}
          <rect
            x="202"
            y="44"
            width="132"
            height="104"
            stroke="#94A3B8"
            strokeWidth="1.4"
          />
          <line x1="202" y1="88" x2="202" y2="108" stroke="#04060B" strokeWidth="3.5" />
          <path
            d="M242 44 V92 M242 118 V148 M282 70 H318 M282 70 V120 H312"
            stroke="#94A3B8"
            strokeWidth="1.2"
          />
          <path
            d="M198 98 H222 V62 H264 V132 H302 V92 H324"
            stroke="#D4A373"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          <circle cx="264" cy="96" r="4.5" fill="#080A10" stroke="#F1F5F9" strokeWidth="1.2" />
          <circle cx="264" cy="96" r="14" stroke="#D4A373" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.65" />
          {[
            [222, 62],
            [302, 92],
            [324, 62],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="4.5" stroke="#34D399" strokeWidth="1.1" />
              <circle cx={cx} cy={cy} r="1.8" fill="#34D399" />
            </g>
          ))}
          <text
            x="202"
            y="34"
            fill="#34D399"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            02 // AIRMOUSE · SIM COMPLETE
          </text>

          <text
            x="24"
            y="176"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            NIDAR 25–26 // TEAM NETRA · ROS 2 + GAZEBO + PX4
          </text>
        </svg>
      )}

      {type === "cosmos" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Relativistic Accretion Lensing Halo */}
          <ellipse
            cx="180"
            cy="92"
            rx="108"
            ry="22"
            transform="rotate(-11 180 92)"
            stroke="#D4A373"
            strokeWidth="1.4"
            opacity="0.9"
          />
          <ellipse
            cx="180"
            cy="92"
            rx="84"
            ry="15"
            transform="rotate(-11 180 92)"
            stroke="#F1F5F9"
            strokeWidth="0.9"
            strokeDasharray="5 4"
            opacity="0.65"
          />
          {/* Gravitational Lensing Upper & Lower Arcs */}
          <circle
            cx="180"
            cy="92"
            r="38"
            stroke="#D4A373"
            strokeWidth="1.1"
            opacity="0.6"
          />
          <circle
            cx="180"
            cy="92"
            r="27"
            fill="#020308"
            stroke="#F1F5F9"
            strokeWidth="1.5"
          />
          {/* Satellite SGP4 Orbit Ring */}
          <ellipse
            cx="180"
            cy="92"
            rx="126"
            ry="52"
            transform="rotate(18 180 92)"
            stroke="#94A3B8"
            strokeWidth="0.9"
            strokeDasharray="3 5"
            opacity="0.55"
          />
          <circle cx="294" cy="110" r="3" fill="#34D399" />
          <circle cx="72" cy="68" r="2.2" fill="#F1F5F9" />
          <circle cx="252" cy="42" r="1.8" fill="#D4A373" />
          <circle cx="110" cy="138" r="1.6" fill="#94A3B8" />

          <text
            x="24"
            y="32"
            fill="#D4A373"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            dτ/dt = √(1 - Rs/r)
          </text>
          <text
            x="248"
            y="32"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            SGP4 // LIVE
          </text>
          <text
            x="24"
            y="176"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            OBSERVATORY // GLSL RAYMARCHING + WEBGL + NASA API
          </text>
        </svg>
      )}

      {type === "uav" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          <line x1="28" y1="95" x2="332" y2="95" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
          <line x1="180" y1="18" x2="180" y2="172" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />

          <line x1="115" y1="45" x2="245" y2="145" stroke="#94A3B8" strokeWidth="1.8" />
          <line x1="245" y1="45" x2="115" y2="145" stroke="#94A3B8" strokeWidth="1.8" />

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
                stroke="#94A3B8"
                strokeWidth="1.1"
                strokeDasharray="6 4"
                opacity="0.7"
              />
              <circle cx={cx} cy={cy} r="4" fill="#D4A373" opacity="0.95" />
            </g>
          ))}

          <rect
            x="160"
            y="77"
            width="40"
            height="36"
            rx="5"
            fill="#080A10"
            stroke="#F1F5F9"
            strokeWidth="1.2"
          />
          <circle cx="180" cy="95" r="7" stroke="#D4A373" strokeWidth="1.3" />

          <rect
            x="274"
            y="68"
            width="52"
            height="54"
            stroke="#D4A373"
            strokeWidth="1.1"
            strokeDasharray="4 3"
          />
          <text
            x="276"
            y="63"
            fill="#D4A373"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            S500 · CV
          </text>
          <text
            x="24"
            y="176"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            SCHEMATIC // PIXHAWK v2.4.8 + ROS 2
          </text>
        </svg>
      )}

      {type === "indoor-slam" && (
        <svg
          viewBox="0 0 360 190"
          className="h-full w-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          {/* 15m x 15m Earthquake Maze Outer Walls */}
          <rect
            x="56"
            y="24"
            width="248"
            height="136"
            stroke="#94A3B8"
            strokeWidth="1.6"
          />
          {/* Entry / Exit Portal Gap */}
          <line x1="56" y1="84" x2="56" y2="112" stroke="#04060B" strokeWidth="3.5" />
          <text
            x="22"
            y="101"
            fill="#D4A373"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            ENTRY
          </text>

          {/* Interior Corridors & 2m x 2m Rooms */}
          <path
            d="M118 24 V92 M118 124 V160 M184 58 H258 M184 58 V124 H238 M258 98 V160"
            stroke="#94A3B8"
            strokeWidth="1.4"
          />

          {/* Autonomous SLAM Exploration Path */}
          <path
            d="M54 98 H94 V50 H156 V140 H224 V90 H278 V44"
            stroke="#D4A373"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />

          {/* Drone Position + LiDAR Scan Rays */}
          <circle cx="156" cy="94" r="6" fill="#080A10" stroke="#F1F5F9" strokeWidth="1.4" />
          <circle cx="156" cy="94" r="22" stroke="#D4A373" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.65" />
          <line x1="156" y1="94" x2="184" y2="66" stroke="#D4A373" strokeWidth="0.8" opacity="0.6" />
          <line x1="156" y1="94" x2="122" y2="70" stroke="#D4A373" strokeWidth="0.8" opacity="0.6" />

          {/* Localized Survivor Markers */}
          {[
            [94, 48],
            [224, 90],
            [278, 44],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="5.5" stroke="#34D399" strokeWidth="1.2" />
              <circle cx={cx} cy={cy} r="2" fill="#34D399" />
            </g>
          ))}

          <text
            x="24"
            y="176"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            SLAM // 15m×15m GPS-DENIED MAZE · TEAM NETRA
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
          <path d="M28 68 H135 L155 56 H205 L225 68 H332" stroke="#94A3B8" strokeWidth="1.4" />
          <path d="M28 122 H135 L155 134 H205 L225 122 H332" stroke="#94A3B8" strokeWidth="1.4" />

          <rect
            x="156"
            y="60"
            width="48"
            height="70"
            rx="4"
            fill="rgba(212,163,115,0.08)"
            stroke="#D4A373"
            strokeWidth="1.3"
          />
          {[166, 176, 186, 196].map((x) => (
            <line
              key={x}
              x1={x}
              y1="62"
              x2={x}
              y2="128"
              stroke="#94A3B8"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
          ))}

          {[80, 95, 110].map((y) => (
            <path
              key={y}
              d={`M38 ${y} C90 ${y}, 115 ${y}, 152 ${y} M208 ${y} C250 ${y}, 280 ${y}, 322 ${y}`}
              stroke="#E2E8F0"
              strokeWidth="1"
              opacity="0.55"
            />
          ))}

          <path d="M126 68 V34 H234 V68" stroke="#F1F5F9" strokeWidth="1.1" />
          <circle cx="180" cy="34" r="14" fill="#080A10" stroke="#D4A373" strokeWidth="1.3" />
          <text
            x="172"
            y="37"
            fill="#F1F5F9"
            fontSize="9"
            fontFamily="var(--font-jetbrains-mono)"
          >
            ΔP
          </text>

          <text
            x="24"
            y="176"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            SCHEMATIC // 4-STAGE DARCY FLOW (ε ≈ 0.42)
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
          <ellipse
            cx="120"
            cy="88"
            rx="78"
            ry="34"
            transform="rotate(-14 120 88)"
            stroke="#94A3B8"
            strokeWidth="1.1"
            strokeDasharray="4 4"
          />
          <circle
            cx="120"
            cy="88"
            r="17"
            fill="rgba(212,163,115,0.1)"
            stroke="#D4A373"
            strokeWidth="1.4"
          />
          <circle cx="120" cy="88" r="5" fill="#D4A373" />
          <circle cx="192" cy="70" r="4.5" fill="#F1F5F9" stroke="#D4A373" strokeWidth="1.1" />

          <rect
            x="218"
            y="40"
            width="116"
            height="92"
            rx="6"
            fill="#080A10"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.1"
          />
          <path
            d="M228 64 H254 L264 106 H288 L298 64 H324"
            stroke="#D4A373"
            strokeWidth="1.6"
          />
          {[
            [236, 63],
            [248, 65],
            [268, 104],
            [276, 108],
            [284, 105],
            [308, 63],
            [318, 65],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="1.8" fill="#F1F5F9" />
          ))}

          <text
            x="228"
            y="53"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            ΔF // TRANSIT
          </text>
          <text
            x="24"
            y="176"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            SCHEMATIC // ML-ASTRO-WORKSPACE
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
          <line x1="65" y1="95" x2="295" y2="95" stroke="#F1F5F9" strokeWidth="1.8" />
          <path
            d="M155 95 L182 28 L206 33 L192 95 L206 157 L182 162 Z"
            fill="rgba(212,163,115,0.08)"
            stroke="#D4A373"
            strokeWidth="1.4"
          />
          <path
            d="M266 95 L280 66 L292 68 L286 95 L292 122 L280 124 Z"
            fill="rgba(241,245,249,0.05)"
            stroke="#94A3B8"
            strokeWidth="1.2"
          />

          <circle cx="174" cy="95" r="5" stroke="#F1F5F9" strokeWidth="1.2" fill="#04060B" />
          <path d="M174 90 A5 5 0 0 1 179 95 L174 95 Z" fill="#D4A373" />
          <path d="M174 100 A5 5 0 0 1 169 95 L174 95 Z" fill="#D4A373" />

          <path
            d="M44 46 C62 32, 92 34, 114 46 C92 50, 62 50, 44 46 Z"
            fill="rgba(241,245,249,0.05)"
            stroke="#D4A373"
            strokeWidth="1.2"
          />
          <text
            x="44"
            y="62"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            80cm SPAN · 10→8.5cm
          </text>

          <text
            x="24"
            y="176"
            fill="#94A3B8"
            fontSize="7.5"
            fontFamily="var(--font-jetbrains-mono)"
          >
            SCHEMATIC // 60cm FUSELAGE FREE-FLIGHT
          </text>
        </svg>
      )}
    </div>
  );
}
