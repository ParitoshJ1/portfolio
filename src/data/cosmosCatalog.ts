// ============================================================================
// REAL ASTRONOMICAL CATALOGS — SOLAR SYSTEM, HIPPARCOS NEARBY STARS & TRANSITS
// ============================================================================

export type CosmicScaleTier =
  | "orbital"
  | "solar-system"
  | "local-stars"
  | "milky-way";

export interface CosmicTierMeta {
  id: CosmicScaleTier;
  label: string;
  scaleRange: string;
  unit: "km" | "AU" | "ly" | "kpc";
  subtitle: string;
  defaultCamera: [number, number, number];
}

export const COSMIC_TIERS: CosmicTierMeta[] = [
  {
    id: "orbital",
    label: "Orbital",
    scaleRange: "~10⁴ km",
    unit: "km",
    subtitle: "Earth–Moon System & Live LEO Satellites",
    defaultCamera: [5.4, 2.2, 7.6],
  },
  {
    id: "solar-system",
    label: "Solar System",
    scaleRange: "0.3 – 35 AU",
    unit: "AU",
    subtitle: "Heliocentric Keplerian 8-Planet Ephemeris",
    defaultCamera: [0, 22, 34],
  },
  {
    id: "local-stars",
    label: "Local Stars",
    scaleRange: "1 – 500 ly",
    unit: "ly",
    subtitle: "3D Hipparcos Astrometry & Warping Constellations",
    defaultCamera: [0.4, 0.8, 12.5],
  },
  {
    id: "milky-way",
    label: "Milky Way",
    scaleRange: "100,000 ly",
    unit: "kpc",
    subtitle: "Barred Logarithmic Spiral Galaxy & Orion Spur",
    defaultCamera: [0, 22, 30],
  },
];

// ============================================================================
// TIER 2: ALL 8 SOLAR SYSTEM PLANETS (KEPLERIAN ELEMENTS)
// ============================================================================

export interface SolarPlanetSpec {
  id: string;
  name: string;
  classification: string;
  /** Real semi-major axis in AU */
  semiMajorAu: number;
  /** Visual semi-major axis in scene units (compressed for navigability) */
  sceneSemiMajor: number;
  /** Real orbital eccentricity */
  eccentricity: number;
  /** Real orbital inclination to ecliptic (degrees) */
  inclinationDeg: number;
  /** Real sidereal orbital period (Earth days) */
  periodDays: number;
  /** Mean orbital velocity (km/s) */
  velocityKms: number;
  /** Axial tilt (degrees) */
  axialTiltDeg: number;
  /** Surface / 1-bar gravity (m/s^2) */
  gravityMs2: number;
  /** Visual radius in scene units */
  sceneRadius: number;
  /** Initial orbital phase (radians) */
  initialAnomaly: number;
  atmosphere: string;
  summary: string;
  colorA: string;
  colorB: string;
  rimColor: string;
  bandFreq: number;
  hasRings?: boolean;
}

