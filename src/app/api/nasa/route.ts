import { NextResponse } from "next/server";

export interface ApodPayload {
  title: string;
  date: string;
  explanation: string;
  imageUrl: string;
  hdUrl?: string;
  mediaType: "image" | "video";
  copyright?: string;
  source: "live" | "fallback";
}

export interface NeoAsteroid {
  id: string;
  name: string;
  diameterMinM: number;
  diameterMaxM: number;
  velocityKms: number;
  missLunarDistances: number;
  hazardous: boolean;
  closeApproachDate: string;
}

export interface NasaApiResponse {
  apod: ApodPayload;
  neos: {
    date: string;
    count: number;
    asteroids: NeoAsteroid[];
    source: "live" | "fallback";
  };
}

const FALLBACK_APOD: ApodPayload = {
  title: "Webb's First Deep Field: Galaxy Cluster SMACS 0723",
  date: "Curated Observatory Archive",
  explanation:
    "Thousands of galaxies—including the faintest objects ever observed in the infrared—appear in this deep field captured by NASA's James Webb Space Telescope. Massive foreground cluster SMACS 0723 acts as a gravitational lens, magnifying and stretching distant background galaxies from the early universe.",
  imageUrl:
    "https://images-assets.nasa.gov/image/webb_first_deep_field/webb_first_deep_field~medium.jpg",
  hdUrl:
    "https://images-assets.nasa.gov/image/webb_first_deep_field/webb_first_deep_field~orig.jpg",
  mediaType: "image",
  copyright: "NASA, ESA, CSA, STScI",
  source: "fallback",
};

const FALLBACK_ASTEROIDS: NeoAsteroid[] = [
  {
    id: "fallback-1",
    name: "(2024 YR4)",
    diameterMinM: 42,
    diameterMaxM: 94,
    velocityKms: 13.4,
    missLunarDistances: 8.6,
    hazardous: false,
    closeApproachDate: "Observatory Feed",
  },
  {
    id: "fallback-2",
    name: "(2025 BX1)",
    diameterMinM: 18,
    diameterMaxM: 41,
    velocityKms: 9.8,
    missLunarDistances: 4.2,
    hazardous: false,
    closeApproachDate: "Observatory Feed",
  },
  {
    id: "fallback-3",
    name: "99942 Apophis (Ref)",
    diameterMinM: 310,
    diameterMaxM: 370,
    velocityKms: 7.4,
    missLunarDistances: 14.9,
    hazardous: true,
    closeApproachDate: "Reference Telemetry",
  },
];

interface RawNeoObject {
  id: string;
  name: string;
  is_potentially_hazardous_asteroid?: boolean;
  estimated_diameter?: {
    meters?: {
      estimated_diameter_min?: number;
      estimated_diameter_max?: number;
    };
  };
  close_approach_data?: Array<{
    close_approach_date?: string;
    relative_velocity?: { kilometers_per_second?: string };
    miss_distance?: { lunar?: string };
  }>;
}

export async function GET() {
  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";
  const todayIso = new Date().toISOString().slice(0, 10);

  let apod: ApodPayload = FALLBACK_APOD;
  let neos: NasaApiResponse["neos"] = {
    date: todayIso,
    count: FALLBACK_ASTEROIDS.length,
    asteroids: FALLBACK_ASTEROIDS,
    source: "fallback",
  };

  // 1. Fetch NASA Astronomy Picture of the Day (APOD)
  const apodPromise = fetch(
    `https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(apiKey)}&thumbs=true`,
    { next: { revalidate: 3600 } }
  )
    .then(async (res) => {
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.title) return;
      const imageUrl =
        data.media_type === "video"
          ? data.thumbnail_url || FALLBACK_APOD.imageUrl
          : data.url || FALLBACK_APOD.imageUrl;

      apod = {
        title: data.title,
        date: data.date || todayIso,
        explanation: data.explanation || FALLBACK_APOD.explanation,
        imageUrl,
        hdUrl: data.hdurl || data.url,
        mediaType: data.media_type === "video" ? "video" : "image",
        copyright: data.copyright,
        source: "live",
      };
    })
    .catch(() => {
      // Retain curated fallback silently
    });

  // 2. Fetch NASA Near-Earth Object Web Service (NeoWs)
  const neoPromise = fetch(
    `https://api.nasa.gov/neo/rest/v1/feed?start_date=${todayIso}&end_date=${todayIso}&api_key=${encodeURIComponent(apiKey)}`,
    { next: { revalidate: 3600 } }
  )
    .then(async (res) => {
      if (!res.ok) return;
      const data = await res.json();
      const dayObjects: RawNeoObject[] =
        data?.near_earth_objects?.[todayIso] ||
        (Object.values(data?.near_earth_objects || {})[0] as RawNeoObject[]) ||
        [];

      if (!Array.isArray(dayObjects) || dayObjects.length === 0) return;

      const parsed: NeoAsteroid[] = dayObjects
        .map((obj) => {
          const approach = obj.close_approach_data?.[0];
          const minM = Math.round(
            obj.estimated_diameter?.meters?.estimated_diameter_min ?? 25
          );
          const maxM = Math.round(
            obj.estimated_diameter?.meters?.estimated_diameter_max ?? 60
          );
          const velocityKms = Number(
            Number(approach?.relative_velocity?.kilometers_per_second ?? 11.2).toFixed(1)
          );
          const missLunarDistances = Number(
            Number(approach?.miss_distance?.lunar ?? 12.0).toFixed(2)
          );
          return {
            id: obj.id,
            name: obj.name,
            diameterMinM: minM,
            diameterMaxM: maxM,
            velocityKms,
            missLunarDistances,
            hazardous: Boolean(obj.is_potentially_hazardous_asteroid),
            closeApproachDate: approach?.close_approach_date || todayIso,
          };
        })
        .sort((a, b) => a.missLunarDistances - b.missLunarDistances)
        .slice(0, 6);

      if (parsed.length > 0) {
        neos = {
          date: todayIso,
          count: dayObjects.length,
          asteroids: parsed,
          source: "live",
        };
      }
    })
    .catch(() => {
      // Retain curated fallback silently
    });

  await Promise.all([apodPromise, neoPromise]);

  const payload: NasaApiResponse = { apod, neos };
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
    },
  });
}
