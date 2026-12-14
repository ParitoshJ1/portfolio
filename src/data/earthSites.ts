// ============================================================================
// REAL-TIME UTC SOLAR TERMINATOR & EARTH SPACEPORT / OBSERVATORY SITES
// ============================================================================

export interface EarthSite {
  id: string;
  name: string;
  shortName: string;
  location: string;
  category: "Spaceport" | "Observatory";
  lat: number; // +N / -S degrees
  lon: number; // +E / -W degrees
  elevationM: number;
  role: string;
  highlights: string;
}

export const EARTH_SITES: EarthSite[] = [
  {
    id: "sdsc-sriharikota",
    name: "Satish Dhawan Space Centre",
    shortName: "SDSC Sriharikota",
    location: "Andhra Pradesh, India",
    category: "Spaceport",
    lat: 13.72,
    lon: 80.23,
    elevationM: 10,
    role: "ISRO Primary Orbital Launchport",
    highlights:
      "Launches PSLV, GSLV, LVM3, Chandrayaan, Aditya-L1, and upcoming Gaganyaan human-rated missions over the Bay of Bengal.",
  },
  {
    id: "iao-hanle",
    name: "Indian Astronomical Observatory",
    shortName: "IAO Hanle",
    location: "Ladakh, India",
    category: "Observatory",
    lat: 32.78,
    lon: 78.96,
    elevationM: 4500,
    role: "High-Altitude Optical, IR & Gamma-Ray Site",
    highlights:
      "One of the world's highest observatories (4,500 m) in a pristine cold desert—home to the 2m Himalayan Chandra Telescope and MACE gamma-ray array.",
  },
  {
    id: "kennedy-sc",
    name: "Kennedy Space Center",
    shortName: "Kennedy SC",
    location: "Florida, USA",
    category: "Spaceport",
    lat: 28.57,
    lon: -80.65,
    elevationM: 3,
    role: "Artemis & Deep-Space Launch Complex",
    highlights:
      "Historic Launch Complex 39A/B supporting Apollo, Space Shuttle, Artemis SLS cislunar flights, Europa Clipper, and Falcon Heavy.",
  },
  {
    id: "baikonur",
    name: "Baikonur Cosmodrome",
    shortName: "Baikonur",
    location: "Kazakhstan",
    category: "Spaceport",
    lat: 45.96,
    lon: 63.31,
    elevationM: 90,
    role: "Historic Crewed Orbital Launchport",
    highlights:
      "World's first operational spaceport—launch site of Sputnik 1, Yuri Gagarin's Vostok 1, and continuous Soyuz crewed ISS rotations.",
  },
  {
    id: "eso-paranal",
    name: "ESO Paranal Observatory (VLT)",
    shortName: "ESO Paranal",
    location: "Atacama Desert, Chile",
    category: "Observatory",
    lat: -24.63,
    lon: -70.4,
    elevationM: 2635,
    role: "Very Large Telescope Optical / IR Flagship",
    highlights:
      "Four 8.2m Unit Telescopes with adaptive optics & GRAVITY interferometry—key to tracking S-stars orbiting Sagittarius A*.",
  },
  {
    id: "mauna-kea",
    name: "Mauna Kea Observatories",
    shortName: "Mauna Kea",
    location: "Hawaii, USA",
    category: "Observatory",
    lat: 19.82,
    lon: -155.47,
    elevationM: 4207,
    role: "Premier Pacific Summit Complex",
    highlights:
      "Above 40% of Earth's atmosphere—hosts twin 10m Keck telescopes, Subaru, Gemini North, and key Event Horizon Telescope sub-mm dishes.",
  },
  {
    id: "fast-guizhou",
    name: "FAST Radio Telescope (Tianyan)",
    shortName: "FAST Radio",
    location: "Guizhou, China",
    category: "Observatory",
    lat: 25.65,
    lon: 106.86,
    elevationM: 1110,
    role: "500m Aperture Spherical Radio Telescope",
    highlights:
      "World's largest filled-aperture radio dish (successor in scale to Arecibo)—discovering 900+ new pulsars and fast radio bursts.",
  },
];

/** Convert real geodetic (latDeg, lonDeg) to 3D Cartesian coordinates on a sphere of radius R */
export function latLonToVec3(
  latDeg: number,
  lonDeg: number,
  radius: number
): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const x = radius * Math.cos(lat) * Math.cos(lon);
  const y = radius * Math.sin(lat);
  const z = -radius * Math.cos(lat) * Math.sin(lon);
  return [x, y, z];
}

export interface SubSolarTelemetry {
  subSolarLatDeg: number;
  subSolarLonDeg: number;
  sunDir: [number, number, number];
  utcTimeString: string;
}

/** Calculate real-time sub-solar latitude (declination) & longitude from current UTC clock */
export function getLiveSubSolarTelemetry(date = new Date()): SubSolarTelemetry {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / 86400000) + 1;

  // Approximate solar declination δ = -23.44° * cos(2π/365 * (N + 10))
  const subSolarLatDeg =
    -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));

  const utcHours =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600;
  // At 12:00 UTC the Sun is over 0° longitude; moves west at 15°/hr
  let subSolarLonDeg = (12 - utcHours) * 15;
  if (subSolarLonDeg > 180) subSolarLonDeg -= 360;
  if (subSolarLonDeg < -180) subSolarLonDeg += 360;

  const sunDir = latLonToVec3(subSolarLatDeg, subSolarLonDeg, 1.0);
  const utcTimeString = date.toISOString().slice(11, 19) + " UTC";

  return {
    subSolarLatDeg: Number(subSolarLatDeg.toFixed(1)),
    subSolarLonDeg: Number(subSolarLonDeg.toFixed(1)),
    sunDir,
    utcTimeString,
  };
}
