// ============================================================================
// COSMOS OBSERVATORY — EDITABLE ASTRONOMY DATA, LANDMARKS, GALLERY & ARCHIVE
// ============================================================================

export type WavelengthBand = "optical" | "infrared" | "radio" | "xray";

export interface WavelengthConfig {
  id: WavelengthBand;
  label: string;
  observatory: string;
  spectrumRange: string;
  note: string;
  accentHex: string;
}

export const wavelengthBands: WavelengthConfig[] = [
  {
    id: "optical",
    label: "Optical · Hubble",
    observatory: "Hubble Space Telescope (WFC3)",
    spectrumRange: "380 – 750 nm",
    note: "Visible starlight, ionized hydrogen emission, and dust-silhouette absorption lanes.",
    accentHex: "#E2E8F0",
  },
  {
    id: "infrared",
    label: "Infrared · JWST",
    observatory: "James Webb Space Telescope (NIRCam / MIRI)",
    spectrumRange: "0.6 – 28 μm",
    note: "Pierces dense molecular dust clouds to reveal protostars and high-redshift galaxies.",
    accentHex: "#D4A373",
  },
  {
    id: "radio",
    label: "Radio · EHT",
    observatory: "Event Horizon Telescope (1.3 mm VLBI)",
    spectrumRange: "230 GHz (1.3 mm)",
    note: "Synchrotron emission from magnetized relativistic plasma spiraling near the event horizon.",
    accentHex: "#F59E0B",
  },
  {
    id: "xray",
    label: "X-Ray · Chandra",
    observatory: "Chandra X-Ray Observatory",
    spectrumRange: "0.1 – 10 keV",
    note: "Superheated accretion coronae, relativistic jets, and pulsar wind nebulae at millions of Kelvin.",
    accentHex: "#93C5FD",
  },
];

export interface DeepSpaceLandmark {
  id: string;
  name: string;
  catalogId: string;
  type: string;
  position: [number, number, number];
  distance: string;
  ra: string;
  dec: string;
  redshift: string;
  highlightColor: string;
  visualKind:
    | "smbh"
    | "galaxy"
    | "nebula"
    | "pulsar"
    | "exoplanet"
    | "quasar"
    | "probe";
  summary: string;
  wavelengthNotes: Record<WavelengthBand, string>;
}

