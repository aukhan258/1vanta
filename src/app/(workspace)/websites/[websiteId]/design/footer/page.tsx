import type { Metadata } from "next";
import WebsiteDesignPage from "@/components/dashboard/WebsiteDesignPage";

export const metadata: Metadata = { title: "Website footer" };
export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  const { websiteId } = await params;
  return <WebsiteDesignPage section="footer" websiteId={websiteId} />;
}
