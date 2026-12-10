import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cosmos Observatory ✦ — Paritosh Jain",
  description:
    "Interactive multi-scale 3D universe (Orbital, Solar System, Local Stars, Milky Way), Exoplanet Transit Photometry Lab, live NASA APOD & NeoWs telemetry, JWST/Hubble/EHT gallery, and Cosmic Archive.",
};

export default function CosmosLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#020308] text-[#F1F5F9]">
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Syne:wght@500;600;700&display=swap"
        rel="stylesheet"
      />
      {children}
    </div>
  );
}
