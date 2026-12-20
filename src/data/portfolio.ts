// ============================================================================
// SINGLE-SOURCE PORTFOLIO CONFIGURATION
// Edit this file to update all personal info, links, projects, technical
// briefs, stats, and experience cards across the entire website.
// ============================================================================

export type ProjectCategory =
  | "Aerospace & Drones"
  | "Fluid Mechanics"
  | "ML & Astronomy";

export type ProjectPlaceholderType =
  | "nidar-dual"
  | "cosmos"
  | "uav"
  | "indoor-slam"
  | "fluid"
  | "astronomy"
  | "glider";

export type ProjectStatus =
  | "Active"
  | "Completed"
  | "In Progress"
  | "Simulation Complete"
  | "Dual-Track · Active";

export interface PipelineStage {
  stage: string;
  summary: string;
  decision: string;
}

export interface BriefCallout {
  value: string;
  label: string;
}

export interface BriefSpec {
  label: string;
  value: string;
  note?: string;
}

export interface BriefSectionContent {
  hardProblem: string;
  callouts: BriefCallout[];
  pipeline: PipelineStage[];
  specs: BriefSpec[];
  outcomes: string[];
}

export interface BriefTrack extends BriefSectionContent {
  id: string;
  label: string;
  shortLabel: string;
  statusBadge?: string;
  subtitle: string;
}

export interface TechnicalBrief extends BriefSectionContent {
  /** Optional multi-track segmented dossier switcher (e.g. NIDAR RescueSwarm / AirMouse / Shared) */
  tracks?: BriefTrack[];
  /** Optional future photo gallery paths dropped into public/images/ */
  gallery?: { src: string; caption: string }[];
}

export interface ProjectTrackPreview {
  id: string;
  tag: string;
  title: string;
  statusBadge?: string;
}

export interface Project {
  id: string;
  title: string;
  affiliation: string;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  techStack: string[];
  metrics: { label: string; value: string }[];
  /** Leave empty ("") to render the category-matched blueprint SVG placeholder.
   *  Drop a photo into public/images/ and set e.g. "/images/uav-project.jpg". */
  image?: string;
  placeholderType: ProjectPlaceholderType;
  /** Optional: Omit or leave undefined for hardware/lab projects with no public repo.
   *  When omitted, the GitHub button is completely hidden and Technical Brief is shown. */
  githubUrl?: string;
  /** Mark true for private competition/research repos (displays lock badge + tooltip) */
  githubPrivate?: boolean;
  githubLabel?: string;
  githubTooltip?: string;
  liveUrl?: string;
  liveLabel?: string;
  /** Optional dual-track preview rows rendered inside the card */
  tracksPreview?: ProjectTrackPreview[];
  /** When true, embeds the live PROGRESS_LOG.md feed from ParitoshJ1/ml-astro-workspace */
  liveProgressFeed?: boolean;
  technicalBrief?: TechnicalBrief;
}

export interface GitHubRepoSummary {
  name: string;
  htmlUrl: string;
  description: string;
  language: string;
  stars: number;
  updatedAt: string;
  isFork?: boolean;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  bullets: string[];
  tags: string[];
}

