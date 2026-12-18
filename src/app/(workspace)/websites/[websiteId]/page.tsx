import { Suspense } from "react";
import WebsiteOverviewPage from "@/components/dashboard/WebsiteOverviewPage";

export const instant = false;

export default function WebsiteOverviewRoute({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-detail-state">Loading website...</div>}>
      <WebsiteOverviewContent params={params} />
    </Suspense>
  );
}

async function WebsiteOverviewContent({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  const { websiteId } = await params;
  return <WebsiteOverviewPage key={websiteId} websiteId={websiteId} />;
}