export const SOLAR_SYSTEM_PLANETS: SolarPlanetSpec[] = [
  {
    id: "mercury",
    name: "Mercury",
    classification: "Terrestrial Inner Planet",
    semiMajorAu: 0.387,
    sceneSemiMajor: 4.4,
    eccentricity: 0.2056,
    inclinationDeg: 7.0,
    periodDays: 87.97,
    velocityKms: 47.36,
    axialTiltDeg: 0.03,
    gravityMs2: 3.7,
    sceneRadius: 0.24,
    initialAnomaly: 0.8,
    atmosphere: "Ultra-thin exosphere (O₂, Na, H₂, He)",
    summary:
      "Highest orbital eccentricity of the eight planets; locked in a 3:2 spin-orbit resonance with extreme 600 K day-night swings.",
    colorA: "#5A5550",
    colorB: "#9A938B",
    rimColor: "#94A3B8",
    bandFreq: 3.0,
  },
  {
    id: "venus",
    name: "Venus",
    classification: "Terrestrial Greenhouse Planet",
    semiMajorAu: 0.723,
    sceneSemiMajor: 6.4,
    eccentricity: 0.0068,
    inclinationDeg: 3.39,
    periodDays: 224.7,
    velocityKms: 35.02,
    axialTiltDeg: 177.4,
    gravityMs2: 8.87,
    sceneRadius: 0.38,
    initialAnomaly: 2.4,
    atmosphere: "96.5% CO₂, 3.5% N₂ · 92 bar H₂SO₄ clouds",
    summary:
      "Rotates retrograde inside a crushing runaway greenhouse atmosphere maintaining ~737 K across both day and night hemispheres.",
    colorA: "#9C7B4C",
    colorB: "#E6CDA0",
    rimColor: "#F5D092",
    bandFreq: 7.5,
  },
  {
    id: "earth",
    name: "Earth",
    classification: "Oceanic Terrestrial Planet",
    semiMajorAu: 1.0,
    sceneSemiMajor: 8.8,
    eccentricity: 0.0167,
    inclinationDeg: 0.0,
    periodDays: 365.256,
    velocityKms: 29.78,
    axialTiltDeg: 23.44,
    gravityMs2: 9.81,
    sceneRadius: 0.42,
    initialAnomaly: 4.1,
    atmosphere: "78% N₂, 21% O₂, 0.9% Ar · Liquid H₂O",
    summary:
      "Active plate tectonics, global dipolar magnetosphere, and Rayleigh-scattering nitrogen-oxygen atmosphere sustaining surface oceans.",
    colorA: "#0B3B66",
    colorB: "#3B7A57",
    rimColor: "#60A5FA",
    bandFreq: 4.5,
  },
  {
    id: "mars",
    name: "Mars",
    classification: "Arid Terrestrial Planet",
    semiMajorAu: 1.524,
    sceneSemiMajor: 11.4,
    eccentricity: 0.0934,
    inclinationDeg: 1.85,
    periodDays: 686.98,
    velocityKms: 24.07,
    axialTiltDeg: 25.19,
    gravityMs2: 3.72,
    sceneRadius: 0.31,
    initialAnomaly: 5.5,
    atmosphere: "95.3% CO₂, 2.6% N₂ · ~6 mbar surface pressure",
    summary:
      "Iron-oxide regolith home to Olympus Mons and Valles Marineris, with seasonal CO₂ polar caps and ancient fluvial delta basins.",
    colorA: "#6E2E1D",
    colorB: "#C96A44",
    rimColor: "#E89B73",
    bandFreq: 4.0,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    classification: "Jovian Gas Giant",
    semiMajorAu: 5.204,
    sceneSemiMajor: 16.0,
    eccentricity: 0.0489,
    inclinationDeg: 1.31,
    periodDays: 4332.59,
    velocityKms: 13.07,
    axialTiltDeg: 3.13,
    gravityMs2: 24.79,
    sceneRadius: 1.08,
    initialAnomaly: 1.2,
    atmosphere: "89.8% H₂, 10.2% He · Ammonia cloud belts",
    summary:
      "More than twice the mass of all other Solar System planets combined; 9.9-hour rotation drives fierce zonal jet streams and anticyclones.",
    colorA: "#7D563B",
    colorB: "#E2C8A5",
    rimColor: "#D4A373",
    bandFreq: 16.0,
  },
  {
    id: "saturn",
    name: "Saturn",
    classification: "Ringed Gas Giant",
    semiMajorAu: 9.582,
    sceneSemiMajor: 21.8,
    eccentricity: 0.0565,
    inclinationDeg: 2.49,
    periodDays: 10759.22,
    velocityKms: 9.68,
    axialTiltDeg: 26.73,
    gravityMs2: 10.44,
    sceneRadius: 0.92,
    initialAnomaly: 3.3,
    atmosphere: "96.3% H₂, 3.25% He · Golden haze bands",
    summary:
      "Surrounded by an extensive water-ice ring architecture sculpted by shepherd moons and orbital resonances inside its Roche limit.",
    colorA: "#8E7752",
    colorB: "#E7D5AE",
    rimColor: "#E5C68D",
    bandFreq: 14.0,
    hasRings: true,
  },
  {
    id: "uranus",
    name: "Uranus",
    classification: "Ice Giant",
    semiMajorAu: 19.201,
    sceneSemiMajor: 27.6,
    eccentricity: 0.0457,
    inclinationDeg: 0.77,
    periodDays: 30688.5,
    velocityKms: 6.8,
    axialTiltDeg: 97.77,
    gravityMs2: 8.69,
    sceneRadius: 0.62,
    initialAnomaly: 5.0,
    atmosphere: "82.5% H₂, 15.2% He, 2.3% CH₄",
    summary:
      "Rolls virtually sideways along its orbit at a 97.8° obliquity, creating 42-year continuous polar summers and winters.",
    colorA: "#4E828F",
    colorB: "#A4D3DC",
    rimColor: "#7DD3FC",
    bandFreq: 8.0,
  },
  {
    id: "neptune",
    name: "Neptune",
    classification: "Outer Ice Giant",
    semiMajorAu: 30.047,
    sceneSemiMajor: 33.4,
    eccentricity: 0.0113,
    inclinationDeg: 1.77,
    periodDays: 60182.0,
    velocityKms: 5.43,
    axialTiltDeg: 28.32,
    gravityMs2: 11.15,
    sceneRadius: 0.6,
    initialAnomaly: 0.35,
    atmosphere: "80% H₂, 19% He, 1.5% CH₄ · Supersonic winds",
    summary:
      "First planet discovered via mathematical orbital perturbation prediction; hosts supersonic winds exceeding 2,100 km/h.",
    colorA: "#1A3B7A",
    colorB: "#4B7FD1",
    rimColor: "#60A5FA",
    bandFreq: 9.0,
  },
];

