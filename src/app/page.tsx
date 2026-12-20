import { DeepSpaceBackgroundClient } from "@/components/DeepSpaceBackgroundClient";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ControlLabSection } from "@/components/ControlLabSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { MlAndCodeSection } from "@/components/MlAndCodeSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { ContactFooter } from "@/components/ContactFooter";
import { fetchGitHubRepos } from "@/lib/github";

export default async function Home() {
  const { repos, source } = await fetchGitHubRepos();

  return (
    <div className="relative min-h-screen bg-background text-primary">
      {/* Photorealistic Deep-Field 3D Space Canvas */}
      <DeepSpaceBackgroundClient />

      {/* Crisp Mission-Telemetry Obsidian Glass Layer */}
      <div className="relative z-10">
        <Navbar />
        <main>
          <HeroSection />
          <ControlLabSection />
          <ProjectsSection />
          <MlAndCodeSection repos={repos} repoSource={source} />
          <ExperienceSection />
        </main>
        <ContactFooter />
      </div>
    </div>
  );
}
