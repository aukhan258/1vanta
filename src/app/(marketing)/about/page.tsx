import type { Metadata } from "next";
import AboutPage from "@/components/marketing/AboutPage";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about 1Vanta's vision for a connected, multi-tenant website-building workspace.",
};

export default function Page() {
  return <AboutPage />;
}
