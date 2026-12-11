// ============================================================================
// 2026 FRONTIER ASTRONOMY, ASTRO-ML & SPACE EXPLORATION KNOWLEDGE BASE
// Structured into 5 filterable domains with long-form expandable dossiers.
// ============================================================================

export type ResearchDomain =
  | "Frontiers of Astro-ML & AI in Space"
  | "2026 Frontier Space Exploration & Active Missions"
  | "Relativity, Black Holes & Spacetime Geometry"
  | "Cosmology & Open Mysteries"
  | "Astrodynamics & Propulsion Frontiers";

export const RESEARCH_DOMAINS: readonly ResearchDomain[] = [
  "Frontiers of Astro-ML & AI in Space",
  "2026 Frontier Space Exploration & Active Missions",
  "Relativity, Black Holes & Spacetime Geometry",
  "Cosmology & Open Mysteries",
  "Astrodynamics & Propulsion Frontiers",
] as const;

export interface ResearchDossier {
  id: string;
  domain: ResearchDomain;
  title: string;
  subtitle: string;
  coreIdea: string;
  equations: { label: string; expression: string }[];
  frontierAndOpenProblems: string[];
  newSolutionsExplored: string[];
  references: { title: string; url: string }[];
}

export const COSMOS_RESEARCH_DOSSIERS: ResearchDossier[] = [
  // ==========================================================================
  // DOMAIN 1: FRONTIERS OF ASTRO-ML & AI IN SPACE
  // ==========================================================================
  {
    id: "astro-foundation-models",
    domain: "Frontiers of Astro-ML & AI in Space",
    title: "Astronomical Foundation Models (AstroCLIP & UniverseTBD)",
    subtitle: "Cross-modal vision-spectrum pretraining for zero-shot astrophysics",
    coreIdea:
      "Instead of training siloed task-specific CNNs for every survey, multimodal astronomical foundation models (such as AstroCLIP and Polymathic AI's Multimodal Universe) align multi-band galaxy imaging with high-resolution 1D optical spectra in a shared contrastive embedding space—enabling zero-shot photometric redshift estimation, morphological similarity search, and stellar property inference.",
    equations: [
      {
        label: "SYMMETRIC CONTRASTIVE ALIGNMENT (CLIP / INFONCE)",
        expression:
          "L = -½ Σ [ log( exp(z_img · z_spec / τ) / Σ_j exp(z_img · z_spec,j / τ) ) ]",
      },
    ],
    frontierAndOpenProblems: [
      "Domain shift across instruments: PSF variations, seeing conditions, and filter bandpasses differ sharply between DESI Legacy, JWST, Euclid, and Rubin LSST.",
      "Calibrated uncertainty quantification is essential—scientific inference requires posterior distributions over physical parameters, not just point predictions.",
    ],
    newSolutionsExplored: [
      "Cross-survey masked autoencoders (MAE) paired with PSF-aware conditioning tokens and simulation-based inference (SBI) heads.",
      "Open standardized multimodal datasets (UniverseTBD / Multimodal Universe) unifying 100 TB+ of aligned spectra, images, and light curves.",
    ],
    references: [
      {
        title: "arXiv — AstroCLIP: A Cross-Modal Foundation Model for Galaxies (Parker et al.)",
        url: "https://arxiv.org/abs/2310.03024",
      },
      {
        title: "arXiv — The Multimodal Universe: Enabling Large-Scale Machine Learning in Astronomy",
        url: "https://arxiv.org/abs/2412.02527",
      },
    ],
  },
  {
    id: "rubin-lsst-brokers",
    domain: "Frontiers of Astro-ML & AI in Space",
    title: "Vera C. Rubin Observatory (LSST) Real-Time Alert Brokers",
    subtitle: "Streaming ML classification at ~10 million transient sky alerts per night",
    coreIdea:
      "Rubin's 3.2-gigapixel camera surveys the entire southern sky every ~3 nights, generating ~10 million difference-imaging transient alerts nightly (supernovae, kilonovae, tidal disruption events, asteroids). Real-time alert brokers (ALeRCE, Fink, ANTARES, Lasair) must triage, classify, and trigger robotic spectroscopic follow-up within 60 seconds of shutter close.",
    equations: [
      {
        label: "DIFFERENCE IMAGING FLUX SIGNIFICANCE",
        expression: "S/N_diff = (I_sci - K ⊗ I_ref) / √(σ_sci² + σ_ref²)",
      },
    ],
    frontierAndOpenProblems: [
      "Early-epoch classification: identifying rare kilonovae or Type Ia supernovae after only 1–2 photometric detections before peak brightness.",
      "Severe class imbalance and bogus-artifact rejection (satellite trails, cosmic rays, dipole subtraction residuals).",
    ],
    newSolutionsExplored: [
      "Irregularly sampled time-series transformers (ATAT / ParSNIP) and active-learning anomaly pipelines that flag out-of-distribution cosmic transients for immediate Keck/VLT follow-up.",
      "Real-time cross-matching with multi-messenger gravitational-wave (LIGO/Virgo) and neutrino (IceCube) triggers.",
    ],
    references: [
      {
        title: "NSF–DOE Vera C. Rubin Observatory — Alert Production & Brokers",
        url: "https://www.lsst.org/scientists/alert-brokers",
      },
      {
        title: "arXiv — Real-Time Transient Classification with ALeRCE & Fink Brokers",
        url: "https://arxiv.org/abs/2008.03311",
      },
    ],
  },
  {
    id: "pinns-neural-odes",
    domain: "Frontiers of Astro-ML & AI in Space",
    title: "Physics-Informed Neural Networks (PINNs) & Neural ODEs in Space",
    subtitle: "Fast gravitational-wave inference & differentiable N-body / orbital surrogates",
    coreIdea:
      "Traditional MCMC gravitational-wave parameter estimation for LIGO/Virgo/KAGRA binary mergers takes hours to days, while full N-body cosmological and spacecraft trajectory sweeps are computationally expensive. PINNs, Neural ODEs, and normalizing flows (e.g., DINGO) embed Hamiltonian/relativistic conservation laws directly into the loss or architecture, achieving millisecond posterior inference.",
    equations: [
      {
        label: "PHYSICS-INFORMED RESIDUAL LOSS & HAMILTONIAN FLOW",
        expression:
          "L_total = L_data + λ‖ ∂u/∂t + N[u; θ] ‖²   ·   dq/dt = ∂H/∂p,  dp/dt = -∂H/∂q",
      },
    ],
    frontierAndOpenProblems: [
      "Long-horizon symplectic drift: standard black-box neural integrators violate energy and angular momentum conservation over millions of orbits.",
      "Handling overlapping gravitational-wave signals in next-generation detectors (Einstein Telescope, Cosmic Explorer, LISA).",
    ],
    newSolutionsExplored: [
      "Symplectic Neural Networks (SympNets) and Hamiltonian Neural ODEs that guarantee phase-space volume preservation.",
      "Neural Posterior Estimation (DINGO) inferring 15-dimensional binary black hole merger parameters in ~2 seconds with exact importance-sampling verification.",
    ],
    references: [
      {
        title: "arXiv — DINGO: Real-Time Gravitational-Wave Inference with Neural Posterior Estimation",
        url: "https://arxiv.org/abs/2106.12594",
      },
      {
        title: "arXiv — Hamiltonian Neural Networks for Symplectic Orbital Dynamics",
        url: "https://arxiv.org/abs/1906.01563",
      },
    ],
  },
  {
    id: "self-supervised-exoplanet-ml",
    domain: "Frontiers of Astro-ML & AI in Space",
    title: "Self-Supervised Exoplanet & Light-Curve Anomaly Detection",
    subtitle: "Extracting sub-100 ppm planetary transits from Kepler, TESS & PLATO noise",
    coreIdea:
      "Detecting Earth-sized transits buried under stellar granulation, starspot modulation, and spacecraft jitter requires models that learn intrinsic stellar variability representations without exhaustive manual labels—combining phase-folded 1D CNNs, self-supervised masked light-curve encoders, and calibrated PR-AUC vetting ensembles.",
    equations: [
      {
        label: "TRANSIT DEPTH & PHASE-FOLDED SIGNAL-TO-NOISE",
        expression:
          "ΔF/F ≈ (R_p / R_*)²   ·   SNR ≈ (ΔF / σ_cdpp) · √(N_transits · T_dur / Δt)",
      },
    ],
    frontierAndOpenProblems: [
      "Separating genuine long-period single-transit planets from grazing eclipsing binaries and background blended stars.",
      "Transferring vetting models smoothly from Kepler (4-year continuous gaze) to TESS (27-day sectors) and ESA's upcoming PLATO mission.",
    ],
    newSolutionsExplored: [
      "Self-supervised contrastive pretraining on millions of unlabeled TESS light curves followed by few-shot fine-tuning on confirmed planet catalogs.",
      "Hybrid physics + ML pipelines pairing Gaussian Process stellar-activity detrending with calibrated gradient-boosted and convolutional vetters.",
    ],
    references: [
      {
        title: "arXiv — Identifying Exoplanets with Deep Learning (Shallue & Vanderburg)",
        url: "https://arxiv.org/abs/1712.05044",
      },
      {
        title: "NASA Exoplanet Archive (Caltech / IPAC)",
        url: "https://exoplanetarchive.ipac.caltech.edu/",
      },
    ],
  },

  // ==========================================================================
  // DOMAIN 2: 2026 FRONTIER SPACE EXPLORATION & ACTIVE MISSIONS
  // ==========================================================================
  {
    id: "nancy-grace-roman",
    domain: "2026 Frontier Space Exploration & Active Missions",
    title: "Nancy Grace Roman Space Telescope",
    subtitle: "Wide-field infrared dark-energy survey & gravitational microlensing exoplanet census",
    coreIdea:
      "Equipping a 2.4-meter mirror with a 300-megapixel Wide Field Instrument (100× Hubble's field of view), Roman will map billions of galaxies via weak gravitational lensing and baryon acoustic oscillations while conducting the first complete statistical census of cold outer exoplanets and rogue free-floating worlds via Galactic Bulge microlensing.",
    equations: [
      {
        label: "MICROLENSING EINSTEIN RING ANGULAR RADIUS",
        expression:
          "θ_E = √( (4GM / c²) · (D_S - D_L) / (D_L · D_S) )",
      },
    ],
    frontierAndOpenProblems: [
      "Achieving parts-per-billion starlight suppression (~10⁻⁹ contrast) with the Roman Coronagraph Instrument technology demonstration.",
      "Controlling sub-milliarcsecond PSF systematics across massive wide-field weak-lensing shear catalogs.",
    ],
    newSolutionsExplored: [
      "Active deformable mirrors with closed-loop wavefront sensing and control to carve dark holes around bright host stars.",
      "Combined Rubin (optical) + Roman (near-IR) + Euclid joint pixel-level cosmological analyses.",
    ],
    references: [
      {
        title: "NASA — Nancy Grace Roman Space Telescope Science Overview",
        url: "https://roman.gsfc.nasa.gov/",
      },
    ],
  },
  {
    id: "nasa-imap",
    domain: "2026 Frontier Space Exploration & Active Missions",
    title: "NASA IMAP — Interstellar Mapping and Acceleration Probe",
    subtitle: "Mapping the heliosphere's turbulent boundary & local interstellar clouds from Sun–Earth L1",
    coreIdea:
      "Stationed at the Sun–Earth L1 Lagrange point (~1.5 million km sunward), IMAP carries 10 coordinated instruments imaging Energetic Neutral Atoms (ENAs) born where the supersonic solar wind collides with the local interstellar medium—revealing how our protective magnetic heliosphere forms a turbulent windsock boundary and accelerates cosmic rays.",
    equations: [
      {
        label: "SOLAR WIND / INTERSTELLAR RAM PRESSURE BALANCE",
        expression: "ρ_sw v_sw² + B_sw² / (2μ₀) ≈ P_ISM + ρ_ISM v_ISM² + B_ISM² / (2μ₀)",
      },
    ],
    frontierAndOpenProblems: [
      "Explaining the mysterious 'IBEX Ribbon'—a bright arc of ENAs draped across the outer heliosphere.",
      "Understanding how the Solar System's passage across overlapping Local Interstellar Clouds modulates galactic cosmic-ray flux reaching Earth.",
    ],
    newSolutionsExplored: [
      "Three overlapping ENA cameras (IMAP-Lo, Hi, Ultra) spanning 5 eV to 300 keV alongside real-time space-weather solar wind telemetry (I-ALiRT).",
    ],
    references: [
      {
        title: "NASA / Princeton — IMAP Mission Science",
        url: "https://imap.princeton.edu/",
      },
    ],
  },
  {
    id: "nasa-dragonfly-titan",
    domain: "2026 Frontier Space Exploration & Active Missions",
    title: "NASA Dragonfly — Autonomous Nuclear Octocopter for Titan",
    subtitle: "Atmospheric rotorcraft aerodynamics & GPS-denied autonomous navigation on Saturn's moon",
    coreIdea:
      "Dragonfly is a car-sized, MMRTG nuclear-powered dual-quad (8-rotor) rotorcraft engineered to fly tens of kilometers across Titan's organic dunes and Selk Crater. Titan's dense nitrogen atmosphere (~1.45 bar, 4× Earth's surface density) and low gravity (1.35 m/s², 1/7th Earth) make rotorcraft flight ~30× more power-efficient than on Earth—directly connecting terrestrial autonomous UAV engineering with planetary exploration.",
    equations: [
      {
        label: "ROTOR HOVER INDUCED POWER (MOMENTUM THEORY)",
        expression: "P_hover = (m g_Titan)^(3/2) / √(2 ρ_Titan A_disk)",
      },
    ],
    frontierAndOpenProblems: [
      "45–90 minute one-way light-time delay makes joystick control impossible—every takeoff, hazard detection, and landing site selection must be 100% autonomous in GPS-denied terrain.",
      "Operating avionics, actuators, and drills reliably at cryogenic 94 K (-179 °C) surface temperatures.",
    ],
    newSolutionsExplored: [
      "Flash LiDAR terrain-relative navigation (TRN), autonomous safe-zone hazard assessment, and 'leapfrog' reconnaissance scouting flights.",
      "Directly echoes the GPS-denied SLAM, obstacle avoidance, and failsafe state-machine architectures explored in NIDAR AirMouse.",
    ],
    references: [
      {
        title: "NASA / Johns Hopkins APL — Dragonfly Mission to Titan",
        url: "https://dragonfly.jhuapl.edu/",
      },
    ],
  },
  {
    id: "europa-clipper-bennu",
    domain: "2026 Frontier Space Exploration & Active Missions",
    title: "Europa Clipper & Asteroid Bennu Sample Science",
    subtitle: "Ocean-world habitability & prebiotic ATP/phosphorus building blocks from OSIRIS-REx",
    coreIdea:
      "Europa Clipper is cruising to Jupiter to execute ~49 close flybys of Europa's fractured ice shell, probing its global subsurface saltwater ocean via ice-penetrating radar and magnetometry. Meanwhile, laboratory analyses of NASA's OSIRIS-REx samples from carbonaceous asteroid Bennu uncovered soluble magnesium-sodium phosphates, ammonia, and key prebiotic precursors of RNA and ATP—evidence of ancient brine chemistry in early Solar System planetesimals.",
    equations: [
      {
        label: "INDUCED MAGNETIC FIELD DIAGNOSTIC OF SUBSURFACE OCEAN",
        expression: "B_induced(ω) ∝ - (R_ocean / r)³ · A(σ, h) · B_Jovian(ω)",
      },
    ],
    frontierAndOpenProblems: [
      "Surviving Jupiter's ferocious trapped radiation belts while conducting delicate optical, thermal, and mass-spectrometry measurements.",
      "Determining whether hydrothermal vents on Europa's rocky seafloor supply sufficient chemical disequilibrium for life.",
    ],
    newSolutionsExplored: [
      "Vaulted radiation-hardened avionics + elliptical Jovian orbits that dip rapidly past Europa and retreat outside peak radiation zones.",
      "Contamination-free cryogenic sample curation on Earth revealing intact evaporite salts never preserved in weathered meteorites.",
    ],
    references: [
      {
        title: "NASA JPL — Europa Clipper Mission",
        url: "https://europa.nasa.gov/",
      },
      {
        title: "NASA — OSIRIS-REx Asteroid Bennu Sample Findings",
        url: "https://science.nasa.gov/mission/osiris-rex/",
      },
    ],
  },
  {
    id: "artemis-gaganyaan",
    domain: "2026 Frontier Space Exploration & Active Missions",
    title: "Artemis II & ISRO Gaganyaan Human Spaceflight Architectures",
    subtitle: "Cislunar free-return trajectories & indigenous human-rated LEO orbital vehicles",
    coreIdea:
      "Artemis II marks humanity's first crewed lunar flyby in over 50 years via a high-eccentricity Earth checkout orbit into a lunar free-return trajectory aboard Orion/SLS. In parallel, ISRO's Gaganyaan program advances India's human-rated LVM3 (HLVM3), Crew Escape System, and environmental control & life support (ECLSS) toward indigenous 400 km LEO human spaceflight and Bharatiya Antariksh Station milestones.",
    equations: [
      {
        label: "RE-ENTRY CONVECTIVE STAGNATION HEAT FLUX (SUTTON–GRAVES)",
        expression: "q_dot = k · √(ρ_∞ / R_nose) · v³",
      },
    ],
    frontierAndOpenProblems: [
      "Managing lunar return re-entry velocities (~11 km/s, 2× higher kinetic energy than LEO return) and char-ablation behavior of thermal protection heatshields.",
      "High-reliability abort envelope coverage across pad, transonic max-Q, and high-altitude ascent phases.",
    ],
    newSolutionsExplored: [
      "Skip-entry guidance algorithms modulating capsule lift-to-drag bank angle to cut peak g-loads and extend landing footprint range.",
      "Uncrewed integrated flight tests (Gaganyaan G1–G3 with humanoid Vyommitra) validating full telemetry, avionics redundancy, and splashdown recovery.",
    ],
    references: [
      {
        title: "NASA — Artemis II Cislunar Mission Profile",
        url: "https://www.nasa.gov/mission/artemis-ii/",
      },
      {
        title: "ISRO — Gaganyaan Human Spaceflight Programme",
        url: "https://www.isro.gov.in/Gaganyaan.html",
      },
    ],
  },

  // ==========================================================================
  // DOMAIN 3: RELATIVITY, BLACK HOLES & SPACETIME GEOMETRY
  // ==========================================================================
  {
    id: "information-paradox-page-curve",
    domain: "Relativity, Black Holes & Spacetime Geometry",
    title: "Black Hole Information Paradox & The Page Curve",
    subtitle: "Reconciling thermal Hawking evaporation with quantum unitarity via Quantum Extremal Surfaces",
    coreIdea:
      "Stephen Hawking showed black holes evaporate via purely thermal radiation, seemingly destroying quantum information about everything that fell in—violating quantum unitarity. Don Page proved that if evaporation is unitary, the entanglement entropy of Hawking radiation must rise until the 'Page time' and then fall back to zero along the Page Curve.",
    equations: [
      {
        label: "HAWKING TEMPERATURE & QUANTUM EXTREMAL ISLAND FORMULA",
        expression:
          "T_H = ħc³ / (8π G M k_B)   ·   S_rad = min_I ext [ Area(∂I) / (4Għ) + S_bulk(R ∪ I) ]",
      },
    ],
    frontierAndOpenProblems: [
      "While the Island Formula reproduces the Page Curve semiclassically, how information is microscopically encoded in individual outgoing quanta remains an active frontier.",
      "Extending holographic AdS/CFT derivations rigorously to asymptotically flat and de Sitter spacetimes like our universe.",
    ],
    newSolutionsExplored: [
      "Replica wormholes in the gravitational path integral showing that late-time radiation subtly includes an 'island' region inside the black hole interior.",
      "Quantum error-correcting code interpretations of holographic spacetime geometry.",
    ],
    references: [
      {
        title: "arXiv — The Entropy of Hawking Radiation (Almheiri, Hartman, Maldacena et al.)",
        url: "https://arxiv.org/abs/2006.06872",
      },
    ],
  },
  {
    id: "kerr-penrose-jets",
    domain: "Relativity, Black Holes & Spacetime Geometry",
    title: "Kerr Metric, Frame-Dragging & Penrose / Blandford–Znajek Jets",
    subtitle: "Extracting rotational energy from spinning black hole ergospheres",
    coreIdea:
      "Astrophysical black holes spin rapidly, dragging surrounding spacetime with them inside an oblate 'ergosphere' where nothing can remain stationary relative to distant stars. Roger Penrose proved that up to 29% of a spinning black hole's mass-energy is extractable; in nature, magnetic field lines threaded through the ergosphere twist and launch relativistic plasma jets across entire galaxy clusters (Blandford–Znajek mechanism).",
    equations: [
      {
        label: "KERR EVENT HORIZON & BLANDFORD–ZNAJEK JET POWER",
        expression:
          "r_+ = (GM/c²)(1 + √(1 - a*²))   ·   P_BZ ∝ Φ_BH² Ω_H² / c",
      },
    ],
    frontierAndOpenProblems: [
      "Measuring spin parameter a* directly from sub-ring photon structure in next-generation EHT / ngEHT observations.",
      "Understanding particle acceleration and pair-plasma loading right at the jet base of M87*.",
    ],
    newSolutionsExplored: [
      "Polarized VLBI mapping of helical magnetic fields spiraling around the M87* and Sgr A* event horizons.",
      "Full 3D radiative GRMHD simulations coupling magnetic reconnection with general relativistic ray tracing.",
    ],
    references: [
      {
        title: "EHT Collaboration — Polarized Magnetic Fields Around M87* (ApJL)",
        url: "https://iopscience.iop.org/article/10.3847/2041-8213/abe71d",
      },
    ],
  },
  {
    id: "wormholes-warp-metrics",
    domain: "Relativity, Black Holes & Spacetime Geometry",
    title: "Traversable Wormholes & Warp Drive Metrics",
    subtitle: "Morris–Thorne throats, Averaged Null Energy Condition & Alcubierre vs. Lentz solitons",
    coreIdea:
      "Einstein's field equations mathematically admit non-trivial spacetime topologies—including Morris–Thorne traversable wormholes and Alcubierre spacetime warp bubbles. Classically, holding a wormhole throat open against collapse or contracting space ahead of a craft requires violating the Averaged Null Energy Condition (ANEC) via negative energy density ('exotic matter').",
    equations: [
      {
        label: "MORRIS–THORNE WORMHOLE LINE ELEMENT",
        expression:
          "ds² = -e^(2Φ(r)) c² dt² + dr² / (1 - b(r)/r) + r²(dθ² + sin²θ dφ²)",
      },
    ],
    frontierAndOpenProblems: [
      "Quantum Casimir energy provides tiny negative energy densities, yet quantum inequalities severely restrict macroscopic throat radii.",
      "Horizon formation and catastrophic Hawking-like blueshift pileup on the leading wall of superluminal warp bubbles.",
    ],
    newSolutionsExplored: [
      "Maldacena–Milekhin–Popov traversable wormholes stabilized by entangled quantum fermion Casimir energy (though still slower than ambient light travel).",
      "Subluminal positive-energy warp shells (Bobrick & Martire) and Erik Lentz's hyperbolic soliton proposals attempting to avoid negative energy density.",
    ],
    references: [
      {
        title: "arXiv — Breaking the Warp Barrier: Hyper-Fast Solitons in Einstein–Maxwell-Plasma (Lentz)",
        url: "https://arxiv.org/abs/2006.07125",
      },
      {
        title: "arXiv — Humanly Traversable Wormholes (Maldacena, Milekhin & Popov)",
        url: "https://arxiv.org/abs/2008.06618",
      },
    ],
  },

  // ==========================================================================
  // DOMAIN 4: COSMOLOGY & OPEN MYSTERIES
  // ==========================================================================
  {
    id: "hubble-tension",
    domain: "Cosmology & Open Mysteries",
    title: "The Hubble Tension (H₀ Crisis)",
    subtitle: "A >5σ clash between early-universe CMB (~67.4) and late-universe local expansion (~73.0)",
    coreIdea:
      "Inferring today's cosmic expansion rate H₀ from Planck Cosmic Microwave Background acoustic oscillations under ΛCDM yields 67.4 ± 0.5 km/s/Mpc. Yet direct distance-ladder measurements via Cepheid variables and Type Ia supernovae (SH0ES, now cross-checked by JWST) consistently find ~73.0 ± 1.0 km/s/Mpc—one of the sharpest anomalies in modern physics.",
    equations: [
      {
        label: "HUBBLE–LEMAÎTRE EXPANSION & SOUND HORIZON",
        expression: "v = H₀ d   ·   θ_* = r_s(z_*) / D_A(z_*)",
      },
    ],
    frontierAndOpenProblems: [
      "JWST photometry largely ruled out Hubble-telescope Cepheid crowding systematics, intensifying pressure on standard ΛCDM.",
      "New physics that lowers the early-universe sound horizon r_s often worsens agreement with large-scale structure clustering (S₈ tension).",
    ],
    newSolutionsExplored: [
      "Early Dark Energy (EDE) models briefly injecting ~10% energy density right before recombination to shrink the sound horizon.",
      "Independent H₀ probes: gravitational-wave 'standard sirens' (neutron star mergers) and strong-lensing time-delay cosmography (TDCOSMO).",
    ],
    references: [
      {
        title: "arXiv — JWST Observations Reject Unrecognized Crowding of Cepheid Photometry (Riess et al.)",
        url: "https://arxiv.org/abs/2401.04773",
      },
    ],
  },
  {
    id: "evolving-dark-energy",
    domain: "Cosmology & Open Mysteries",
    title: "Evolving Dark Energy (w₀wₐCDM) — DESI & Roman Hints",
    subtitle: "Testing whether cosmic acceleration is a rigid constant Λ or a dynamical field weakening over time",
    coreIdea:
      "Recent Baryon Acoustic Oscillation (BAO) 3D galaxy maps from the Dark Energy Spectroscopic Instrument (DESI), combined with CMB and supernova catalogs, revealed intriguing >2.5–3.9σ preference for dynamical dark energy whose equation-of-state w(a) evolves with cosmic scale factor rather than staying fixed at Einstein's cosmological constant w = -1.",
    equations: [
      {
        label: "CPL EQUATION OF STATE & FRIEDMANN EXPANSION",
        expression:
          "w(a) = w₀ + wₐ(1 - a)   ·   H²(a) = H₀²[ Ω_m a⁻³ + Ω_DE exp(3∫(1+w)da/a) ]",
      },
    ],
    frontierAndOpenProblems: [
      "Distinguishing genuine phantom-crossing quintessence dynamics from subtle supernova calibration offsets.",
      "Explaining the 120-order-of-magnitude vacuum energy discrepancy between QFT zero-point predictions and observed Λ.",
    ],
    newSolutionsExplored: [
      "Full 5-year DESI spectroscopic releases combined with ESA Euclid and NASA Roman high-redshift weak lensing and supernova surveys.",
    ],
    references: [
      {
        title: "arXiv — DESI BAO Cosmological Results & Dynamical Dark Energy Constraints",
        url: "https://arxiv.org/abs/2404.03002",
      },
    ],
  },
  {
    id: "dark-matter-vs-mond",
    domain: "Cosmology & Open Mysteries",
    title: "Dark Matter Candidates vs. Modified Gravity",
    subtitle: "Axions, WIMPs & Primordial Black Holes versus MOND / Relativistic TeVeS",
    coreIdea:
      "Over 84% of cosmic matter does not emit or absorb light, evidenced by flat galaxy rotation curves, Bullet Cluster lensing offsets, and CMB acoustic peaks. While Cold Dark Matter (CDM) succeeds brilliantly on cosmological scales, null results at WIMP colliders/detectors have broadened searches toward ultralight wave-like Axions, Primordial Black Holes, and relativistic modified-gravity frameworks.",
    equations: [
      {
        label: "GALACTIC ROTATION VELOCITY & MOND ACCELERATION SCALE",
        expression:
          "v²(r) = G M(<r) / r   ·   a_eff = √(a_N · a₀),  a₀ ≈ 1.2 × 10⁻¹⁰ m/s²",
      },
    ],
    frontierAndOpenProblems: [
      "Small-scale CDM puzzles (core-cusp profiles in dwarf galaxies, tight Radial Acceleration Relation across diverse spirals).",
      "Modified gravity struggles to fit the third CMB acoustic peak and colliding cluster lensing separation without adding unseen mass.",
    ],
    newSolutionsExplored: [
      "Resonant microwave cavity haloscopes (ADMX) hunting micro-eV QCD axions, plus Self-Interacting Dark Matter (SIDM) and Fuzzy Dark Matter wave simulations.",
      "Sub-halo gravitational lensing anomalies in JWST & Euclid strong lenses testing dark matter clustering down to 10⁶ M☉.",
    ],
    references: [
      {
        title: "ESA Euclid — Mapping the Dark Matter Web",
        url: "https://www.esa.int/Science_Exploration/Space_Science/Euclid",
      },
    ],
  },

  // ==========================================================================
  // DOMAIN 5: ASTRODYNAMICS & PROPULSION FRONTIERS
  // ==========================================================================
  {
    id: "interplanetary-trajectories",
    domain: "Astrodynamics & Propulsion Frontiers",
    title: "Interplanetary Trajectory Optimization & Lagrange Manifolds",
    subtitle: "Low-energy Ballistic Capture, Interplanetary Transport Network & Gravity Assists",
    coreIdea:
      "Beyond classical two-body Hohmann ellipses, modern astrodynamics exploits the Circular Restricted Three-Body Problem (CR3BP) to surf invariant stable/unstable manifolds threading Lagrange points (L1/L2)—known as the Interplanetary Transport Network (ITN). Combined with multi-body gravity assists and weak-stability-boundary Ballistic Capture, spacecraft slash propellant mass at the cost of longer transfer times.",
    equations: [
      {
        label: "VIS-VIVA LAW & CR3BP JACOBI CONSTANT",
        expression:
          "v² = μ(2/r - 1/a)   ·   C_J = 2U*(x, y, z) - (ẋ² + ẏ² + ż²)",
      },
    ],
    frontierAndOpenProblems: [
      "High-dimensional trajectory optimization across hundreds of planetary flyby sequences and continuous low-thrust electric arcs.",
      "Autonomous onboard optical navigation (AutoNav) for deep-space cubesats without constant DSN tracking.",
    ],
    newSolutionsExplored: [
      "Differential-algebraic homotopy solvers, reinforcement learning guidance policies, and ballistic lunar capture transfers (demonstrated by CAPSTONE & Danuri).",
    ],
    references: [
      {
        title: "arXiv — Dynamical Systems, the Three-Body Problem & Space Mission Design (Koon et al.)",
        url: "https://arxiv.org/abs/math/0503219",
      },
      {
        title: "NASA JPL — Basics of Space Flight & Orbital Mechanics",
        url: "https://science.nasa.gov/learn/basics-of-space-flight/",
      },
    ],
  },
  {
    id: "next-gen-propulsion",
    domain: "Astrodynamics & Propulsion Frontiers",
    title: "Next-Gen Propulsion: Hall-Effect, VASIMR, NTP & Lightsails",
    subtitle: "Breaking the chemical rocket equation bottleneck for deep-space & interstellar flight",
    coreIdea:
      "Chemical rockets max out near Isp ~ 450 s, forcing exponential propellant mass fractions for high-Δv missions. Advanced electric thrusters (Hall-effect xenon/krypton & magnetoplasma VASIMR) achieve Isp = 1,500–5,000 s; Nuclear Thermal Propulsion (NTP) doubles chemical efficiency at high thrust (Isp ~ 900 s); and propellantless laser-driven lightsails decouple the energy source from the spacecraft altogether.",
    equations: [
      {
        label: "TSIOLKOVSKY ROCKET EQUATION & RADIATION PRESSURE",
        expression:
          "Δv = I_sp · g₀ · ln(m₀ / m_f)   ·   F_sail = (2 P_laser / c) · R_reflect",
      },
    ],
    frontierAndOpenProblems: [
      "Electric propulsion delivers high Isp but millinewton-to-newton thrust, requiring months-long spiraling transfers through radiation belts.",
      "Nuclear Thermal fuel-element thermal shock resilience at >2,700 K hydrogen exhaust temperatures and gigawatt phased-array laser beaming stability for sails.",
    ],
    newSolutionsExplored: [
      "Magnetically shielded Hall thrusters (used on NASA Psyche & Lunar Gateway PPE) extending thruster life past 50,000 hours.",
      "DARPA/NASA DRACO nuclear thermal demonstration and ultra-thin metamaterial photonic sails designed for relativistic gram-scale flybys.",
    ],
    references: [
      {
        title: "NASA Glenn — Hall-Effect & Advanced Electric Propulsion",
        url: "https://www1.grc.nasa.gov/space/sep/",
      },
      {
        title: "arXiv — Breakthrough Starshot Laser-Driven Lightsail Physics",
        url: "https://arxiv.org/abs/1604.01356",
      },
    ],
  },
];
