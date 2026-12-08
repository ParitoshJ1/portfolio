import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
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
  title: "Paritosh Jain — Mechanical Engineering, Autonomous UAVs & ML",
  description:
    "Portfolio of Paritosh Jain, Mechanical Engineering undergraduate at IIT (BHU) working at the intersection of Aerospace/Drones, Machine Learning, and Astronomy.",
  keywords: [
    "Paritosh Jain",
    "IIT BHU",
    "Mechanical Engineering",
    "Autonomous Drones",
    "UAV",
    "Machine Learning",
    "Astronomy",
    "Aero Modelling Club",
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
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased selection:bg-accent selection:text-[#FAF6F0]">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          storageKey="pj-portfolio-theme"
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
