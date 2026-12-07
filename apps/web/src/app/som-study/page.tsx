import type { Metadata } from "next";

import SomInspiredHome from "@/components/prototypes/SomInspiredHome";
import { getFeaturedProjects } from "@/sanity/data/projects";

export const metadata: Metadata = {
  title: "ECAD — Design Study",
  description: "An experimental ECAD Architects homepage concept.",
  robots: { index: false, follow: false },
};

export default async function SomInspiredStudyPage() {
  const projects = await getFeaturedProjects();
  return <SomInspiredHome projects={projects} />;
}
