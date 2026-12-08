// ============================================================================
// SINGLE-SOURCE PORTFOLIO CONFIGURATION
// Edit this file to update all personal info, links, projects, stats, and
// experience cards across the entire website.
// ============================================================================

export type ProjectCategory =
  | "Aerospace & Drones"
  | "Fluid Mechanics"
  | "ML & Astronomy";

export type ProjectPlaceholderType = "uav" | "fluid" | "astronomy" | "glider";

export type ProjectStatus = "Active" | "Completed" | "In Progress";

export interface Project {
  id: string;
  title: string;
  affiliation: string;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  highlights: string[];
  techStack: string[];
  metrics: { label: string; value: string }[];
  /** Leave empty ("") to render the category-matched blueprint SVG placeholder.
   *  Drop a photo into public/images/ and set e.g. "/images/uav-project.jpg". */
  image?: string;
  placeholderType: ProjectPlaceholderType;
  githubUrl: string;
  demoUrl?: string;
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
    // TODO: replace with your real email address
    email: "paritosh.jain.example@iitbhu.ac.in",
    // Drop your resume PDF at public/resume.pdf
    resumeUrl: "/resume.pdf",
    /** Leave empty ("") for the editorial monogram frame.
     *  When ready, drop your photo at public/images/profile.jpg and set "/images/profile.jpg". */
    profileImage: "",
    availability: "Open to Summer 2026 Internships & Research",
  },

  socials: {
    // TODO: replace with your link
    github: "https://github.com/paritosh-jain",
    // TODO: replace with your link
    linkedin: "https://linkedin.com/in/paritosh-jain",
    // TODO: replace with your link
    leetcode: "https://leetcode.com/u/paritosh-jain",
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
      id: "autonomous-uav-detection",
      title: "Aerial Human Detection & Autonomous UAV",
      affiliation: "Aero Modelling Club · IIT (BHU)",
      category: "Aerospace & Drones",
      status: "Active",
      summary:
        "Multi-rotor hardware integration paired with OpenCV-based aerial human detection and full-stack ROS 2 / Gazebo mission simulation.",
      highlights: [
        "Integrated flight controller telemetry, companion compute, and onboard vision pipeline on a custom multi-rotor airframe.",
        "Built real-time OpenCV aerial human detection pipeline tuned for top-down perspective, scale variance, and low-latency inference.",
        "Validated autonomous waypoint navigation and search-grid routines in ROS 2 and Gazebo prior to field flight tests.",
      ],
      techStack: ["ROS 2", "Gazebo", "OpenCV", "Python", "PX4 / MAVLink"],
      metrics: [
        { label: "STACK", value: "ROS 2 + CV" },
        { label: "SIM", value: "Gazebo SITL" },
      ],
      image: "", // Drop photo in public/images/ and set "/images/uav.jpg"
      placeholderType: "uav",
      // TODO: replace with your link
      githubUrl: "https://github.com/paritosh-jain/aerial-human-detection-uav",
    },
    {
      id: "water-filtration-fouling-monitor",
      title: "Fluid Mechanics Water Filtration & Fouling Monitor",
      affiliation: "Mechanical Engineering Lab · IIT (BHU)",
      category: "Fluid Mechanics",
      status: "Completed",
      summary:
        "Sensor-based differential pressure, flow rate, and permeability monitoring system engineered to track filter fouling in multi-stage water coolers.",
      highlights: [
        "Instrumented a multi-stage water cooler filtration line with differential pressure transducers and inline flow sensors.",
        "Derived real-time Darcy permeability decay curves to quantify membrane fouling and predict optimal maintenance intervals.",
        "Logged continuous hydraulic telemetry for repeatable steady-state and transient head-loss characterization.",
      ],
      techStack: ["Fluid Mechanics", "Darcy Flow", "Sensors", "C++", "Python"],
      metrics: [
        { label: "METRIC", value: "ΔP / Flow" },
        { label: "MODEL", value: "Permeability" },
      ],
      image: "", // Drop photo in public/images/ and set "/images/filtration.jpg"
      placeholderType: "fluid",
      // TODO: replace with your link
      githubUrl: "https://github.com/paritosh-jain/filter-fouling-monitor",
    },
    {
      id: "astronomy-ml-pipeline",
      title: "Astronomy ML Pipeline & 100 Days of ML",
      affiliation: "Independent Research & Open Source",
      category: "ML & Astronomy",
      status: "In Progress",
      summary:
        "End-to-end tabular ML workflow for astrophysical and exoplanet classification with rigorous evaluation metrics and reproducible notebooks.",
      highlights: [
        "Engineered feature preprocessing, class-imbalance handling, and stratified cross-validation for astrophysical survey catalogs.",
        "Benchmarked tree ensembles and gradient-boosted models using PR-AUC, F1, and calibration curves rather than raw accuracy.",
        "Structured as clean, reproducible notebooks alongside daily experiments documented in the 100 Days of ML repository.",
      ],
      techStack: ["Python", "Scikit-Learn", "Pandas", "XGBoost", "Jupyter"],
      metrics: [
        { label: "DOMAIN", value: "Exoplanets" },
        { label: "EVAL", value: "PR-AUC / F1" },
      ],
      image: "", // Drop photo in public/images/ and set "/images/astronomy-ml.jpg"
      placeholderType: "astronomy",
      // TODO: replace with your link
      githubUrl: "https://github.com/paritosh-jain/100-days-of-ml",
    },
    {
      id: "hand-launched-glider",
      title: "Hand-Launched Free-Flight Glider",
      affiliation: "Aero Modelling Club · IIT (BHU)",
      category: "Aerospace & Drones",
      status: "Completed",
      summary:
        "Aerodynamic sizing, wing geometry optimization, lightweight structural build, and iterative flight stability testing for maximum glide ratio.",
      highlights: [
        "Calculated wing loading, aspect ratio, tail volume coefficients, and static margin for stable unpowered trimmed flight.",
        "Fabricated a lightweight balsa/foam airframe with precision airfoil profiling and balanced center-of-gravity trim.",
        "Conducted outdoor launch trials to tune dihedral angle, incidence, and longitudinal pitch stability.",
      ],
      techStack: ["Aerodynamics", "CAD", "Airfoil Design", "Flight Testing"],
      metrics: [
        { label: "MODE", value: "Free-Flight" },
        { label: "FOCUS", value: "L/D & Trim" },
      ],
      image: "", // Drop photo in public/images/ and set "/images/glider.jpg"
      placeholderType: "glider",
      // TODO: replace with your link
      githubUrl: "https://github.com/paritosh-jain/free-flight-glider",
    },
  ] as Project[],

  mlAndCode: {
    github: {
      // TODO: replace with your GitHub handle
      username: "paritosh-jain",
      // TODO: replace with your link
      profileUrl: "https://github.com/paritosh-jain",
      pinnedRepos: [
        {
          name: "aerial-human-detection-uav",
          description: "ROS 2 + OpenCV autonomous search & detection stack",
          language: "Python",
        },
        {
          name: "100-days-of-ml",
          description: "Daily ML engineering logs & astronomy classification pipelines",
          language: "Jupyter Notebook",
        },
        {
          name: "filter-fouling-monitor",
          description: "Hydraulic ΔP & permeability logging firmware + analysis",
          language: "C++",
        },
      ],
    },
    leetcode: {
      // Update these counters anytime
      problemsSolved: 150,
      streakLabel: "Consistent DSA Practice",
      languages: ["Java", "C++", "Python"],
      focusAreas: ["Graphs & DP", "Trees", "Greedy", "Sliding Window"],
      // TODO: replace with your link
      profileUrl: "https://leetcode.com/u/paritosh-jain",
    },
    hundredDaysOfMl: {
      // Update currentDay as you progress (0 to 100)
      currentDay: 34,
      totalDays: 100,
      currentTopic: "Feature Engineering & Ensemble Calibration on Exoplanet Data",
      // TODO: replace with your link
      repoUrl: "https://github.com/paritosh-jain/100-days-of-ml",
    },
  },

  experience: [
    {
      id: "aero-modelling-club",
      organization: "Aero Modelling Club, IIT (BHU)",
      role: "Member · UAV & Aerodynamics",
      period: "2024 — Present",
      location: "Varanasi, India",
      summary:
        "Designing, fabricating, and flight-testing fixed-wing gliders and autonomous multi-rotor UAVs for national aero-design competitions.",
      bullets: [
        "Collaborating on multi-rotor avionics integration, ROS 2/Gazebo autonomy simulation, and OpenCV onboard vision.",
        "Led aerodynamic sizing, structural fabrication, and trim testing for hand-launched free-flight gliders.",
      ],
      tags: ["UAV Systems", "ROS 2", "Aerodynamics", "Flight Testing"],
    },
    {
      id: "research-cell-iit-bhu",
      organization: "Research Cell, IIT (BHU)",
      role: "Student Researcher & Contributor",
      period: "2024 — Present",
      location: "Varanasi, India",
      summary:
        "Exploring applied engineering research bridging experimental fluid mechanics, instrumentation, and data-driven scientific modeling.",
      bullets: [
        "Designed and instrumented sensor-driven fluid filtration experiments measuring differential pressure and fouling kinetics.",
        "Exploring reproducible machine learning workflows for scientific and astrophysical tabular datasets.",
      ],
      tags: ["Experimental Fluids", "Instrumentation", "Applied ML", "Astronomy"],
    },
  ] as ExperienceItem[],
};
