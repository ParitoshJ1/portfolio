import type { Metadata } from "next";
import { CosmosExperience } from "@/components/cosmos/CosmosExperience";

export const metadata: Metadata = {
  title: "Cosmos Observatory ✦ — Paritosh Jain",
  description:
    "Interactive 3D astronomy playground featuring a Gargantua-style Black Hole, an 18,000-star Logarithmic Spiral Galaxy, and an interactive Planetary System.",
};

export default function CosmosPage() {
  return <CosmosExperience />;
}