export const portfolioData = {
  personal: {
    brandMark: "PJ.",
    name: "Paritosh Jain",
    institution: "IIT (BHU) Varanasi",
    degree: "B.Tech · Mechanical Engineering",
    coordinates: "25.2677° N, 82.9913° E",
    headline:
      "Engineering physical systems, autonomous drones, and machine learning models.",
    bio: "Mechanical Engineering undergrad at IIT (BHU) working at the intersection of Aerospace & Autonomous UAVs, Fluid Mechanics, and Machine Learning for Astronomy.",
    // TODO: replace with your real email address if different
    email: "paritosh.j.benaras@gmail.com",
    // Drop your resume PDF at public/ and update the path + download filename here
    resumeUrl: "/Paritosh%20Jain%20-%20Resume.pdf",
    resumeDownloadName: "Paritosh_Jain_Resume.pdf",
    /** Leave empty ("") for the editorial monogram frame.
     *  When ready, drop your photo at public/images/profile.jpg and set "/images/profile.jpg". */
    profileImage: "",
    availability: "Open to Summer 2026 Internships & Research",
  },

  socials: {
    github: "https://github.com/ParitoshJ1",
    leetcode: "https://leetcode.com/u/PowerHouse_pj/",
    // TODO: replace with your link
    linkedin: "https://linkedin.com/in/paritosh-jain",
    // TODO: replace with your link
    instagram: "https://instagram.com/paritosh.jain",
  },

  projectCategories: [
    "All",
    "Aerospace & Drones",
    "Fluid Mechanics",
    "ML & Astronomy",
  ] as const,

  projects: [
    {
      id: "nidar-team-netra",
      title: "NIDAR 25–26 Autonomous Drone Systems — Team Netra",
      affiliation:
        "Team Netra · Aero Modelling Club, IIT (BHU) · MeitY & DFI SwaYaan",
      category: "Aerospace & Drones",
      status: "Dual-Track · Active",
      summary:
        "Dual-track autonomous UAV engineering for MeitY & Drone Federation India's National Innovation Challenge—covering both multi-drone outdoor disaster swarms and GPS-denied indoor rescue.",
      techStack: [
        "ROS 2",
        "Gazebo",
        "Indoor SLAM",
        "YOLOv8 / OpenCV",
        "Pixhawk v2.4.8",
        "ArduPilot",
      ],
      metrics: [
        { label: "TRACKS", value: "RescueSwarm + AirMouse" },
        { label: "AIRMOUSE", value: "Simulation Complete" },
      ],
      image: "",
      placeholderType: "nidar-dual",
      githubUrl: "https://github.com/ParitoshJ1/Team-Netra",
      githubPrivate: true,
      githubLabel: "Private Repo · Team Netra",
      githubTooltip:
        "Private NIDAR competition repository (Team Netra). Open the Engineering Brief below to inspect both RescueSwarm and AirMouse architectures.",
      tracksPreview: [
        {
          id: "rescueswarm",
          tag: "Track 01 · RescueSwarm",
          title: "Outdoor Multi-UAV Search & Supply Drop",
          statusBadge: "Active",
        },
        {
          id: "airmouse",
          tag: "Track 02 · AirMouse",
          title: "GPS-Denied Indoor Maze SLAM & Survivor Localization",
          statusBadge: "Simulation Complete",
        },
      ],
      technicalBrief: {
        hardProblem:
          "Disaster robotics breaks into two opposite autonomy regimes: wide-area outdoor swarms that must coordinate scout-to-delivery handoffs under wind and altitude scale variance, and collapsed indoor structures where GPS disappears completely and a single drift error means crashing into a 1m corridor wall.",
        callouts: [
          { value: "2 Tracks", label: "Outdoor Swarm + Indoor GPS-Denied" },
          { value: "15m × 15m", label: "AirMouse Indoor Maze Verified" },
          { value: "0 Manual", label: "Autonomous Waypoint Overrides" },
        ],
        pipeline: [
          {
            stage: "Perception",
            summary: "Aerial YOLOv8/OpenCV & indoor depth/LiDAR",
            decision:
              "Decoupled perception nodes so outdoor nadir human detection and indoor 2D/3D obstacle sensing publish standardized target frames over ROS 2 topics.",
          },
          {
            stage: "State & SLAM",
            summary: "GPS/EKF outdoors · SLAM indoors",
            decision:
              "Used Pixhawk/ArduPilot EKF2 for outdoor swarm geodesy and switched to GPS-denied SLAM + occupancy grid mapping for AirMouse's enclosed maze.",
          },
          {
            stage: "Planning",
            summary: "Task allocation & frontier exploration",
            decision:
              "Separated mission-level task handoffs (scout → delivery) from reactive local obstacle avoidance and deterministic return-to-entry egress.",
          },
          {
            stage: "Failsafe",
            summary: "Deterministic abort & recovery",
            decision:
              "Built watchdog health checks on odometry, battery, and comms so either vehicle degrades safely without corrupting the live survivor map.",
          },
        ],
        specs: [
          {
            label: "Competition",
            value: "NIDAR 25–26 (MeitY & Drone Federation India · SwaYaan)",
          },
          {
            label: "Team",
            value: "Team Netra · Aero Modelling Club (AMC), IIT (BHU)",
          },
          {
            label: "Track 01 Status",
            value: "RescueSwarm — Active Hardware & SITL Integration",
          },
          {
            label: "Track 02 Status",
            value: "AirMouse — Full Autonomous Simulation Complete",
          },
        ],
        outcomes: [
          "Unified ROS 2 / Gazebo simulation toolchain shared across both outdoor multi-UAV and indoor GPS-denied autonomy tracks.",
          "Completed full end-to-end AirMouse indoor rescue simulation with zero manual waypoint overrides.",
        ],
        tracks: [
          {
            id: "rescueswarm",
            label: "Track 01: RescueSwarm",
            shortLabel: "RescueSwarm",
            statusBadge: "Active",
            subtitle:
              "Outdoor multi-UAV disaster response—autonomous aerial human detection, scout-to-delivery mission handoff, and S500 / Pixhawk integration.",
            hardProblem:
              "In post-disaster search zones, a single heavy payload drone wastes battery scanning empty terrain, while a lightweight scout cannot drop supplies. Coordinating both autonomously requires reliable nadir human detection at varying altitudes and rock-solid coordinate handoff from scout to delivery UAV.",
            callouts: [
              { value: "S500 · PX4", label: "Pixhawk v2.4.8 Airframe" },
              { value: "YOLOv8 + CV", label: "Nadir Human Detection" },
              { value: "Multi-UAV", label: "Scout → Delivery Handoff" },
            ],
            pipeline: [
              {
                stage: "Search Grid",
                summary: "Autonomous lawnmower coverage",
                decision:
                  "Generated overlap-calibrated waypoint grids in QGroundControl / ROS 2 so the scout camera maintains constant ground-sampling distance across the disaster zone.",
              },
              {
                stage: "Aerial Vision",
                summary: "YOLOv8 & OpenCV detection",
                decision:
                  "Tuned top-down human detection thresholds and frame-to-frame confirmation filters to reject debris false positives before triggering a rescue alert.",
              },
              {
                stage: "Geo-Tagging",
                summary: "Pixel → GPS target projection",
                decision:
                  "Projected bounding-box centroids through vehicle attitude and altitude telemetry to publish locked GPS survivor coordinates for the delivery drone.",
              },
              {
                stage: "Delivery Handoff",
                summary: "Autonomous supply dispatch",
                decision:
                  "Dispatched the payload UAV directly to confirmed survivor coordinates via MAVLink/ArduPilot while the scout continues sweeping unsearched sectors.",
              },
            ],
            specs: [
              {
                label: "Airframe & Avionics",
                value: "S500 Quadcopter · Pixhawk v2.4.8 (ArduPilot / MAVLink)",
                note: "Calibrated ESCs, GPS/compass mast, and QGroundControl telemetry",
              },
              {
                label: "Vision Stack",
                value: "YOLOv8 + OpenCV Top-Down Human Detection",
                note: "Filtered for altitude scale variance and real-time bounding-box lock",
              },
              {
                label: "Simulation Pipeline",
                value: "ROS 2 + Gazebo Software-in-the-Loop (SITL)",
                note: "Validates search-grid coverage and multi-drone handoff before field flights",
              },
              {
                label: "Mission Objective",
                value: "Cooperative Scout-to-Delivery Disaster Response",
                note: "Automated target confirmation and supply-drop dispatch",
              },
            ],
            outcomes: [
              "Built a repeatable simulation-to-hardware workflow aligning QGroundControl waypoint execution with onboard vision detection.",
              "Validated modular ROS 2 scout-and-delivery coordination nodes under NIDAR RescueSwarm mission rules.",
            ],
          },
          {
            id: "airmouse",
            label: "Track 02: AirMouse",
            shortLabel: "AirMouse",
            statusBadge: "Simulation Complete",
            subtitle:
              "GPS-denied autonomous indoor search, 2D occupancy mapping, and survivor localization inside a 15m × 15m earthquake-damaged maze.",
            hardProblem:
              "Inside a collapsed building, GPS vanishes, compasses warp near rebar, and corridors narrow to 1 meter under an 8-foot ceiling. Standard waypoint flight is impossible—the drone must build its own map in real time, explore unknown rooms, tag up to 6 survivors, and find its own way back out through the entry portal in under 30 minutes with zero human intervention.",
            callouts: [
              { value: "15m × 15m", label: "GPS-Denied Earthquake Maze" },
              { value: "≤ 30 min", label: "Search, Tag 6 & Return-to-Entry" },
              { value: "0 Overrides", label: "Full Simulation Complete" },
            ],
            pipeline: [
              {
                stage: "Sensors",
                summary: "GPS-denied LiDAR & odometry",
                decision:
                  "Relied purely on onboard laser/depth sensing and visual-inertial odometry—zero GPS or external motion capture assumptions.",
              },
              {
                stage: "Indoor SLAM",
                summary: "Real-time pose & 2D occupancy grid",
                decision:
                  "Continuously fused scan matching into a 2D occupancy map to keep drift bounded through tight ≥1m corridors and enclosed 2m × 2m rooms.",
              },
              {
                stage: "Exploration",
                summary: "Frontier planning & avoidance",
                decision:
                  "Paired frontier-based goal selection with reactive local obstacle avoidance so the drone clears collapsed debris without stalling or oscillating.",
              },
              {
                stage: "Survivor Tag",
                summary: "Detect & localize up to 6 targets",
                decision:
                  "Logged confirmed survivor detections directly into map coordinates with spatial deduplication so revisited rooms never double-count.",
              },
              {
                stage: "Safe Exit",
                summary: "Autonomous egress & failsafe",
                decision:
                  "Triggered shortest-path return-to-entry routing once coverage completes or the 30-minute / battery failsafe threshold is approached.",
              },
            ],
            specs: [
              {
                label: "Mission Arena",
                value: "15m × 15m Earthquake-Damaged Indoor Maze",
                note: "≥1m corridors, 8 ft vertical ceiling clearance, 2m × 2m enclosed rooms",
              },
              {
                label: "Autonomy Mandate",
                value: "Zero Manual Waypoint Overrides (≤30 min Window)",
                note: "Autonomous entry, exploration, mapping, and return through entry portal",
              },
              {
                label: "Deliverables",
                value: "Live 2D Occupancy Map + Up to 6 Localized Survivors",
                note: "Deduplicated spatial coordinates tied to the generated map frame",
              },
              {
                label: "Verification",
                value: "Full Autonomous Simulation Complete (ROS 2 / Gazebo)",
                note: "End-to-end entry → exploration → tagging → egress verified with failsafes",
              },
            ],
            outcomes: [
              "Full autonomous mission simulation completed end-to-end inside a realistic ROS 2 / Gazebo 15m × 15m disaster maze.",
              "Verified autonomous entry, full corridor/room occupancy mapping, multi-survivor tagging, and clean return-to-entry egress under deterministic failsafe/abort logic.",
            ],
          },
          {
            id: "shared",
            label: "Shared Stack & Architecture",
            shortLabel: "Shared Stack",
            subtitle:
              "Common ROS 2 middleware, Gazebo SITL harness, perception interfaces, and failsafe state-machine architecture shared across Team Netra.",
            hardProblem:
              "Running two distinct NIDAR competition tracks on a student timeline fails fast if every teammate writes one-off scripts. We needed a clean ROS 2 node boundary where simulation worlds, perception detectors, and flight-controller bridges stay interchangeable.",
            callouts: [
              { value: "ROS 2", label: "Modular Node Architecture" },
              { value: "Gazebo SITL", label: "Repeatable Mission Harness" },
              { value: "MAVLink", label: "Flight Controller Bridge" },
            ],
            pipeline: [
              {
                stage: "SITL Worlds",
                summary: "Outdoor & indoor Gazebo arenas",
                decision:
                  "Parameterized Gazebo launch files so identical autonomy nodes can be regression-tested against both open-field disaster zones and indoor mazes.",
              },
              {
                stage: "ROS 2 Bus",
                summary: "Typed perception & nav topics",
                decision:
                  "Standardized odometry, occupancy, and survivor-detection message contracts so vision and planning teammates iterate independently.",
              },
              {
                stage: "PX4 / ArduPilot",
                summary: "Offboard control & telemetry",
                decision:
                  "Bridged high-level velocity/setpoint commands to Pixhawk v2.4.8 / ArduPilot via MAVROS & QGroundControl monitoring.",
              },
              {
                stage: "Safety Layer",
                summary: "Abort & battery watchdogs",
                decision:
                  "Enforced hardware-independent failsafe transitions (hover, return-to-launch, controlled land) on sensor timeout or geofence violation.",
              },
            ],
            specs: [
              {
                label: "Middleware",
                value: "ROS 2 (Modular Perception, SLAM, Planning & Safety Nodes)",
              },
              {
                label: "Simulation",
                value: "Gazebo SITL with Custom Disaster Environments",
              },
              {
                label: "Flight Control",
                value: "Pixhawk v2.4.8 · ArduPilot · QGroundControl",
              },
              {
                label: "Repository",
                value: "ParitoshJ1/Team-Netra (Private Competition Repo)",
              },
            ],
            outcomes: [
              "Clean separation between perception, SLAM/localization, path planning, and flight-controller actuation accelerates hardware transfer.",
              "Shared Gazebo validation suite reduced integration regressions across both RescueSwarm and AirMouse.",
            ],
          },
        ],
      },
    },
    {
      id: "paritoshj-cosmos-observatory",
      title: "paritoshj.in & /cosmos — Interactive Observatory & Portfolio",
      affiliation: "Personal Engineering Project · Next.js 15 & WebGL",
      category: "ML & Astronomy",
      status: "Active",
      summary:
        "A photorealistic deep-field engineering portfolio paired with /cosmos—an interactive WebGL astrophysics observatory featuring a GLSL raymarched Black Hole, live SGP4 Earth satellites, WASD galaxy flight, and cached NASA/GitHub/LeetCode telemetry.",
      techStack: [
        "Next.js 15",
        "GLSL Shaders",
        "Three.js / R3F",
        "satellite.js (SGP4)",
        "Web Audio API",
        "TypeScript",
      ],
      metrics: [
        { label: "OPTICS", value: "GLSL Raymarching" },
        { label: "ORBITS", value: "Live SGP4 · 60 FPS" },
      ],
      image: "",
      placeholderType: "cosmos",
      githubUrl: "https://github.com/ParitoshJ1/portfolio",
      githubLabel: "GitHub",
      liveUrl: "/cosmos",
      liveLabel: "Enter /cosmos",
      technicalBrief: {
        hardProblem:
          "Most 3D web experiences either look like flat arcade demos or crush laptop GPUs with multi-megabyte bundles. The challenge was building a physically grounded observatory—bending light around a Schwarzschild Black Hole, propagating live satellites via SGP4, and flying between galaxies—while keeping the main portfolio route under 21 kB.",
        callouts: [
          { value: "60 FPS · SGP4", label: "Browser-Side Orbital Propagation" },
          { value: "20.7 kB", label: "Main Route Bundle (Lazy 3D)" },
          { value: "5 Live APIs", label: "NASA, CelesTrak, GitHub, LeetCode" },
        ],
        pipeline: [
          {
            stage: "Lazy Isolation",
            summary: "Route-split 3D & shaders",
            decision:
              "Kept all Three.js scenes, GLSL shaders, satellite.js math, and Web Audio synthesis strictly inside next/dynamic (ssr: false) chunks under /cosmos so / stays ultra-fast.",
          },
          {
            stage: "GLSL Raymarch",
            summary: "Black Hole & time dilation",
            decision:
              "Wrote a custom fragment shader marching photon geodesics around a Schwarzschild horizon with Doppler beaming, paired with live dτ/dt = √(1 - Rs/r) ship vs. Earth clocks.",
          },
          {
            stage: "SGP4 & Scales",
            summary: "Earth → Solar → Milky Way → M31",
            decision:
              "Propagated real CelesTrak TLEs via satellite.js in Tier 1, Keplerian planets + instanced asteroid/Kuiper belts in Tier 2, and WASD free-flight + wormhole jumps to Andromeda in Tiers 3–4.",
          },
          {
            stage: "Spatial Audio",
            summary: "Zero-asset Web Audio synth",
            decision:
              "Synthesized a reactive pipe-organ drone and felt-piano arpeggio in pure Web Audio API that deepens into sub-bass rumble near the Black Hole without loading copyrighted MP3s.",
          },
          {
            stage: "Telemetry APIs",
            summary: "Cached Next.js server routes",
            decision:
              "Built server-side cached routes for GitHub 30-day activity, LeetCode GraphQL stats, NASA APOD/NeoWs, CelesTrak TLEs, and ml-astro-workspace PROGRESS_LOG.md with zero fake fallbacks.",
          },
        ],
        specs: [
          {
            label: "Framework & Isolation",
            value: "Next.js 15 App Router · TypeScript · Tailwind CSS",
            note: "Strict dynamic code-splitting keeps / lean while /cosmos loads full WebGL",
          },
          {
            label: "Relativistic Rendering",
            value: "Custom GLSL Raymarched Black Hole + Photon Ring",
            note: "ACESFilmic tone mapping + Lite / Balanced / Ultra quality scaling",
          },
          {
            label: "Orbital Mechanics",
            value: "satellite.js (SGP4) + Real-Time UTC Solar Terminator",
            note: "Live ISS, GPS, Starlink & GEO tracks plus 7 clickable global spaceports",
          },
          {
            label: "Astrophysics Labs",
            value: "Exoplanet Transit Photometry + Supernova/Pulsar/Nova",
            note: "Interactive limb-darkened flux dip simulator with noise & ML signal fit",
          },
          {
            label: "Server Telemetry",
            value: "5 Cached API Routes (Revalidate 30m–1h)",
            note: "GitHub, LeetCode GraphQL, NASA APOD/NeoWs, CelesTrak, PROGRESS_LOG.md",
          },
        ],
        outcomes: [
          "Delivered a recruiter-ready main portfolio (20.7 kB route) alongside an explorable multi-scale 3D astronomy observatory running smoothly across mobile and desktop GPUs.",
          "Eliminated hardcoded vanity widgets in favor of live server-cached feeds with clean graceful degradation.",
        ],
      },
    },
    {
      id: "astronomy-ml-pipeline",
      title: "Astronomy ML Pipeline & Lab Log",
      affiliation: "Independent Open Source · ml-astro-workspace",
      category: "ML & Astronomy",
      status: "In Progress",
      summary:
        "End-to-end tabular ML workflow for astrophysical and exoplanet candidate classification—built with leak-free pipelines, PR-AUC calibration, and a live public PROGRESS_LOG.md.",
      techStack: ["Python", "Scikit-Learn", "Pandas", "XGBoost", "Astropy", "Jupyter"],
      metrics: [
        { label: "REPO", value: "ml-astro-workspace" },
        { label: "EVAL", value: "PR-AUC · Leak-Free" },
      ],
      image: "",
      placeholderType: "astronomy",
      githubUrl: "https://github.com/ParitoshJ1/ml-astro-workspace",
      githubLabel: "GitHub",
      liveProgressFeed: true,
      technicalBrief: {
        hardProblem:
          "Exoplanet transit catalogs are notoriously imbalanced and full of subtle instrumental false positives—a naive accuracy-optimized model can score 95%+ by simply predicting 'not a planet' everywhere, while fitting imputers or scalers before cross-validation silently leaks validation statistics.",
        callouts: [
          { value: "PR-AUC", label: "Imbalance-Aware Evaluation" },
          { value: "Zero Leak", label: "Strict Pipeline Fit-on-Train" },
          { value: "Live Log", label: "Synced from PROGRESS_LOG.md" },
        ],
        pipeline: [
          {
            stage: "Catalog Ingest",
            summary: "Astrophysical data & missingness",
            decision:
              "Audited missingness patterns and physical units (Astropy) before modeling instead of blindly dropping rows that carry selection-bias signal.",
          },
          {
            stage: "Leak-Free Prep",
            summary: "Train-only imputation & scaling",
            decision:
              "Wrapped SimpleImputer, feature transforms, and estimators inside Scikit-Learn Pipelines so every cross-validation fold stays strictly isolated.",
          },
          {
            stage: "Model Ladder",
            summary: "Trees → Random Forests → Boosting",
            decision:
              "Benchmarked interpretable baselines (Decision Trees, MAE/leaf-node bias-variance sweeps) before stepping up to RandomForest and XGBoost ensembles.",
          },
          {
            stage: "Calibration",
            summary: "PR-AUC, F1 & threshold tuning",
            decision:
              "Evaluated models on precision-recall curves and confusion diagnostics rather than raw accuracy to balance false-positive rejection against missed candidates.",
          },
        ],
        specs: [
          {
            label: "Primary Workspace",
            value: "ParitoshJ1/ml-astro-workspace (Public Repo)",
            note: "Live-synced PROGRESS_LOG.md tracked automatically on this portfolio",
          },
          {
            label: "Core Stack",
            value: "Python, NumPy, Pandas, Scikit-Learn, XGBoost, Astropy",
            note: "GPU-verified local environment (RTX 4050 CUDA) + reproducible notebooks",
          },
          {
            label: "Validation Protocol",
            value: "Stratified K-Fold + Train-Only Imputation Pipelines",
            note: "Prevents target and distribution leakage across folds",
          },
          {
            label: "Companion Archive",
            value: "ParitoshJ1/space-ml-journey",
            note: "Early space-tech data modeling notebooks and exploratory baselines",
          },
        ],
        outcomes: [
          "Established a clean, leak-free tabular ML benchmark harness comparing tree depth, imputation strategies, and ensemble baselines.",
          "Maintains a transparent, continuously updated engineering log directly verifiable via PROGRESS_LOG.md.",
        ],
      },
    },
    {
      id: "water-filtration-fouling-monitor",
      title: "Fluid Mechanics Water Filtration & Fouling Monitor",
      affiliation: "Mechanical Engineering Lab · IIT (BHU)",
      category: "Fluid Mechanics",
      status: "Completed",
      summary:
        "Non-invasive 4-stage water cooler filtration diagnostics using differential pressure (ΔP), volumetric flow rate, and Darcy's law permeability decay to predict cartridge fouling before flow collapses.",
      techStack: [
        "Fluid Mechanics",
        "Darcy's Law",
        "ΔP Sensing",
        "Porosity Modeling",
        "Instrumentation",
      ],
      metrics: [
        { label: "STAGES", value: "4-Stage Cooler" },
        { label: "POROSITY", value: "ε ≈ 0.42 Bench" },
      ],
      image: "",
      placeholderType: "fluid",
      // Intentionally no githubUrl — hardware/lab project opens Technical Brief drawer
      technicalBrief: {
        hardProblem:
          "Institutional hostel water coolers run blind until taste degrades or tap flow trickles to a halt—changing cartridges on a fixed calendar wastes healthy filters, while waiting too long causes severe biofilm and particulate cake buildup. You need to infer internal pore clogging without tearing open the housing.",
        callouts: [
          { value: "4 Stages", label: "Blue Star Hydraulic Model" },
          { value: "ε ≈ 0.42", label: "Filter Media Porosity Benchmark" },
          { value: "ΔP / Q", label: "Live Darcy Permeability k(t)" },
        ],
        pipeline: [
          {
            stage: "Hydraulic Model",
            summary: "4-stage cooler circuit mapping",
            decision:
              "Decomposed a Blue Star institutional cooler's 4-stage filtration path to isolate where particulate cake resistance dominates total head loss.",
          },
          {
            stage: "ΔP & Flow",
            summary: "Differential pressure + Q sensing",
            decision:
              "Paired upstream/downstream pressure taps with volumetric flow rate measurements so line-pressure fluctuations don't masquerade as filter fouling.",
          },
          {
            stage: "Darcy Inversion",
            summary: "Effective permeability k(t)",
            decision:
              "Inverted Darcy's law in real time against a ~0.42 media porosity benchmark to track monotonic permeability decay rather than noisy raw pressure.",
          },
          {
            stage: "Maintenance Alert",
            summary: "Slope-shift replacement trigger",
            decision:
              "Defined threshold criteria on the ΔP/Q slope inflection where deep-bed filtration transitions to rapid surface-cake clogging.",
          },
        ],
        specs: [
          {
            label: "Reference System",
            value: "4-Stage Institutional Water Cooler (Blue Star Model)",
            note: "Multi-stage sediment, carbon, and fine particulate media train",
          },
          {
            label: "Measured Signals",
            value: "Differential Pressure (ΔP) & Volumetric Flow Rate (Q)",
            note: "Normalizes fouling diagnostics against supply-head variations",
          },
          {
            label: "Governing Physics",
            value: "Darcy's Law Permeability Decay k(t)",
            note: "Anchored to a ~0.42 filter media porosity benchmark",
          },
          {
            label: "Diagnostic Output",
            value: "Predictive Cartridge Maintenance Window",
            note: "Non-invasive fouling tracking without housing disassembly",
          },
        ],
        outcomes: [
          "Quantified stage-wise permeability degradation curves under sustained particulate loading without opening the filter assembly.",
          "Linked measurable ΔP/Q slope shifts to actionable cartridge replacement thresholds.",
        ],
      },
    },
    {
      id: "hand-launched-glider",
      title: "Hand-Launched Free-Flight Glider",
      affiliation: "Aero Modelling Club (AMC) · IIT (BHU)",
      category: "Aerospace & Drones",
      status: "Completed",
      summary:
        "80 cm tapered non-RC free-flight glider crafted from polyurethane mattress foam and cardboard—aerodynamically sized and iteratively trimmed for self-correcting longitudinal stability.",
      techStack: [
        "Aerodynamics",
        "Wing Sizing",
        "CG Balancing",
        "PU Foam Fabrication",
        "Flight Testing",
      ],
      metrics: [
        { label: "WINGSPAN", value: "80 cm Tapered" },
        { label: "FUSELAGE", value: "60 cm Non-RC" },
      ],
      image: "",
      placeholderType: "glider",
      // Intentionally no githubUrl — physical aero build opens Technical Brief drawer
      technicalBrief: {
        hardProblem:
          "Without a flight controller, servos, or an RC transmitter, every aerodynamic mistake shows up in the first two seconds of flight: a few grams too far aft triggers violent stall-porpoising, while too much nose ballast turns a glide into a lawn dart. Stability has to be sculpted purely into geometry and mass distribution.",
        callouts: [
          { value: "80 cm", label: "Tapered Wingspan (λ = 0.85)" },
          { value: "10 → 8.5 cm", label: "Root-to-Tip Chord Profile" },
          { value: "60 cm", label: "Non-RC Free-Flight Fuselage" },
        ],
        pipeline: [
          {
            stage: "Planform Sizing",
            summary: "80 cm tapered wing (λ = 0.85)",
            decision:
              "Tapered the chord from 10 cm at the root to 8.5 cm at the tip on a 60 cm fuselage to trim tip vortex drag while keeping low-Reynolds-number stall gentle.",
          },
          {
            stage: "Fabrication",
            summary: "PU mattress foam & cardboard",
            decision:
              "Shaped lightweight cambered wing and empennage surfaces from polyurethane foam and cardboard, keeping tail mass minimal to protect the static margin.",
          },
          {
            stage: "CG & Static Margin",
            summary: "Nose ballast trim iteration",
            decision:
              "Tuned nose ballast in small increments to lock the center of gravity cleanly ahead of the neutral point before high-energy throws.",
          },
          {
            stage: "Glide Trials",
            summary: "Outdoor L/D & stability flights",
            decision:
              "Diagnosed pitch phugoid and roll drift across repeated outdoor hand-launches, iterating dihedral and tail incidence until glides self-leveled.",
          },
        ],
        specs: [
          {
            label: "Wing Geometry",
            value: "80 cm Span · 10 cm Root Chord · 8.5 cm Tip Chord",
            note: "Taper ratio λ = 0.85 for balanced lift distribution and stiffness",
          },
          {
            label: "Fuselage",
            value: "60 cm Length (Unpowered Non-RC Free-Flight)",
            note: "Sized for adequate tail volume coefficient and pitch damping",
          },
          {
            label: "Build Materials",
            value: "Polyurethane Mattress Foam & Cardboard",
            note: "Low-cost, easily reshaped airframe for rapid field iteration",
          },
          {
            label: "Primary Focus",
            value: "CG Balancing, Static Margin & Lift-to-Drag Glide Trim",
            note: "Zero electronic stabilization—pure aerodynamic self-correction",
          },
        ],
        outcomes: [
          "Achieved repeatable, self-correcting longitudinal glide trajectories free of stall-porpoising across outdoor launch trials.",
          "Validated static margin sensitivity and dihedral roll-stability adjustments directly through empirical field testing.",
        ],
      },
    },
  ] as Project[],

  mlAndCode: {
    github: {
      username: "ParitoshJ1",
      profileUrl: "https://github.com/ParitoshJ1",
      fallbackRepos: [
        {
          name: "ml-astro-workspace",
          htmlUrl: "https://github.com/ParitoshJ1/ml-astro-workspace",
          description:
            "Astronomy & tabular ML experiments, evaluation metrics, and reproducible pipelines.",
          language: "Python",
          stars: 0,
          updatedAt: "2026-12-08T15:19:10Z",
        },
        {
          name: "Autonomous-Drones-SoC",
          htmlUrl: "https://github.com/ParitoshJ1/Autonomous-Drones-SoC",
          description:
            "Autonomous UAV, OpenCV perception, and ROS 2 / Gazebo simulation coursework & modules.",
          language: "ROS 2 / Python",
          stars: 0,
          updatedAt: "2026-10-25T21:15:09Z",
          isFork: true,
        },
        {
          name: "space-ml-journey",
          htmlUrl: "https://github.com/ParitoshJ1/space-ml-journey",
          description: "Python and space tech data models, learning ML.",
          language: "Jupyter Notebook",
          stars: 0,
          updatedAt: "2026-07-24T14:25:32Z",
        },
        {
          name: "portfolio",
          htmlUrl: "https://github.com/ParitoshJ1/portfolio",
          description:
            "Deep-Field Observatory portfolio & live-data /cosmos 3D astronomy lab.",
          language: "TypeScript",
          stars: 0,
          updatedAt: "2026-12-14T12:25:00Z",
        },
      ] as GitHubRepoSummary[],
    },
    leetcode: {
      handle: "PowerHouse_pj",
      problemsSolved: 149,
      streakLabel: "Consistent DSA Practice",
      languages: ["Java", "C++", "Python"],
      focusAreas: ["Graphs & DP", "Trees", "Greedy", "Sliding Window"],
      profileUrl: "https://leetcode.com/u/PowerHouse_pj/",
    },
    hundredDaysOfMl: {
      currentDay: 34,
      totalDays: 100,
      currentTopic: "Feature Engineering & Ensemble Calibration on Exoplanet Data",
      repoUrl: "https://github.com/ParitoshJ1/ml-astro-workspace",
    },
  },

  experience: [
    {
      id: "aero-modelling-club",
      organization: "Aero Modelling Club (AMC), IIT (BHU)",
      role: "Member · Autonomous UAVs & Aerodynamics",
      period: "2024 — Present",
      location: "Varanasi, India",
      summary:
        "Designing, simulating, fabricating, and flight-testing autonomous multi-rotor UAVs and fixed-wing gliders for national aero-design and robotics challenges.",
      bullets: [
        "Completed full ROS 2 / Gazebo autonomous mission simulation for NIDAR AirMouse (Team Netra — GPS-denied 15m × 15m indoor SLAM, obstacle avoidance, and survivor localisation).",
        "Integrating S500 quadcopter avionics with Pixhawk v2.4.8, QGroundControl, ROS 2 / Gazebo SITL, and OpenCV/YOLOv8 human detection under NIDAR RescueSwarm.",
        "Engineered and flight-tested an 80 cm tapered free-flight glider focusing on CG balance, trim, and longitudinal stability.",
      ],
      tags: [
        "NIDAR AirMouse",
        "NIDAR RescueSwarm",
        "ROS 2 & SLAM",
        "S500 / Pixhawk",
        "Aerodynamics",
      ],
    },
  ] as ExperienceItem[],
};
