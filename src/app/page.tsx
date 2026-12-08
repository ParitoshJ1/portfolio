import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { MlAndCodeSection } from "@/components/MlAndCodeSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { ContactFooter } from "@/components/ContactFooter";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-primary">
      <Navbar />
      <main>
        <HeroSection />
        <ProjectsSection />
        <MlAndCodeSection />
        <ExperienceSection />
      </main>
      <ContactFooter />
    </div>
  );
}
