import { Suspense } from "react";
import WebsiteMediaPage from "@/components/dashboard/WebsiteMediaPage";

export const instant = false;

export default function WebsiteMediaRoute({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-media-state">Loading media library...</div>}>
      <WebsiteMediaContent params={params} />
    </Suspense>
  );
}

async function WebsiteMediaContent({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  const { websiteId } = await params;
  return <WebsiteMediaPage key={websiteId} websiteId={websiteId} />;
}
