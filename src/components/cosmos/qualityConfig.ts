export type GraphicsQuality = "lite" | "balanced" | "ultra";

export interface QualityProfile {
  id: GraphicsQuality;
  label: string;
  shortLabel: string;
  dpr: [number, number] | number;
  antialias: boolean;
  bgStarCount: number;
  galaxyStarCount: number;
  galaxyDustCount: number;
  sphereSegments: number;
  enableRimShaders: boolean;
  bloomLayers: 0 | 1 | 2;
  description: string;
}

export const QUALITY_STORAGE_KEY = "cosmos-graphics-quality";

export const QUALITY_PROFILES: Record<GraphicsQuality, QualityProfile> = {
  lite: {
    id: "lite",
    label: "Lite",
    shortLabel: "Lite",
    dpr: 1,
    antialias: false,
    bgStarCount: 3000,
    galaxyStarCount: 3200,
    galaxyDustCount: 0,
    sphereSegments: 28,
    enableRimShaders: false,
    bloomLayers: 0,
    description: "DPR 1× · 3k particles · Lightweight shaders (Phones / iGPU)",
  },
  balanced: {
    id: "balanced",
    label: "Balanced",
    shortLabel: "Balanced",
    dpr: [1, 1.5],
    antialias: true,
    bgStarCount: 12000,
    galaxyStarCount: 12500,
    galaxyDustCount: 450,
    sphereSegments: 44,
    enableRimShaders: true,
    bloomLayers: 1,
    description: "DPR 1.5× · 12k particles · Atmospheric rim & selective glow",
  },
  ultra: {
    id: "ultra",
    label: "Ultra",
    shortLabel: "Ultra",
    dpr: [1, 2],
    antialias: true,
    bgStarCount: 24000,
    galaxyStarCount: 34000,
    galaxyDustCount: 1400,
    sphereSegments: 64,
    enableRimShaders: true,
    bloomLayers: 2,
    description: "DPR 2× · 34k particles · Volumetric dust & full HDR glow",
  },
};

export function detectInitialQuality(): GraphicsQuality {
  if (typeof window === "undefined") return "balanced";
  try {
    const saved = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (saved === "lite" || saved === "balanced" || saved === "ultra") {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }

  const isSmallScreen = window.innerWidth < 768;
  const isCoarsePointer =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches;

  return isSmallScreen || isCoarsePointer ? "lite" : "balanced";
}

export function persistQuality(quality: GraphicsQuality): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUALITY_STORAGE_KEY, quality);
  } catch {
    // Ignore storage access errors
  }
}