export const deepSpaceLandmarks: DeepSpaceLandmark[] = [
  {
    id: "sgr-a",
    name: "Sagittarius A*",
    catalogId: "SGR A* · GALACTIC CENTER",
    type: "Supermassive Black Hole",
    position: [0, 0, 0],
    distance: "26,670 ly",
    ra: "17h 45m 40.04s",
    dec: "-29° 00' 28.1\"",
    redshift: "z ≈ 0.000",
    highlightColor: "#D4A373",
    visualKind: "smbh",
    summary:
      "The 4.3 million solar-mass compact gravitational anchor at the heart of the Milky Way, directly imaged by the Event Horizon Telescope in 2022.",
    wavelengthNotes: {
      optical: "Heavily obscured (~30 magnitudes of extinction) by intervening galactic dust.",
      infrared: "S-stars like S2 tracked cleanly at pericenter speeds reaching ~2.5% the speed of light.",
      radio: "Resolves the 51.8-microarcsecond bright synchrotron emission ring surrounding the shadow.",
      xray: "Periodic high-energy flares triggered by magnetic reconnection in the inner accretion flow.",
    },
  },
  {
    id: "andromeda-m31",
    name: "Andromeda (M31)",
    catalogId: "NGC 224 · LOCAL GROUP",
    type: "Barred Spiral Galaxy",
    position: [-24, 7, -18],
    distance: "2.537 Mly",
    ra: "00h 42m 44.3s",
    dec: "+41° 16' 09\"",
    redshift: "z = -0.001001",
    highlightColor: "#CBD5E1",
    visualKind: "galaxy",
    summary:
      "Our nearest major spiral neighbor containing ~1 trillion stars, approaching the Milky Way at ~110 km/s (blueshifted) toward a merger in ~4.5 Gyr.",
    wavelengthNotes: {
      optical: "Reveals luminous core bulge, globular clusters, and sweeping dust lanes.",
      infrared: "Maps cool star-forming dust rings spanning over 150,000 light-years.",
      radio: "21-cm neutral hydrogen (HI) line traces flat outer rotation curves indicating dark matter.",
      xray: "Highlights hundreds of X-ray binaries and supernova remnants across the galactic disk.",
    },
  },
  {
    id: "pillars-of-creation",
    name: "Pillars of Creation",
    catalogId: "M16 · EAGLE NEBULA",
    type: "Molecular Star-Forming Columns",
    position: [22, 6, -16],
    distance: "6,500 ly",
    ra: "18h 18m 48.0s",
    dec: "-13° 49' 00\"",
    redshift: "z ≈ 0.000",
    highlightColor: "#D4A373",
    visualKind: "nebula",
    summary:
      "Towering 4–5 light-year trunks of cold molecular hydrogen and dust sculpted by intense ultraviolet photoevaporation from newborn O/B stars.",
    wavelengthNotes: {
      optical: "Opaque dark silhouettes rimmed by glowing ionized oxygen and sulfur edges.",
      infrared: "Pillars turn translucent, exposing glowing red protostars actively collapsing inside the tips.",
      radio: "Traces cold CO molecular gas kinematics and dense prestellar cores.",
      xray: "Detects magnetically active young T Tauri stars embedded across the cluster.",
    },
  },
  {
    id: "crab-nebula-m1",
    name: "Crab Nebula (M1)",
    catalogId: "NGC 1952 · SN 1054",
    type: "Pulsar Wind Supernova Remnant",
    position: [-18, -8, 15],
    distance: "6,500 ly",
    ra: "05h 34m 31.9s",
    dec: "+22° 00' 52.2\"",
    redshift: "z ≈ 0.000",
    highlightColor: "#93C5FD",
    visualKind: "pulsar",
    summary:
      "Expanding debris of the 1054 CE supernova powered by a central neutron star spinning 30.2 times per second.",
    wavelengthNotes: {
      optical: "Filamentary cage of ejected sulfur, oxygen, and hydrogen expanding at ~1,500 km/s.",
      infrared: "Glow of warm dust grains synthesized directly inside the supernova ejecta.",
      radio: "Sharp 33-millisecond dual radio pulses locked to the neutron star's rotation.",
      xray: "Reveals twin polar jets and an inner relativistic termination shock ring.",
    },
  },
  {
    id: "kepler-186f",
    name: "Kepler-186f",
    catalogId: "KOI-571.05 · CYGNUS",
    type: "Habitable-Zone Exoplanet",
    position: [18, -7, 14],
    distance: "582 ly",
    ra: "19h 54m 36.6s",
    dec: "+43° 57' 18.0\"",
    redshift: "z ≈ 0.000",
    highlightColor: "#94A3B8",
    visualKind: "exoplanet",
    summary:
      "First validated Earth-sized planet (~1.17 R⊕) discovered in the habitable zone of another star via Kepler transit photometry (129.9-day orbit).",
    wavelengthNotes: {
      optical: "Detected via periodic 0.04% stellar flux dips every 129.9 days.",
      infrared: "Host M1-dwarf emits peak flux in near-IR, favoring future atmospheric spectroscopy.",
      radio: "Candidate target for magnetospheric aurora and stellar flare monitoring.",
      xray: "Host star X-ray activity governs long-term atmospheric escape rates.",
    },
  },
  {
    id: "ton-618",
    name: "TON 618",
    catalogId: "CANES VENATICI · HYPER-QUASAR",
    type: "Ultramassive Black Hole (~40B M☉)",
    position: [26, 11, 22],
    distance: "10.4 Gly (lookback)",
    ra: "12h 28m 24.9s",
    dec: "+31° 28' 37.6\"",
    redshift: "z = 2.219",
    highlightColor: "#F59E0B",
    visualKind: "quasar",
    summary:
      "One of the most massive black holes ever measured—its Schwarzschild diameter spans ~1,580 AU, outshining its entire host galaxy by 100×.",
    wavelengthNotes: {
      optical: "Intense Lyman-alpha emission blob stretching over 300,000 light-years.",
      infrared: "Rest-frame UV accretion light redshifted deep into the near-infrared band.",
      radio: "Radio-loud quasar showing giant relativistic jet structure.",
      xray: "Extreme hard X-ray luminosity powered by Compton-upscattered disk photons.",
    },
  },
  {
    id: "voyager-1",
    name: "Voyager 1",
    catalogId: "NASA DSN · INTERSTELLAR",
    type: "Deep-Space Interstellar Probe",
    position: [-12, 4, 20],
    distance: "165+ AU (~22.9 lh)",
    ra: "17h 14m 19s",
    dec: "+12° 13' 00\"",
    redshift: "v ≈ 17.0 km/s",
    highlightColor: "#E2E8F0",
    visualKind: "probe",
    summary:
      "Humanity's farthest spacecraft—crossed the heliopause in August 2012 and still returns interstellar plasma-wave telemetry via a 23-watt transmitter.",
    wavelengthNotes: {
      optical: "Too faint to resolve optically; last imaged Earth as the 'Pale Blue Dot' from 40 AU.",
      infrared: "Powered by three Pu-238 RTGs radiating residual waste heat into deep space.",
      radio: "Tracked at 8.4 GHz (X-band) by NASA's 70-meter Deep Space Network dishes.",
      xray: "Samples galactic cosmic rays unshielded by the Sun's magnetic heliosphere.",
    },
  },
];

