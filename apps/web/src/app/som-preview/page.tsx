import type { Metadata } from "next";

import SomInspiredPreview from "@/components/landing/SomInspiredPreview";
import { getFeaturedProjects } from "@/sanity/data/projects";

export const metadata: Metadata = {
  title: "Website Concept Preview",
  description: "An experimental ECAD Architects homepage concept.",
  robots: { index: false, follow: false },
};

export default async function SomPreviewPage() {
  const projects = await getFeaturedProjects();
  return <SomInspiredPreview projects={projects} />;
}
