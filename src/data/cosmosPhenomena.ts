import type { SolarPlanetSpec } from "./cosmosCatalog";

export type PhenomenonId = "supernova-pulsar" | "classical-nova";

export interface InterstellarPhenomenonMeta {
  id: PhenomenonId;
  name: string;
  designation: string;
  position: [number, number, number];
  category: string;
  keyMetrics: { label: string; value: string }[];
  summary: string;
  paperLabel: string;
  paperUrl: string;
}

export const INTERSTELLAR_PHENOMENA: InterstellarPhenomenonMeta[] = [
  {
    id: "supernova-pulsar",
    name: "Crab Supernova Remnant & Pulsar",
    designation: "M1 · PSR B0531+21 ANALOG",
    position: [15.5, 4.2, -13.5],
    category: "Core-Collapse Supernova + Magnetized Neutron Star",
    keyMetrics: [
      { label: "EXPANSION VEL", value: "~1,500 km/s" },
      { label: "PULSAR PERIOD", value: "33.5 ms (29.8 Hz)" },
      { label: "B-FIELD", value: "3.8 × 10⁸ Tesla" },
      { label: "NUCLEOSYNTHESIS", value: "Fe, O-III, H-α, r-process" },
    ],
    summary:
      "Expanding shockwave filaments of ionized H-alpha crimson and O-III teal-cyan forged in a core-collapse supernova, energized from within by a spinning neutron star sweeping twin collimated relativistic lighthouse jets.",
    paperLabel: "NASA / ESA — Crab Nebula & Pulsar Wind Physics",
    paperUrl:
      "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/",
  },
  {
    id: "classical-nova",
    name: "Classical Nova Binary Flare",
    designation: "T CrB / RS Oph RECURRENT NOVA ANALOG",
    position: [-15.5, -3.2, -12.0],
    category: "White Dwarf + Red Giant Binary Accretion",
    keyMetrics: [
      { label: "DONOR / ACCRETOR", value: "Red Giant → White Dwarf" },
      { label: "OUTBURST MECHANISM", value: "Thermonuclear Runaway" },
      { label: "PEAK BRIGHTENING", value: "+8 to +10 Magnitudes" },
      { label: "EJECTA VELOCITY", value: "1,000 – 4,000 km/s" },
    ],
    summary:
      "Hydrogen-rich gas siphoned from a swollen red giant spirals onto a degenerate white dwarf until surface pressure ignites a sudden thermonuclear runaway—blasting an expanding luminous nova shell without destroying the star.",
    paperLabel: "arXiv — Classical & Recurrent Nova Thermonuclear Outbursts",
    paperUrl: "https://arxiv.org/abs/2011.08751",
  },
];

export const NAMED_MINOR_BODIES: SolarPlanetSpec[] = [
  {
    id: "ceres",
    name: "1 Ceres",
    classification: "Main-Belt Dwarf Planet",
    semiMajorAu: 2.77,
    sceneSemiMajor: 13.7,
    eccentricity: 0.076,
    inclinationDeg: 10.59,
    periodDays: 1682,
    velocityKms: 17.9,
    axialTiltDeg: 4.0,
    gravityMs2: 0.28,
    sceneRadius: 0.16,
    initialAnomaly: 0.6,
    atmosphere: "Transient water-vapor exosphere",
    summary:
      "Largest object in the Main Asteroid Belt (939 km diameter); NASA Dawn revealed bright sodium-carbonate brine deposits in Occator Crater and cryovolcano Ahuna Mons.",
    colorA: "#6B6862",
    colorB: "#A39E95",
    rimColor: "#CBD5E1",
    bandFreq: 3.0,
  },
  {
    id: "vesta",
    name: "4 Vesta",
    classification: "Differentiated Protoplanet",
    semiMajorAu: 2.36,
    sceneSemiMajor: 12.9,
    eccentricity: 0.089,
    inclinationDeg: 7.14,
    periodDays: 1325,
    velocityKms: 19.34,
    axialTiltDeg: 29.0,
    gravityMs2: 0.25,
    sceneRadius: 0.13,
    initialAnomaly: 3.4,
    atmosphere: "None (airless basaltic crust)",
    summary:
      "Second-most massive asteroid-belt body with an iron-nickel core and the colossal 505 km Rheasilvia impact basin at its south pole.",
    colorA: "#73695F",
    colorB: "#B5A99B",
    rimColor: "#E2E8F0",
    bandFreq: 4.0,
  },
  {
    id: "bennu",
    name: "101955 Bennu",
    classification: "Carbonaceous NEA (OSIRIS-REx)",
    semiMajorAu: 1.126,
    sceneSemiMajor: 9.8,
    eccentricity: 0.204,
    inclinationDeg: 6.03,
    periodDays: 436.6,
    velocityKms: 28.0,
    axialTiltDeg: 177.6,
    gravityMs2: 0.00008,
    sceneRadius: 0.11,
    initialAnomaly: 5.1,
    atmosphere: "Active particle-ejection plumes",
    summary:
      "490m B-type rubble-pile asteroid sampled by NASA OSIRIS-REx; returned grains contained soluble phosphates, ammonia, and key prebiotic building blocks of RNA & ATP.",
    colorA: "#2E2C2A",
    colorB: "#5C5854",
    rimColor: "#D4A373",
    bandFreq: 5.0,
  },
  {
    id: "pluto-charon",
    name: "Pluto–Charon",
    classification: "Kuiper Belt Binary Dwarf Planet",
    semiMajorAu: 39.48,
    sceneSemiMajor: 37.8,
    eccentricity: 0.249,
    inclinationDeg: 17.16,
    periodDays: 90560,
    velocityKms: 4.67,
    axialTiltDeg: 122.5,
    gravityMs2: 0.62,
    sceneRadius: 0.22,
    initialAnomaly: 2.1,
    atmosphere: "Tenuous N₂, CH₄, CO seasonal haze",
    summary:
      "Mutually tidally locked binary system in the Kuiper Belt; New Horizons unveiled nitrogen-ice glaciers across Sputnik Planitia and water-ice mountain ranges.",
    colorA: "#7D6857",
    colorB: "#DFCFC0",
    rimColor: "#93C5FD",
    bandFreq: 4.0,
  },
];
