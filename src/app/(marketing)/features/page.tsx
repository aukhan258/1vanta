import type { Metadata } from "next";
import FeaturesPage from "@/components/marketing/FeaturesPage";

export const metadata: Metadata = {
  title: "Features",
  description: "Explore 1Vanta's AI website builder, multi-site management, templates, custom code, SEO, and team features.",
};

export default function Page() {
  return <FeaturesPage />;
}