export interface DeepSpacePhoto {
  id: string;
  title: string;
  instrument: string;
  imageUrl: string;
  fallbackUrl: string;
  ra: string;
  dec: string;
  distance: string;
  redshift: string;
  credit: string;
  caption: string;
}

export const deepSpaceGallery: DeepSpacePhoto[] = [
  {
    id: "carina-cliffs",
    title: "Carina Nebula — Cosmic Cliffs",
    instrument: "JWST · NIRCam (0.9 – 4.7 μm)",
    imageUrl:
      "https://images-assets.nasa.gov/image/carina_nebula/carina_nebula~medium.jpg",
    fallbackUrl:
      "https://images-assets.nasa.gov/image/carina_nebula/carina_nebula~small.jpg",
    ra: "10h 44m 19s",
    dec: "-59° 53' 21\"",
    distance: "7,600 ly",
    redshift: "z ≈ 0.000",
    credit: "NASA, ESA, CSA, STScI",
    caption:
      "The cavernous edge of gaseous star-forming region NGC 3324 sculpted by intense ultraviolet radiation and stellar winds from massive young stars.",
  },
  {
    id: "smacs-0723",
    title: "SMACS 0723 — Webb's First Deep Field",
    instrument: "JWST · NIRCam (12.5 hr exposure)",
    imageUrl:
      "https://images-assets.nasa.gov/image/webb_first_deep_field/webb_first_deep_field~medium.jpg",
    fallbackUrl:
      "https://images-assets.nasa.gov/image/webb_first_deep_field/webb_first_deep_field~small.jpg",
    ra: "07h 23m 19.5s",
    dec: "-73° 27' 15.6\"",
    distance: "4.6 Gly (cluster)",
    redshift: "z = 0.39 (lensed to z > 8)",
    credit: "NASA, ESA, CSA, STScI",
    caption:
      "Thousands of ancient galaxies magnified into curved Einstein arcs by the immense gravitational well of foreground cluster SMACS 0723.",
  },
  {
    id: "m87-eht",
    title: "M87* — Event Horizon Shadow",
    instrument: "Event Horizon Telescope · 1.3 mm VLBI",
    imageUrl: "https://cdn.eso.org/images/screen/eso1907a.jpg",
    fallbackUrl:
      "https://images-assets.nasa.gov/image/PIA23122/PIA23122~medium.jpg",
    ra: "12h 30m 49.4s",
    dec: "+12° 23' 28.0\"",
    distance: "53.5 Mly",
    redshift: "z = 0.00428",
    credit: "EHT Collaboration / ESO",
    caption:
      "First direct horizon-scale image of a 6.5-billion-solar-mass black hole shadow at the core of elliptical galaxy Messier 87, brightened on the south by relativistic Doppler beaming.",
  },
  {
    id: "pillars-jwst",
    title: "Pillars of Creation — Eagle Nebula (M16)",
    instrument: "JWST · NIRCam",
    imageUrl: "https://cdn.esawebb.org/archives/images/screen/weic2216b.jpg",
    fallbackUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000842/GSFC_20171208_Archive_e000842~medium.jpg",
    ra: "18h 18m 48.0s",
    dec: "-13° 49' 00\"",
    distance: "6,500 ly",
    redshift: "z ≈ 0.000",
    credit: "NASA, ESA, CSA, STScI",
    caption:
      "Near-infrared wavelengths pierce the dense gas pillars of Messier 16, uncovering bright crimson knots of freshly forming stars and supersonic jets.",
  },
];

// ============================================================================
// THE COSMIC ARCHIVE — EXACTLY 4 FILTERABLE TOPICS
// ============================================================================

export type CosmicArchiveCategory =
  | "Black Holes & General Relativity"
  | "Exoplanet Detection & Astro-ML"
  | "Dark Matter & Cosmology"
  | "Spacecraft & Orbital Mechanics";

export const cosmicArchiveCategories: readonly CosmicArchiveCategory[] = [
  "Black Holes & General Relativity",
  "Exoplanet Detection & Astro-ML",
  "Dark Matter & Cosmology",
  "Spacecraft & Orbital Mechanics",
] as const;

