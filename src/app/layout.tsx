import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "Paritosh Jain — Deep-Space Observatory · Mechanical Engineering, UAVs & ML",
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
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-primary antialiased">{children}</body>
    </html>
  );
}
