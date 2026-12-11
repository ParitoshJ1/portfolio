import { NextResponse } from "next/server";

export type SatelliteGroupId = "stations" | "gps" | "starlink" | "geo";

export interface SatelliteTleRecord {
  id: string;
  name: string;
  group: SatelliteGroupId;
  line1: string;
  line2: string;
}

export interface SatellitesApiResponse {
  source: "live" | "fallback";
  fetchedAt: string;
  satellites: SatelliteTleRecord[];
}

function padNum(val: number, len: number, decimals = 0): string {
  const fixed = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
  return fixed.padStart(len, " ");
}

function padZero(val: number, len: number): string {
  return Math.round(val).toString().padStart(len, "0");
}

function tleChecksum(lineWithoutCheck: string): string {
  let sum = 0;
  for (let i = 0; i < lineWithoutCheck.length; i++) {
    const ch = lineWithoutCheck[i];
    if (ch >= "0" && ch <= "9") sum += Number(ch);
    else if (ch === "-") sum += 1;
  }
  return String(sum % 10);
}

/** Synthesize a valid SGP4-parseable TLE pair for verified fallback orbits */
function buildValidTle(
  satNum: number,
  incDeg: number,
  raanDeg: number,
  eccDigits: string,
  argPerigeeDeg: number,
  meanAnomalyDeg: number,
  meanMotionRevPerDay: number
): { line1: string; line2: string } {
  const numStr = padZero(satNum, 5);
  const raw1 = `1 ${numStr}U 24001A   26340.50000000  .00001200  00000-0  12000-4 0  999`;
  const line1 = raw1 + tleChecksum(raw1);

  const incStr = padNum(incDeg, 8, 4);
  const raanStr = padNum(raanDeg % 360, 8, 4);
  const argStr = padNum(argPerigeeDeg % 360, 8, 4);
  const maStr = padNum(meanAnomalyDeg % 360, 8, 4);
  const mmStr = padNum(meanMotionRevPerDay, 11, 8);
  const raw2 = `2 ${numStr} ${incStr} ${raanStr} ${eccDigits} ${argStr} ${maStr} ${mmStr}00010`;
  const line2 = raw2 + tleChecksum(raw2);
  return { line1, line2 };
}

function buildFallbackCatalog(): SatelliteTleRecord[] {
  const list: SatelliteTleRecord[] = [];

  // 1. Space Stations (ISS, Tiangong CSS, Hubble)
  const stations: Array<[number, string, number, number, number, number]> = [
    [25544, "ISS (ZARYA)", 51.6416, 120.4, 42.0, 15.4981],
    [48274, "CSS (TIANHE / TIANGONG)", 41.4742, 245.1, 185.0, 15.6012],
    [20580, "HST (HUBBLE)", 28.469, 38.2, 310.0, 15.0938],
  ];
  stations.forEach(([num, name, inc, raan, ma, mm]) => {
    const tle = buildValidTle(num, inc, raan, "0005200", 85.0, ma, mm);
    list.push({ id: String(num), name, group: "stations", ...tle });
  });

  // 2. GPS / Navigation MEO (6 orbital planes × 3 satellites, ~20,200 km, 55° inc)
  for (let p = 0; p < 6; p++) {
    for (let s = 0; s < 3; s++) {
      const idx = p * 3 + s + 1;
      const num = 41000 + idx;
      const tle = buildValidTle(
        num,
        55.2 + (p % 2) * 0.4,
        p * 60 + 15,
        "0045000",
        30 + s * 45,
        s * 120 + p * 22,
        2.0056
      );
      list.push({
        id: String(num),
        name: `GPS BIIR-${idx} (PRN ${padZero(idx, 2)})`,
        group: "gps",
        ...tle,
      });
    }
  }

  // 3. Starlink LEO Shell (250 satellites across 53° / 550 km shell)
  for (let i = 0; i < 250; i++) {
    const plane = i % 25;
    const slot = Math.floor(i / 25);
    const num = 55000 + i;
    const tle = buildValidTle(
      num,
      53.215,
      plane * (360 / 25),
      "0001400",
      90.0,
      slot * 36 + plane * 11,
      15.064
    );
    list.push({
      id: String(num),
      name: `STARLINK-${3100 + i}`,
      group: "starlink",
      ...tle,
    });
  }

  // 4. Geostationary (GEO) Belt (~35,786 km, 0.05° inc)
  for (let i = 0; i < 24; i++) {
    const num = 39000 + i;
    const tle = buildValidTle(
      num,
      0.06 + (i % 3) * 0.04,
      i * 15,
      "0002100",
      45.0,
      i * 15,
      1.0027
    );
    list.push({
      id: String(num),
      name: `GEO-SAT-${padZero(i + 1, 2)}`,
      group: "geo",
      ...tle,
    });
  }

  return list;
}