export interface CosmicArchiveEntry {
  id: string;
  category: CosmicArchiveCategory;
  title: string;
  equationLabel: string;
  equation: string;
  summary: string;
  keyTakeaways: string[];
  sourceName: string;
  sourceUrl: string;
}

export const cosmicArchiveEntries: CosmicArchiveEntry[] = [
  {
    id: "schwarzschild-kerr",
    category: "Black Holes & General Relativity",
    title: "Schwarzschild Horizon, Kerr Frame-Dragging & EHT Shadow",
    equationLabel: "SCHWARZSCHILD RADIUS & TIME DILATION",
    equation: "R_s = 2GM / c²   ·   dτ / dt = √(1 - R_s / r)",
    summary:
      "Non-rotating black holes are fully characterized by mass M and event horizon R_s, while spinning Kerr black holes drag surrounding spacetime (ergosphere) and shrink the innermost stable circular orbit (ISCO) from 3 R_s down toward 0.5 R_s.",
    keyTakeaways: [
      "Photon sphere sits at r = 1.5 R_s; gravitational lensing magnifies the observed shadow radius to √27/2 · R_s ≈ 2.6 R_s.",
      "Hawking radiation predicts quantum blackbody emission with temperature T_H = ħc³ / (8πGMk_B), inversely proportional to mass.",
      "EHT interferometry synthesizes an Earth-sized aperture at 230 GHz to resolve ~20 microarcsecond horizon structures.",
    ],
    sourceName: "EHT Collaboration — M87* Paper I (ApJL)",
    sourceUrl: "https://iopscience.iop.org/article/10.3847/2041-8213/ab0ec7",
  },
  {
    id: "hawking-kerr-notes",
    category: "Black Holes & General Relativity",
    title: "Relativistic Accretion & Doppler Beaming",
    equationLabel: "RELATIVISTIC FREQUENCY SHIFT",
    equation: "g = √(1 - 3GM / rc²) / (1 + β cos θ)",
    summary:
      "Plasma orbiting near relativistic speeds experiences strong beaming: light emitted on the approaching side is boosted in intensity by g⁴ and blueshifted, creating the asymmetric crescent seen in Gargantua and M87*.",
    keyTakeaways: [
      "Kerr spin parameter a* = Jc / GM² ∈ [0, 1) governs radiative efficiency—up to ~42% of rest-mass energy can be radiated.",
      "General Relativistic Magnetohydrodynamics (GRMHD) simulations bridge plasma turbulence with VLBI observables.",
    ],
    sourceName: "arXiv — Interstellar Black Hole Ray-Tracing (James et al.)",
    sourceUrl: "https://arxiv.org/abs/1502.03808",
  },
  {
    id: "exoplanet-transit-ml",
    category: "Exoplanet Detection & Astro-ML",
    title: "Transit Photometry, Radial Velocity & ML Classification",
    equationLabel: "TRANSIT DEPTH & RV SEMI-AMPLITUDE",
    equation: "ΔF / F ≈ (R_p / R_*)²   ·   K ∝ M_p sin(i) / (M_*²/³ P¹/³)",
    summary:
      "Combining transit depth (planet radius) with radial velocity wobble (planet mass) yields bulk density—distinguishing rocky super-Earths from gaseous mini-Neptunes while ML models filter out astrophysical false positives.",
    keyTakeaways: [
      "Kepler & TESS light curves suffer extreme class imbalance; PR-AUC and calibrated probabilities beat raw accuracy.",
      "Common false positives include grazing eclipsing binaries, background blends, and stellar spot modulation.",
      "Tabular gradient-boosted trees and 1D CNNs on phase-folded flux arrays achieve >95% candidate vetting recall.",
    ],
    sourceName: "NASA Exoplanet Archive (Caltech / IPAC)",
    sourceUrl: "https://exoplanetarchive.ipac.caltech.edu/",
  },
  {
    id: "kepler-tess-vetting",
    category: "Exoplanet Detection & Astro-ML",
    title: "Deep Learning for Automated Exoplanet Vetting",
    equationLabel: "SIGNAL-TO-NOISE RATIO (TRANSIT)",
    equation: "SNR ≈ (ΔF / σ) · √(N_transits · n_in-transit)",
    summary:
      "Phase-folding multi-year photometric series amplifies sub-millimagnitude Earth-like transits above photon shot noise, enabling convolutional networks (like AstroNet) to separate genuine planetary transits from instrumental systematics.",
    keyTakeaways: [
      "Global + local light-curve views capture both secondary eclipses and ingress/egress V-vs-U shape morphology.",
      "Directly inspires the reproducible tabular & light-curve ML workflows in ParitoshJ1/ml-astro-workspace.",
    ],
    sourceName: "arXiv — Identifying Exoplanets with Deep Learning (Shallue & Vanderburg)",
    sourceUrl: "https://arxiv.org/abs/1712.05044",
  },
  {
    id: "dark-matter-friedmann",
    category: "Dark Matter & Cosmology",
    title: "Galaxy Rotation Curves, Friedmann Dynamics & CMB",
    equationLabel: "FRIEDMANN EQUATION",
    equation: "H² = (ȧ / a)² = (8πG / 3)ρ - kc² / a² + Λc² / 3",
    summary:
      "Flat outer galactic rotation velocities v(r) ≈ const defy Keplerian falloff (v ∝ r⁻¹/²), pointing to extended cold dark matter halos, while CMB acoustic peaks tightly constrain the ΛCDM cosmic energy budget (~68% dark energy, ~27% dark matter, ~5% baryons).",
    keyTakeaways: [
      "Strong & weak gravitational lensing map dark matter mass distributions directly via spacetime curvature.",
      "Planck satellite measurements of CMB temperature anisotropy ΔT/T ~ 10⁻⁵ reveal the primordial density seeds of galaxies.",
      "Cosmological redshift 1 + z = a₀ / a(t_emit) links observed spectral stretch directly to cosmic expansion history.",
    ],
    sourceName: "ESA Planck Legacy Archive — Cosmological Parameters",
    sourceUrl: "https://arxiv.org/abs/1807.06209",
  },
  {
    id: "gravitational-lensing-cosmo",
    category: "Dark Matter & Cosmology",
    title: "Einstein Rings & Strong Gravitational Lensing",
    equationLabel: "EINSTEIN ANGULAR RADIUS",
    equation: "θ_E = √( (4GM / c²) · (D_LS / (D_L · D_S)) )",
    summary:
      "Massive galaxy clusters like SMACS 0723 act as natural cosmic telescopes, magnifying faint z > 8 galaxies into luminous arcs and providing an independent probe of dark-matter substructure and the Hubble constant H₀.",
    keyTakeaways: [
      "Time delays between multiply-imaged lensed quasars measure cosmological distances directly.",
      "CNNs trained on simulated lensed cutouts are actively discovering new Einstein rings in Euclid and Rubin surveys.",
    ],
    sourceName: "ESA Euclid Mission — Dark Universe Science",
    sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Euclid",
  },
  {
    id: "orbital-vis-viva",
    category: "Spacecraft & Orbital Mechanics",
    title: "Vis-Viva Dynamics, Hohmann Transfers & Delta-V Budgets",
    equationLabel: "VIS-VIVA & TSIOLKOVSKY EQUATIONS",
    equation: "v² = μ(2/r - 1/a)   ·   Δv = I_sp · g₀ · ln(m₀ / m_f)",
    summary:
      "The vis-viva energy conservation law governs every conic trajectory from LEO satellites to interplanetary cruises, while two-impulse Hohmann ellipses minimize fuel Δv between coplanar circular orbits.",
    keyTakeaways: [
      "Oberth effect: firing engines at periapsis (highest velocity) maximizes specific mechanical energy gain per unit propellant.",
      "Lagrange points (L1–L5) balance gravitational and centrifugal forces—JWST orbits Sun-Earth L2 (~1.5 million km away) for thermal stability.",
      "Gravity assists exchange minuscule planetary orbital momentum for huge spacecraft heliocentric Δv (used by Voyager 1 & 2).",
    ],
    sourceName: "NASA JPL — Basics of Space Flight",
    sourceUrl: "https://science.nasa.gov/learn/basics-of-space-flight/",
  },
  {
    id: "lagrange-three-body",
    category: "Spacecraft & Orbital Mechanics",
    title: "Circular Restricted Three-Body Problem & Halo Orbits",
    equationLabel: "JACOBI INTEGRAL CONSTANT",
    equation: "C_J = 2U*(x, y, z) - (ẋ² + ẏ² + ż²)",
    summary:
      "Beyond two-body Keplerian ellipses, the three-body effective potential opens low-energy manifolds and quasi-periodic Halo orbits around L1 and L2—essential for modern space observatories and lunar gateway trajectories.",
    keyTakeaways: [
      "L1, L2, and L3 are saddle points requiring periodic station-keeping burns; L4 and L5 are linearly stable for mass ratios < 0.0385.",
      "Directly connects mechanical engineering dynamics and control theory with deep-space mission design.",
    ],
    sourceName: "arXiv — Dynamical Systems & Low-Energy Space Mission Design",
    sourceUrl: "https://arxiv.org/abs/math/0503219",
  },
];