export type TimeWarpPreset = {
  id: string;
  label: string;
  /** Simulated Earth days per real second */
  daysPerSecond: number;
};

export const TIME_WARP_PRESETS: TimeWarpPreset[] = [
  { id: "pause", label: "Pause", daysPerSecond: 0 },
  { id: "real", label: "1x Real", daysPerSecond: 1 / 86400 },
  { id: "day", label: "1 Day/s", daysPerSecond: 1 },
  { id: "month", label: "1 Month/s", daysPerSecond: 30 },
  { id: "year", label: "1 Year/s", daysPerSecond: 365.25 },
];

// ============================================================================
// TIER 3: REAL NEARBY STARS & 3D CONSTELLATION CATALOG (HIPPARCOS / GAIA)
// ============================================================================

export interface RealStarEntry {
  id: string;
  name: string;
  spectralType: string;
  /** Right Ascension in decimal hours [0..24) */
  raHours: number;
  /** Declination in decimal degrees [-90..+90] */
  decDeg: number;
  /** True heliocentric distance in light-years */
  distanceLy: number;
  /** B-V Color Index (negative = hot O/B blue, ~0.65 = solar, >1.4 = red M/K) */
  bv: number;
  /** Apparent / display prominence */
  prominent?: boolean;
  note: string;
}

