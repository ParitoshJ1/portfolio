import { DeepSpaceBackgroundClient } from "@/components/DeepSpaceBackgroundClient";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { MlAndCodeSection } from "@/components/MlAndCodeSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { ContactFooter } from "@/components/ContactFooter";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background text-primary">
      {/* Persistent Dynamic Scroll-Linked 3D Space Background */}
      <DeepSpaceBackgroundClient />

      {/* Crisp Glassmorphic Observatory Content Layer */}
      <div className="relative z-10">
        <Navbar />
        <main>
          <HeroSection />
          <ProjectsSection />
          <MlAndCodeSection />
          <ExperienceSection />
        </main>
        <ContactFooter />
      </div>
    </div>
  );
}
