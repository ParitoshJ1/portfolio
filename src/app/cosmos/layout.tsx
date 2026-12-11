import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cosmos Observatory ✦ — Paritosh Jain",
  description:
    "Explorable multi-scale 3D universe with GLSL raymarched Black Hole + live time dilation, SGP4 live Earth satellites, WASD free-flight, Milky Way <-> Andromeda wormholes, Exoplanet Transit Lab, live NASA feeds, and 2026 Frontier Research Hub.",
};

export default function CosmosLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className="min-h-screen bg-[#020308] text-[#F1F5F9]"
      style={
        {
          "--font-cosmos-serif": "'Cormorant Garamond', Georgia, serif",
          "--font-cosmos-sans": "'Plus Jakarta Sans', 'Space Grotesk', sans-serif",
          fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
        } as React.CSSProperties
      }
    >
      {/* Standard Google Fonts stylesheet link */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      {children}
    </div>
  );
}
