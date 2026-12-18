import type { Metadata } from "next";
import MasterTemplatesPage from "@/components/dashboard/MasterTemplatesPage";

export const metadata: Metadata = { title: "Header templates" };
export const instant = false;

export default function Page() {
  return <MasterTemplatesPage kind="header-templates" />;
}
