# How to Update Your Portfolio & Cosmos Observatory

1. **Edit `src/data/portfolio.ts`** — all personal info, social links (`ParitoshJ1`, `PowerHouse_pj`), projects, technical briefs, and counters live here.
2. **Hardware / Lab Projects Without GitHub**: Leave `githubUrl` omitted (`undefined`) to hide the GitHub button automatically and display the **Technical Brief** slide-over drawer.
3. **Add Your Resume PDF**: Drop your file at `public/resume.pdf` (Navbar & Hero buttons already point to `/resume.pdf`).
4. **Add Profile & Project Photos**: Drop images into `public/images/` and set `profileImage`, `image`, or `technicalBrief.gallery` paths in `src/data/portfolio.ts`.
5. **GitHub Auto-Fetch**: The `ML & Code` bento auto-fetches your latest public repos from `https://api.github.com/users/ParitoshJ1/repos` (cached 1h server-side) with automatic fallback data.
6. **Update ML & LeetCode Counters**: Edit `problemsSolved`, `currentDay`, and `currentTopic` under `portfolioData.mlAndCode`.
7. **Live NASA Feeds (`/cosmos`)**: Works out-of-the-box via `DEMO_KEY` in `src/app/api/nasa/route.ts`; optionally add `NASA_API_KEY=...` in `.env.local` or Vercel Environment Variables for higher rate limits.
8. **Edit `/cosmos` Archive & Landmarks**: Update `src/data/cosmos.ts` to add notes, equations, papers, or deep-space targets.
9. **Preview Locally**: Run `npm run dev` and open `http://localhost:3000` and `http://localhost:3000/cosmos`.
10. **Verify Before Deploying**: Run `npm run build` to confirm zero TypeScript, SSR, or Three.js bundling errors.
