# How to Update Your Portfolio

1. **Open `src/data/portfolio.ts`** — every text field, link, project, and counter lives in this single file.
2. **Replace your personal links**: Search for `// TODO: replace with your link` and paste your real Email, GitHub, LinkedIn, LeetCode, and Instagram URLs.
3. **Add your Resume PDF**: Drop your file at `public/resume.pdf` (the Navbar and Hero `Resume` buttons already point to `/resume.pdf`).
4. **Add your Profile Photo**: Drop your photo at `public/images/profile.jpg`, then set `profileImage: "/images/profile.jpg"` inside `portfolioData.personal`.
5. **Add Project Photos**: Drop screenshots into `public/images/` (e.g., `uav.jpg`) and set `image: "/images/uav.jpg"` on that project—leave `image: ""` to keep the blueprint SVG placeholder.
6. **Update 100 Days of ML**: Edit `currentDay` (0–100) and `currentTopic` under `portfolioData.mlAndCode.hundredDaysOfMl`.
7. **Update LeetCode Counters**: Edit `problemsSolved` and `languages` under `portfolioData.mlAndCode.leetcode`.
8. **Add a New Project**: Duplicate any object inside `portfolioData.projects`, give it a unique `id`, and set its `category` and `placeholderType` (`"uav" | "fluid" | "astronomy" | "glider"`).
9. **Preview Locally**: Run `npm run dev` and open `http://localhost:3000`.
10. **Verify Before Deploying**: Run `npm run build` to confirm zero TypeScript or bundling errors.
