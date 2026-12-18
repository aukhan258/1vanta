import type { Metadata } from "next";
import WebsitesPage from "@/components/dashboard/WebsitesPage";

export const metadata: Metadata = {
  title: "Websites",
};

export const instant = false;

export default function Page() {
  return <WebsitesPage />;
}
