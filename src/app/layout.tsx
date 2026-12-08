import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Paritosh Jain — Deep-Space Observatory · Mechanical Engineering, UAVs & ML",
  description:
    "Portfolio & interactive 3D Cosmos Observatory of Paritosh Jain, Mechanical Engineering undergraduate at IIT (BHU) working at the intersection of Aerospace/Drones, Machine Learning, and Astronomy.",
  keywords: [
    "Paritosh Jain",
    "IIT BHU",
    "Mechanical Engineering",
    "Autonomous Drones",
    "UAV",
    "Machine Learning",
    "Astronomy",
    "Cosmos",
    "Three.js",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-background text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
