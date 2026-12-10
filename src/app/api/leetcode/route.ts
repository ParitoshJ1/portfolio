import { NextResponse } from "next/server";

export interface LeetCodeStatsResponse {
  available: boolean;
  username: string;
  profileUrl: string;
  totalSolved?: number;
  easy?: number;
  medium?: number;
  hard?: number;
  ranking?: number | null;
  error?: string;
}

const USERNAME = "PowerHouse_pj";
const PROFILE_URL = `https://leetcode.com/u/${USERNAME}/`;

const LEETCODE_QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

export async function GET() {
  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
        "User-Agent": "Mozilla/5.0 (compatible; ParitoshPortfolio/1.0)",
      },
      body: JSON.stringify({
        query: LEETCODE_QUERY,
        variables: { username: USERNAME },
      }),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json<LeetCodeStatsResponse>({
        available: false,
        username: USERNAME,
        profileUrl: PROFILE_URL,
        error: "Live LeetCode stats temporarily unavailable",
      });
    }

    const json = await res.json();
    const user = json?.data?.matchedUser;
    const stats: Array<{ difficulty: string; count: number }> | undefined =
      user?.submitStatsGlobal?.acSubmissionNum;

    if (!user || !Array.isArray(stats)) {
      return NextResponse.json<LeetCodeStatsResponse>({
        available: false,
        username: USERNAME,
        profileUrl: PROFILE_URL,
        error: "Live LeetCode stats temporarily unavailable",
      });
    }

    const findCount = (diff: string) =>
      Number(stats.find((s) => s.difficulty === diff)?.count ?? 0);

    const totalSolved = findCount("All");
    const easy = findCount("Easy");
    const medium = findCount("Medium");
    const hard = findCount("Hard");
    const ranking =
      typeof user?.profile?.ranking === "number" ? user.profile.ranking : null;

    const payload: LeetCodeStatsResponse = {
      available: true,
      username: USERNAME,
      profileUrl: PROFILE_URL,
      totalSolved,
      easy,
      medium,
      hard,
      ranking,
    };

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  } catch {
    return NextResponse.json<LeetCodeStatsResponse>({
      available: false,
      username: USERNAME,
      profileUrl: PROFILE_URL,
      error: "Live LeetCode stats temporarily unavailable",
    });
  }
}
