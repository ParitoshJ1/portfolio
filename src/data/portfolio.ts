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
  | "uav"
  | "indoor-slam"
  | "fluid"
  | "astronomy"
  | "glider";

export type ProjectStatus =
  | "Active"
  | "Completed"
  | "In Progress"
  | "Simulation Complete";

export interface TechnicalBrief {
  overview: string;
  specs: { label: string; value: string }[];
  methodology: string[];
  outcomes: string[];
  /** Optional future photo gallery paths dropped into public/images/ */
  gallery?: { src: string; caption: string }[];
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
    // Drop your resume PDF at public/resume.pdf
    resumeUrl: "/resume.pdf",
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
      id: "nidar-airmouse-team-netra",
      title: "NIDAR AirMouse — Autonomous GPS-Denied Indoor Drone",
      affiliation: "Team Netra · NIDAR (MeitY & Drone Federation India · SwaYaan)",
      category: "Aerospace & Drones",
      status: "Simulation Complete",
      summary:
        "Autonomous indoor SLAM, obstacle avoidance, and survivor localisation drone navigating a 15m × 15m GPS-denied earthquake maze in ROS 2 / Gazebo with zero manual overrides.",
      techStack: [
        "ROS 2",
        "Gazebo",
        "Indoor SLAM",
        "2D Occupancy Grid",
        "Obstacle Avoidance",
        "Failsafe / Abort",
      ],
      metrics: [
        { label: "ARENA", value: "15m × 15m Maze" },
        { label: "MISSION", value: "≤30 min · 0 Manual" },
      ],
      image: "",
      placeholderType: "indoor-slam",
      githubUrl: "https://github.com/ParitoshJ1/Team-Netra",
      githubPrivate: true,
      githubLabel: "Private Repo · Team Netra",
      githubTooltip:
        "Private NIDAR competition repository (Team Netra). Open the Technical Brief drawer for full mission specs & SLAM architecture.",
      technicalBrief: {
        overview:
          "Developed by Team Netra for the National Innovation Challenge for Drone Application & Research (NIDAR — MeitY & Drone Federation India under the SwaYaan Initiative): the Autonomous GPS-Denied Indoor Search, Mapping & Survivor Localisation Challenge. Full autonomous mission simulation completed in ROS 2 and Gazebo.",
        specs: [
          {
            label: "Challenge Track",
            value: "NIDAR AirMouse (MeitY & DFI · SwaYaan Initiative)",
          },
          {
            label: "Arena Geometry",
            value: "15m × 15m GPS-Denied Earthquake Maze (8 ft ceiling)",
          },
          {
            label: "Passage & Rooms",
            value: "≥1m Corridors · 2m × 2m Enclosed Rooms",
          },
          {
            label: "Target Objectives",
            value: "Locate & Tag up to 6 Survivors + 2D Occupancy Map",
          },
          {
            label: "Autonomy Constraint",
            value: "≤30 min Full Search + Entry-Point Exit · Zero Manual Overrides",
          },
          {
            label: "Simulation Stack",
            value: "ROS 2 · Gazebo · Indoor SLAM · Failsafe / Abort State Machine",
          },
        ],
        methodology: [
          "Architected a fully autonomous GPS-denied exploration pipeline performing real-time indoor SLAM and 2D occupancy grid mapping across tight ≥1m corridors and 2m × 2m rooms under an 8 ft vertical ceiling.",
          "Integrated reactive local obstacle avoidance and frontier-driven path planning to traverse collapsed-structure debris without manual waypoint overrides.",
          "Built a survivor detection and spatial tagging pipeline capable of localizing up to 6 survivors on the live map, followed by autonomous return-to-entry exit routing within the 30-minute window.",
          "Implemented deterministic failsafe and abort state-machine logic verified end-to-end inside a realistic ROS 2 / Gazebo indoor disaster arena.",
        ],
        outcomes: [
          "Full mission simulation completed: autonomous entry, complete 15m × 15m maze mapping, multi-survivor localization, and verified autonomous egress back through the entry portal.",
          "Cleanly separated perception, SLAM, planning, and safety-override nodes ready for onboard companion-computer hardware deployment.",
        ],
      },
    },
    {
      id: "autonomous-uav-detection",
      title: "NIDAR RescueSwarm — Aerial Human Detection & Autonomous UAV",
      affiliation: "Aero Modelling Club (AMC) · IIT (BHU)",
      category: "Aerospace & Drones",
      status: "Active",
      summary:
        "S500 quadcopter integration with Pixhawk v2.4.8, OpenCV aerial human detection, and ROS 2 / Gazebo simulation under the NIDAR RescueSwarm architecture.",
      techStack: [
        "S500 Frame",
        "Pixhawk v2.4.8",
        "QGroundControl",
        "ROS 2",
        "Gazebo",
        "OpenCV",
      ],
      metrics: [
        { label: "AIRFRAME", value: "S500 · PX4" },
        { label: "ARCH", value: "RescueSwarm" },
      ],
      image: "",
      placeholderType: "uav",
      githubUrl: "https://github.com/ParitoshJ1/Autonomous-Drones-SoC",
      technicalBrief: {
        overview:
          "Autonomous outdoor search-and-rescue multi-rotor platform built under the Aero Modelling Club (AMC), IIT (BHU) following the NIDAR RescueSwarm mission architecture—combining hardware avionics integration with onboard computer vision and ROS 2 / Gazebo SITL simulation.",
        specs: [
          { label: "Airframe", value: "S500 Quadcopter Platform" },
          { label: "Flight Controller", value: "Pixhawk v2.4.8 (MAVLink)" },
          { label: "Ground Station", value: "QGroundControl Telemetry & Waypoints" },
          { label: "Vision Pipeline", value: "OpenCV Aerial Human Detection" },
          { label: "Simulation Stack", value: "ROS 2 + Gazebo SITL" },
          { label: "Mission Architecture", value: "NIDAR RescueSwarm" },
        ],
        methodology: [
          "Assembled and calibrated the S500 multi-rotor airframe with Pixhawk v2.4.8 avionics, ESCs, GPS/compass mast, and QGroundControl mission telemetry.",
          "Developed an OpenCV-based top-down aerial human detection pipeline tuned for altitude scale variance and real-time bounding-box localization.",
          "Constructed a ROS 2 / Gazebo software-in-the-loop simulation environment to validate autonomous search-grid flight paths and target handoff logic before outdoor field tests.",
        ],
        outcomes: [
          "End-to-end simulation-to-hardware workflow aligning autonomous waypoint coverage with aerial vision detection.",
          "Modular node structure supporting multi-agent swarm coordination concepts under NIDAR RescueSwarm guidelines.",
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
        "4-stage water cooler filtration monitoring system tracking differential pressure (ΔP), volumetric flow rate, and Darcy permeability degradation.",
      techStack: [
        "Fluid Mechanics",
        "Darcy's Law",
        "ΔP Sensing",
        "Porosity Modeling",
        "Instrumentation",
      ],
      metrics: [
        { label: "STAGES", value: "4-Stage Cooler" },
        { label: "POROSITY", value: "~0.42 Bench" },
      ],
      image: "",
      placeholderType: "fluid",
      // Intentionally no githubUrl — hardware/lab project opens Technical Brief drawer
      technicalBrief: {
        overview:
          "Experimental fluid mechanics instrumentation project modeled on a 4-stage Blue Star hostel water cooler filtration line, continuously measuring differential pressure (ΔP) and volumetric flow rate to quantify filter fouling and predict maintenance cycles.",
        specs: [
          { label: "Filtration Architecture", value: "4-Stage (Blue Star Water Cooler Model)" },
          { label: "Primary Measurements", value: "Differential Pressure (ΔP) & Flow Rate (Q)" },
          { label: "Hydraulic Law", value: "Darcy's Law Permeability Decay" },
          { label: "Filter Media Porosity", value: "~0.42 Porosity Benchmark" },
          { label: "Diagnostic Target", value: "Stage-wise Fouling & Cake Buildup" },
          { label: "Objective", value: "Predictive Cartridge Maintenance Cycles" },
        ],
        methodology: [
          "Modeled the multi-stage hydraulic circuit of a Blue Star institutional water cooler to isolate pressure drop across individual filter media stages.",
          "Combined differential pressure (ΔP) and volumetric flow rate readings via Darcy's law to compute effective filter permeability k(t) against a ~0.42 media porosity benchmark.",
          "Tracked transient head-loss growth curves under sustained particulate loading to distinguish clean baseline resistance from progressive membrane fouling.",
        ],
        outcomes: [
          "Quantified real-time permeability degradation across filtration stages without invasive filter disassembly.",
          "Established threshold criteria linking ΔP/Q slope shifts to actionable cartridge replacement intervals.",
        ],
      },
    },
    {
      id: "astronomy-ml-pipeline",
      title: "Astronomy ML Pipeline & 100 Days of ML",
      affiliation: "Independent Open Source",
      category: "ML & Astronomy",
      status: "In Progress",
      summary:
        "End-to-end tabular ML workflow for astrophysical and exoplanet classification with rigorous PR-AUC evaluation metrics and reproducible notebooks.",
      techStack: ["Python", "Scikit-Learn", "Pandas", "XGBoost", "Jupyter"],
      metrics: [
        { label: "REPO", value: "ml-astro-workspace" },
        { label: "EVAL", value: "PR-AUC / F1" },
      ],
      image: "",
      placeholderType: "astronomy",
      githubUrl: "https://github.com/ParitoshJ1/ml-astro-workspace",
      technicalBrief: {
        overview:
          "Reproducible machine learning workspace focused on astrophysical tabular survey data and exoplanet candidate classification—built alongside my ongoing 100 Days of ML engineering progression.",
        specs: [
          { label: "Primary Repository", value: "ParitoshJ1/ml-astro-workspace" },
          { label: "Companion Notebook Log", value: "ParitoshJ1/space-ml-journey" },
          { label: "Core Stack", value: "Python, Pandas, Scikit-Learn, XGBoost" },
          { label: "Validation Strategy", value: "Stratified K-Fold + Calibration Curves" },
          { label: "Key Metrics", value: "PR-AUC, Macro-F1, Confusion Diagnostics" },
        ],
        methodology: [
          "Built clean feature-engineering pipelines for noisy astrophysical catalogs with strict train/validation separation to prevent data leakage.",
          "Addressed severe class imbalance inherent to exoplanet transit candidates using precision-recall area under curve (PR-AUC) and threshold tuning.",
          "Documented experiments across modular Python scripts and reproducible Jupyter notebooks.",
        ],
        outcomes: [
          "Consistent benchmark suite comparing linear baselines, random forests, and gradient-boosted ensembles on space-science datasets.",
          "Foundation for future CNN gravitational-lens and time-series transit light-curve classifiers.",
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
        "80 cm wingspan tapered free-flight glider fabricated from polyurethane mattress foam and cardboard—sized for CG trim and longitudinal stability.",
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
        overview:
          "Unpowered, hand-launched non-RC free-flight glider engineered and built at the Aero Modelling Club (AMC), IIT (BHU), focusing on low-Reynolds-number aerodynamic sizing, lightweight low-cost fabrication, and empirical longitudinal stability tuning.",
        specs: [
          { label: "Wingspan", value: "80 cm (Tapered Planform)" },
          { label: "Root Chord", value: "10 cm" },
          { label: "Tip Chord", value: "8.5 cm (Taper Ratio 0.85)" },
          { label: "Fuselage Length", value: "60 cm" },
          { label: "Materials", value: "Polyurethane Mattress Foam & Cardboard" },
          { label: "Flight Mode", value: "Hand-Launched Non-RC Free-Flight" },
        ],
        methodology: [
          "Sized an 80 cm tapered wing (10 cm root chord tapering to 8.5 cm tip chord) paired with a 60 cm fuselage to balance structural stiffness with low wing loading.",
          "Fabricated wing and empennage surfaces using polyurethane mattress foam and cardboard, shaping clean camber profiles while minimizing tail weight.",
          "Iterated nose ballast for precise center-of-gravity (CG) placement and conducted outdoor hand-launch trials to eliminate stall-porpoising and maximize lift-to-drag glide distance.",
        ],
        outcomes: [
          "Achieved smooth, trimmed, self-correcting longitudinal glide trajectories across repeated outdoor launch trials.",
          "Validated static margin sensitivity and dihedral roll-stability adjustments directly through field flight testing.",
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
          updatedAt: "2026-12-08T19:40:00Z",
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
        "Integrating S500 quadcopter avionics with Pixhawk v2.4.8, QGroundControl, ROS 2 / Gazebo SITL, and OpenCV human detection under NIDAR RescueSwarm.",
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
