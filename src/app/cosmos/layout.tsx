import type { Metadata } from "next";
import { Cormorant_Garamond, Syne, JetBrains_Mono } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cosmos Observatory ✦ — Paritosh Jain",
  description:
    "Interactive 3D relativistic Black Hole Lab, navigable 7-target Deep-Space Landmark Map, live NASA APOD & NeoWs telemetry, JWST/Hubble/EHT gallery, and Cosmic Archive.",
};

export default function CosmosLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${cormorant.variable} ${syne.variable} ${jetbrainsMono.variable} min-h-screen bg-[#020308] text-[#F1F5F9]`}
    >
      {children}
    </div>
  );
}