function parseTleText(
  text: string,
  group: SatelliteGroupId,
  limit: number,
  priorityFilter?: (name: string) => boolean
): SatelliteTleRecord[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: SatelliteTleRecord[] = [];
  for (let i = 0; i + 2 < lines.length; i++) {
    if (lines[i + 1].startsWith("1 ") && lines[i + 2].startsWith("2 ")) {
      const name = lines[i];
      const line1 = lines[i + 1];
      const line2 = lines[i + 2];
      const satNum = line1.slice(2, 7).trim() || `${group}-${i}`;
      parsed.push({ id: `${group}-${satNum}`, name, group, line1, line2 });
      i += 2;
    }
  }

  if (priorityFilter) {
    const prioritized = parsed.filter((p) => priorityFilter(p.name));
    const rest = parsed.filter((p) => !priorityFilter(p.name));
    return [...prioritized, ...rest].slice(0, limit);
  }

  return parsed.slice(0, limit);
}

async function fetchCelesTrakGroup(
  celestrakGroup: string,
  groupId: SatelliteGroupId,
  limit: number,
  priorityFilter?: (name: string) => boolean
): Promise<SatelliteTleRecord[] | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const res = await fetch(
      `https://celestrak.org/NORAD/elements/gp.php?GROUP=${encodeURIComponent(
        celestrakGroup
      )}&FORMAT=tle`,
      {
        headers: { "User-Agent": "paritosh-cosmos-observatory/1.0" },
        next: { revalidate: 3600 },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const text = await res.text();
    const list = parseTleText(text, groupId, limit, priorityFilter);
    return list.length > 0 ? list : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const fallback = buildFallbackCatalog();

  const [stationsLive, gpsLive, starlinkLive, geoLive] = await Promise.all([
    fetchCelesTrakGroup(
      "stations",
      "stations",
      8,
      (name) =>
        /ISS|ZARYA|TIANHE|CSS|TIANGONG|HST|HUBBLE/i.test(name)
    ),
    fetchCelesTrakGroup("gps-ops", "gps", 20),
    fetchCelesTrakGroup("starlink", "starlink", 250),
    fetchCelesTrakGroup("geo", "geo", 24),
  ]);

  const anyLive = Boolean(stationsLive || gpsLive || starlinkLive || geoLive);

  // Also ensure Hubble is always included in Space Stations even if CelesTrak 'stations' omits HST
  const stationsList = stationsLive ?? fallback.filter((s) => s.group === "stations");
  const hasHubble = stationsList.some((s) => /HST|HUBBLE/i.test(s.name));
  if (!hasHubble) {
    const fallbackHubble = fallback.find((s) => /HUBBLE/i.test(s.name));
    if (fallbackHubble) stationsList.push(fallbackHubble);
  }

  const satellites: SatelliteTleRecord[] = [
    ...stationsList,
    ...(gpsLive ?? fallback.filter((s) => s.group === "gps")),
    ...(starlinkLive ?? fallback.filter((s) => s.group === "starlink")),
    ...(geoLive ?? fallback.filter((s) => s.group === "geo")),
  ];

  const payload: SatellitesApiResponse = {
    source: anyLive ? "live" : "fallback",
    fetchedAt: new Date().toISOString(),
    satellites,
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
    },
  });
}
