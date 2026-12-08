// ============================================================================
// EDITABLE ASTRONOMY & COSMOS PLAYGROUND DATA
// Edit this file to update Field Notes, favorite celestial objects, books,
// ML-in-astronomy ideas, and planetary telemetry facts on /cosmos.
// ============================================================================

export type CosmosSceneId = "black-hole" | "spiral-galaxy" | "planetary-system";

export interface CosmosSceneMeta {
  id: CosmosSceneId;
  name: string;
  designation: string;
  subtitle: string;
  cameraPosition: [number, number, number];
  fact: string;
}

export interface PlanetTelemetry {
  id: string;
  name: string;
  classification: string;
  orbitRadius: number;
  planetRadius: number;
  orbitSpeed: number;
  initialAngle: number;
  tilt: number;
  hasRings?: boolean;
  distanceLabel: string;
  orbitalPeriod: string;
  surfaceTemp: string;
  fact: string;
  accentHex: string;
  visualType: "volcanic" | "oceanic" | "gas-giant" | "ice";
}

export const cosmosScenes: CosmosSceneMeta[] = [
  {
    id: "black-hole",
    name: "Black Hole",
    designation: "OBJ-01 // GARGANTUA SINGULARITY",
    subtitle: "Relativistic accretion disk & gravitational-lensing photon halo",
    cameraPosition: [0, 3.1, 13.5],
    fact: "Photons skimming near 1.5× the Schwarzschild radius orbit the black hole in an unstable photon sphere, bending light from the far side of the disk over and under the shadow.",
  },
  {
    id: "spiral-galaxy",
    name: "Spiral Galaxy",
    designation: "OBJ-02 // MESSIER-CLASS LOGARITHMIC SPIRAL",
    subtitle: "18,000+ procedural star systems in density-wave spiral arms",
    cameraPosition: [0, 7.8, 13.8],
    fact: "Spiral arms aren't rigid spokes—they're cosmic density waves compressing interstellar gas, sparking bursts of hot blue O/B-type stars along the leading edge.",
  },
  {
    id: "planetary-system",
    name: "Planetary System",
    designation: "OBJ-03 // KEPLERIAN MULTI-PLANET ORBITAL LAB",
    subtitle: "Interactive exoplanetary system with live orbital telemetry pins",
    cameraPosition: [0, 9.2, 16.5],
    fact: "Kepler's Third Law dictates that orbital period squared scales with semi-major axis cubed (P² ∝ a³), causing inner worlds to whip rapidly around their host star.",
  },
];

export const planetaryBodies: PlanetTelemetry[] = [
  {
    id: "pyros-b",
    name: "Pyros-b",
    classification: "Ultra-Short-Period Lava World",
    orbitRadius: 3.5,
    planetRadius: 0.42,
    orbitSpeed: 0.78,
    initialAngle: 0.5,
    tilt: 0.1,
    distanceLabel: "0.08 AU",
    orbitalPeriod: "3.2 Earth Days",
    surfaceTemp: "1,420 K",
    fact: "Tidally locked to its host star, intense stellar flux sustains permanent silicate magma oceans on its substellar hemisphere.",
    accentHex: "#F59E0B",
    visualType: "volcanic",
  },
  {
    id: "pelagia-c",
    name: "Pelagia-c",
    classification: "Temperate Oceanic Super-Earth",
    orbitRadius: 5.8,
    planetRadius: 0.58,
    orbitSpeed: 0.46,
    initialAngle: 2.3,
    tilt: 0.35,
    distanceLabel: "0.96 AU",
    orbitalPeriod: "342 Earth Days",
    surfaceTemp: "286 K",
    fact: "Orbits comfortably within the conservative habitable zone; transit spectroscopy reveals deep water-vapor absorption bands.",
    accentHex: "#38BDF8",
    visualType: "oceanic",
  },
  {
    id: "kronos-d",
    name: "Kronos-d",
    classification: "Ringed Jovian Gas Giant",
    orbitRadius: 8.8,
    planetRadius: 1.02,
    orbitSpeed: 0.27,
    initialAngle: 4.1,
    tilt: 0.44,
    hasRings: true,
    distanceLabel: "3.40 AU",
    orbitalPeriod: "6.4 Earth Years",
    surfaceTemp: "148 K",
    fact: "Its sweeping ring system lies inside the planetary Roche limit, where tidal forces prevent icy moonlets from coalescing.",
    accentHex: "#FBBF24",
    visualType: "gas-giant",
  },
  {
    id: "glacies-e",
    name: "Glacies-e",
    classification: "Outer Cryo-Ice Exoplanet",
    orbitRadius: 11.8,
    planetRadius: 0.68,
    orbitSpeed: 0.16,
    initialAngle: 5.5,
    tilt: 0.25,
    distanceLabel: "6.85 AU",
    orbitalPeriod: "17.9 Earth Years",
    surfaceTemp: "68 K",
    fact: "Wrapped in a methane-nitrogen frost mantle over a pressurized subsurface ocean, emitting faint cyan magnetospheric aurorae.",
    accentHex: "#7DD3FC",
    visualType: "ice",
  },
];

export const cosmosFieldNotes = {
  intro:
    "My personal corner of the internet dedicated to astrophysics, orbital mechanics, and applying machine learning to signals from deep space.",

  favoriteObjects: [
    {
      name: "Sagittarius A* & M87*",
      type: "Supermassive Black Holes",
      note: "Fascinated by general relativistic ray-tracing, Event Horizon Telescope interferometry, and accretion turbulence.",
    },
    {
      name: "TRAPPIST-1 System",
      type: "Compact Resonant Exoplanets",
      note: "Seven Earth-sized worlds locked in an orbital resonance chain—a textbook laboratory for transit photometry.",
    },
    {
      name: "Messier 31 (Andromeda)",
      type: "Spiral Galaxy · 2.54 Mly",
      note: "Our nearest major galactic neighbor, bound to merge with the Milky Way in ~4.5 billion years.",
    },
    {
      name: "Eagle Nebula (M16)",
      type: "Star-Forming Region",
      note: "Towering cold molecular hydrogen pillars sculpted by ultraviolet photoevaporation from newborn massive stars.",
    },
  ],

  booksAndTopics: [
    {
      title: "Orbital Mechanics for Engineering Students",
      author: "Howard D. Curtis",
      tag: "Astrodynamics",
    },
    {
      title: "Astrophysics for People in a Hurry",
      author: "Neil deGrasse Tyson",
      tag: "Cosmology",
    },
    {
      title: "Exoplanet Transit Light Curves & Radial Velocity",
      author: "Observational Astronomy",
      tag: "Detection Methods",
    },
    {
      title: "Gravitational Lensing & Einstein Rings",
      author: "General Relativity",
      tag: "Deep Space Optics",
    },
  ],

  mlInAstronomyIdeas: [
    {
      title: "Kepler / TESS Exoplanet Candidate Classifier",
      description:
        "Using gradient-boosted trees and calibrated PR-AUC pipelines to separate true planetary transits from eclipsing binaries.",
      status: "Active Pipeline",
    },
    {
      title: "Strong Gravitational Lens Finder (CNNs)",
      description:
        "Training lightweight vision models on deep-sky survey cutouts to flag rare Einstein rings and lensed arcs.",
      status: "Exploring",
    },
    {
      title: "Transient Light-Curve Anomaly Detection",
      description:
        "Unsupervised autoencoders to spot unusual supernovae, microlensing events, and stellar flares in time-series flux data.",
      status: "Research Note",
    },
  ],
};