/** Convert astronomical B-V color index to physical blackbody RGB hex */
export function bvToHex(bv: number): string {
  const c = Math.max(-0.35, Math.min(2.0, bv));
  let r = 1;
  let g = 1;
  let b = 1;

  if (c < 0.0) {
    const t = (c + 0.35) / 0.35;
    r = 0.62 + 0.35 * t;
    g = 0.77 + 0.21 * t;
    b = 1.0;
  } else if (c < 0.4) {
    const t = c / 0.4;
    r = 0.97 + 0.03 * t;
    g = 0.98 - 0.02 * t;
    b = 1.0 - 0.06 * t;
  } else if (c < 1.0) {
    const t = (c - 0.4) / 0.6;
    r = 1.0;
    g = 0.96 - 0.2 * t;
    b = 0.94 - 0.36 * t;
  } else {
    const t = (c - 1.0) / 1.0;
    r = 1.0;
    g = 0.76 - 0.28 * t;
    b = 0.58 - 0.32 * t;
  }

  const toHex = (v: number) =>
    Math.round(Math.max(0, Math.min(1, v)) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Convert real (RA, Dec, distanceLy) to navigable 3D Cartesian coordinates.
 * Uses smooth log-radial scaling so nearby stars (4 ly) and luminous supergiants
 * (500-860 ly) coexist with accurate 3D parallax & constellation distortion.
 */
export function starToCartesian(
  raHours: number,
  decDeg: number,
  distanceLy: number
): [number, number, number] {
  if (distanceLy <= 0.001) return [0, 0, 0];
  const raRad = (raHours / 24) * Math.PI * 2;
  const decRad = (decDeg * Math.PI) / 180;
  // Smooth log-compressed radius: 4 ly -> ~5.6, 25 ly -> ~11.8, 100 ly -> ~17.5, 600 ly -> ~25.4
  const r = 3.8 * Math.log(1 + distanceLy * 0.9);

  const x = r * Math.cos(decRad) * Math.cos(raRad);
  const y = r * Math.sin(decRad);
  const z = -r * Math.cos(decRad) * Math.sin(raRad);
  return [x, y, z];
}

export const REAL_NEARBY_STARS: RealStarEntry[] = [
  // Sol & Iconic Solar Neighborhood
  {
    id: "sol",
    name: "Sol (Sun)",
    spectralType: "G2V",
    raHours: 0,
    decDeg: 0,
    distanceLy: 0,
    bv: 0.65,
    prominent: true,
    note: "Our G2V main-sequence host star—origin (0, 0, 0) of the Local Interstellar astrometric map.",
  },
  {
    id: "proxima",
    name: "Proxima Centauri",
    spectralType: "M5.5Ve",
    raHours: 14.495,
    decDeg: -62.679,
    distanceLy: 4.246,
    bv: 1.82,
    prominent: true,
    note: "Nearest known star to the Sun; cool red dwarf hosting temperate rocky exoplanet Proxima b.",
  },
  {
    id: "sirius",
    name: "Sirius",
    spectralType: "A1V",
    raHours: 6.752,
    decDeg: -16.716,
    distanceLy: 8.6,
    bv: 0.0,
    prominent: true,
    note: "Brightest star in Earth's night sky (binary A1V + white dwarf Sirius B) just 8.6 light-years away.",
  },
  {
    id: "epsilon-eridani",
    name: "Epsilon Eridani",
    spectralType: "K2V",
    raHours: 3.549,
    decDeg: -9.458,
    distanceLy: 10.48,
    bv: 0.88,
    prominent: true,
    note: "Young orange dwarf surrounded by dual debris belts and a confirmed Jovian exoplanet.",
  },
  {
    id: "tau-ceti",
    name: "Tau Ceti",
    spectralType: "G8V",
    raHours: 1.735,
    decDeg: -15.937,
    distanceLy: 11.9,
    bv: 0.72,
    note: "Nearby metal-poor solar analog long studied in radial-velocity exoplanet searches.",
  },
  {
    id: "vega",
    name: "Vega",
    spectralType: "A0V",
    raHours: 18.615,
    decDeg: 38.783,
    distanceLy: 25.04,
    bv: 0.0,
    prominent: true,
    note: "Rapidly spinning A0V photometric zero-point star; will become Earth's northern pole star around 13,727 CE.",
  },
  {
    id: "arcturus",
    name: "Arcturus",
    spectralType: "K1.5III",
    raHours: 14.261,
    decDeg: 19.182,
    distanceLy: 36.7,
    bv: 1.23,
    prominent: true,
    note: "Ancient red-orange giant plunging steeply through the galactic disk on a halo-like trajectory.",
  },
  {
    id: "polaris",
    name: "Polaris",
    spectralType: "F7Ib",
    raHours: 2.53,
    decDeg: 89.264,
    distanceLy: 433,
    bv: 0.6,
    prominent: true,
    note: "Triple star system led by a Cepheid variable supergiant aligned within 0.7° of Earth's north celestial pole.",
  },
  {
    id: "kepler-186",
    name: "Kepler-186",
    spectralType: "M1V",
    raHours: 19.91,
    decDeg: 43.955,
    distanceLy: 582,
    bv: 1.44,
    prominent: true,
    note: "M-dwarf host of Kepler-186f—the first validated Earth-sized planet discovered in a star's habitable zone.",
  },

  // ORION CONSTELLATION (Wildly different real 3D distances: 243 ly to 1,340 ly!)
  {
    id: "betelgeuse",
    name: "Betelgeuse",
    spectralType: "M1-2Ia",
    raHours: 5.919,
    decDeg: 7.407,
    distanceLy: 548,
    bv: 1.85,
    prominent: true,
    note: "Colossal red supergiant in Orion (~760 solar radii), expected to explode as a core-collapse supernova within 100,000 years.",
  },
  {
    id: "rigel",
    name: "Rigel",
    spectralType: "B8Ia",
    raHours: 5.242,
    decDeg: -8.201,
    distanceLy: 863,
    bv: -0.03,
    prominent: true,
    note: "Blazing blue-white supergiant shining ~120,000× brighter than the Sun at Orion's foot.",
  },
  {
    id: "bellatrix",
    name: "Bellatrix",
    spectralType: "B2III",
    raHours: 5.419,
    decDeg: 6.35,
    distanceLy: 250,
    bv: -0.22,
    note: "Hot blue giant forming Orion's western shoulder—much closer than Betelgeuse and Rigel.",
  },
  {
    id: "mintaka",
    name: "Mintaka",
    spectralType: "O9.5II",
    raHours: 5.533,
    decDeg: -0.299,
    distanceLy: 690,
    bv: -0.22,
    note: "Western star of Orion's Belt, sitting almost directly on the celestial equator.",
  },
  {
    id: "alnilam",
    name: "Alnilam",
    spectralType: "B0Ia",
    raHours: 5.603,
    decDeg: -1.202,
    distanceLy: 1340,
    bv: -0.18,
    note: "Central star of Orion's Belt—an extraordinarily distant blue supergiant (>1,300 ly) that dramatically stretches Orion in 3D!",
  },
  {
    id: "alnitak",
    name: "Alnitak",
    spectralType: "O9.7Ib",
    raHours: 5.679,
    decDeg: -1.943,
    distanceLy: 817,
    bv: -0.21,
    note: "Eastern belt star of Orion, illuminating the nearby Flame and Horsehead nebulae.",
  },
  {
    id: "saiph",
    name: "Saiph",
    spectralType: "B0.5Ia",
    raHours: 5.796,
    decDeg: -9.67,
    distanceLy: 650,
    bv: -0.17,
    note: "Hot blue supergiant at Orion's southeastern corner radiating heavily in the ultraviolet.",
  },

  // URSA MAJOR (BIG DIPPER)
  {
    id: "dubhe",
    name: "Dubhe",
    spectralType: "K0III",
    raHours: 11.062,
    decDeg: 61.751,
    distanceLy: 123,
    bv: 1.07,
    note: "Orange giant pointer star of the Big Dipper (not a member of the Ursa Major moving group).",
  },
  {
    id: "merak",
    name: "Merak",
    spectralType: "A1V",
    raHours: 11.031,
    decDeg: 56.382,
    distanceLy: 79.7,
    bv: -0.02,
    note: "Lower pointer star of Ursa Major surrounded by a warm dusty debris disk.",
  },
  {
    id: "phecda",
    name: "Phecda",
    spectralType: "A0Ve",
    raHours: 11.897,
    decDeg: 53.695,
    distanceLy: 83.2,
    bv: 0.0,
    note: "Rapidly rotating white main-sequence star in the bowl of the Big Dipper.",
  },
  {
    id: "megrez",
    name: "Megrez",
    spectralType: "A3V",
    raHours: 12.257,
    decDeg: 57.033,
    distanceLy: 80.5,
    bv: 0.08,
    note: "Joins the bowl and handle of the Big Dipper; part of the Ursa Major moving group.",
  },
  {
    id: "alioth",
    name: "Alioth",
    spectralType: "A1IIIp",
    raHours: 12.9,
    decDeg: 55.96,
    distanceLy: 82.6,
    bv: -0.02,
    note: "Brightest star in Ursa Major and a chemically peculiar magnetic Ap star.",
  },
  {
    id: "mizar",
    name: "Mizar",
    spectralType: "A2V",
    raHours: 13.399,
    decDeg: 54.925,
    distanceLy: 82.9,
    bv: 0.02,
    note: "Famous quadruple star system forming an optical/physical pair with Alcor.",
  },
  {
    id: "alkaid",
    name: "Alkaid",
    spectralType: "B3V",
    raHours: 13.792,
    decDeg: 49.313,
    distanceLy: 103.9,
    bv: -0.19,
    note: "Young hot blue star at the tip of the Big Dipper handle, moving opposite to the dipper core.",
  },

  // CASSIOPEIA ('W' ASTERISM — 55 ly to 550 ly depth distortion!)
  {
    id: "caph",
    name: "Caph",
    spectralType: "F2III",
    raHours: 0.153,
    decDeg: 59.15,
    distanceLy: 54.7,
    bv: 0.34,
    note: "Delta Scuti variable subgiant on the western edge of Cassiopeia's 'W'.",
  },
  {
    id: "schedar",
    name: "Schedar",
    spectralType: "K0IIIa",
    raHours: 0.675,
    decDeg: 56.537,
    distanceLy: 228,
    bv: 1.17,
    note: "Luminous orange giant anchoring Cassiopeia—over 4× farther than neighboring Caph.",
  },
  {
    id: "gamma-cas",
    name: "Gamma Cassiopeiae",
    spectralType: "B0.5IVe",
    raHours: 0.945,
    decDeg: 60.717,
    distanceLy: 550,
    bv: -0.15,
    note: "Eruptive blue Be shell star spinning near breakup velocity, sitting 10× farther than Caph!",
  },
  {
    id: "ruchbah",
    name: "Ruchbah",
    spectralType: "A5IV",
    raHours: 1.43,
    decDeg: 60.235,
    distanceLy: 99.4,
    bv: 0.13,
    note: "Eclipsing binary subgiant forming the lower-right vertex of Cassiopeia.",
  },
  {
    id: "segin",
    name: "Segin",
    spectralType: "B3III",
    raHours: 1.907,
    decDeg: 63.67,
    distanceLy: 410,
    bv: -0.15,
    note: "Blue giant completing the eastern wing of Cassiopeia.",
  },
];

export interface ConstellationDef {
  id: string;
  name: string;
  color: string;
  edges: [string, string][];
}

export const CONSTELLATION_SETS: ConstellationDef[] = [
  {
    id: "orion",
    name: "Orion",
    color: "#D4A373",
    edges: [
      ["betelgeuse", "bellatrix"],
      ["betelgeuse", "alnitak"],
      ["bellatrix", "mintaka"],
      ["mintaka", "alnilam"],
      ["alnilam", "alnitak"],
      ["mintaka", "rigel"],
      ["alnitak", "saiph"],
      ["rigel", "saiph"],
    ],
  },
  {
    id: "ursa-major",
    name: "Ursa Major",
    color: "#93C5FD",
    edges: [
      ["dubhe", "merak"],
      ["merak", "phecda"],
      ["phecda", "megrez"],
      ["megrez", "dubhe"],
      ["megrez", "alioth"],
      ["alioth", "mizar"],
      ["mizar", "alkaid"],
    ],
  },
  {
    id: "cassiopeia",
    name: "Cassiopeia",
    color: "#E2E8F0",
    edges: [
      ["caph", "schedar"],
      ["schedar", "gamma-cas"],
      ["gamma-cas", "ruchbah"],
      ["ruchbah", "segin"],
    ],
  },
];

// ============================================================================
// EXOPLANET TRANSIT LAB PRESETS
// ============================================================================

export interface TransitLabParams {
  /** Ratio Rp / R* (0.008 to 0.16) */
  planetRadiusRatio: number;
  /** Orbital inclination in degrees (85.0 to 90.0) */
  inclinationDeg: number;
  /** Visual orbital speed multiplier (0.25 to 2.5) */
  orbitalSpeed: number;
  /** Photometric Gaussian noise sigma in ppm (10 to 2500) */
  noisePpm: number;
  /** Reference orbital period label in days (for physical transit duration) */
  periodDays: number;
  /** Scaled semi-major axis a / R* */
  scaledSemiMajor: number;
}

export interface TransitPreset {
  id: string;
  label: string;
  badge: string;
  params: TransitLabParams;
}

export const TRANSIT_PRESETS: TransitPreset[] = [
  {
    id: "hot-jupiter",
    label: "Hot Jupiter",
    badge: "Easy · ~1.5% dip",
    params: {
      planetRadiusRatio: 0.1225,
      inclinationDeg: 89.6,
      orbitalSpeed: 1.15,
      noisePpm: 500,
      periodDays: 3.52,
      scaledSemiMajor: 8.8,
    },
  },
  {
    id: "kepler-186f",
    label: "Super-Earth · Kepler-186f",
    badge: "Mid · ~625 ppm",
    params: {
      planetRadiusRatio: 0.025,
      inclinationDeg: 89.25,
      orbitalSpeed: 0.85,
      noisePpm: 160,
      periodDays: 129.9,
      scaledSemiMajor: 14.5,
    },
  },
  {
    id: "earth-analog",
    label: "Earth Analog",
    badge: "Hard · 84 ppm dip",
    params: {
      planetRadiusRatio: 0.00916,
      inclinationDeg: 89.85,
      orbitalSpeed: 0.7,
      noisePpm: 45,
      periodDays: 365.25,
      scaledSemiMajor: 20.0,
    },
  },
];

export interface FlightSpeedPreset {
  id: string;
  label: string;
  unitsPerSecond: number;
}

export const FLIGHT_SPEED_PRESETS: FlightSpeedPreset[] = [
  { id: "sublight", label: "Sub-light km/s", unitsPerSecond: 3.5 },
  { id: "c", label: "1c", unitsPerSecond: 9.0 },
  { id: "100lys", label: "100 ly/s", unitsPerSecond: 20.0 },
  { id: "10000lys", label: "10,000 ly/s", unitsPerSecond: 42.0 },
];

export interface LiveTransitSample {
  phase: number;
  trueFlux: number;
  observedFlux: number;
  inTransit: boolean;
}

/** Exact circle-circle intersection area of disk R=1 and planet radius p at center separation d */
function circleOverlapArea(p: number, d: number): number {
  if (d >= 1 + p) return 0;
  if (d <= Math.abs(1 - p)) return Math.PI * Math.min(1, p) * Math.min(1, p);
  const d2 = d * d;
  const p2 = p * p;
  const term1 =
    p2 * Math.acos(Math.max(-1, Math.min(1, (d2 + p2 - 1) / (2 * d * p))));
  const term2 = Math.acos(
    Math.max(-1, Math.min(1, (d2 + 1 - p2) / (2 * d)))
  );
  const term3 =
    0.5 *
    Math.sqrt(
      Math.max(0, (-d + p + 1) * (d + p - 1) * (d - p + 1) * (d + p + 1))
    );
  return term1 + term2 - term3;
}

/** Limb-darkened normalized transit flux at orbital phase phi in [-0.5, 0.5] */
export function computeLimbDarkenedFlux(
  phase: number,
  params: TransitLabParams
): { flux: number; inTransit: boolean; projectedSep: number } {
  const theta = phase * Math.PI * 2;
  const cosTheta = Math.cos(theta);
  if (cosTheta <= 0) {
    return { flux: 1.0, inTransit: false, projectedSep: 99 };
  }

  const incRad = (params.inclinationDeg * Math.PI) / 180;
  const aOverR = params.scaledSemiMajor;
  const xProj = aOverR * Math.sin(theta);
  const yProj = aOverR * Math.cos(incRad) * cosTheta;
  const d = Math.sqrt(xProj * xProj + yProj * yProj);
  const p = params.planetRadiusRatio;

  if (d >= 1 + p) {
    return { flux: 1.0, inTransit: false, projectedSep: d };
  }

  const overlap = circleOverlapArea(p, d);
  const u1 = 0.44;
  const u2 = 0.24;
  const totalStarFlux = Math.PI * (1 - u1 / 3 - u2 / 6);
  const rEff = Math.min(0.999, Math.max(0, d));
  const mu = Math.sqrt(Math.max(0.001, 1 - rEff * rEff));
  const localIntensity = 1 - u1 * (1 - mu) - u2 * Math.pow(1 - mu, 2);

  const blockedFlux = overlap * localIntensity;
  const normalized = Math.max(0.9, 1 - blockedFlux / totalStarFlux);
  return { flux: normalized, inTransit: true, projectedSep: d };
}

