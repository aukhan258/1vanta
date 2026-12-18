import { Suspense } from "react";
import WebsitePagesPage from "@/components/dashboard/WebsitePagesPage";

export const instant = false;

export default function WebsitePagesRoute({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-detail-state">Loading website pages...</div>}>
      <WebsitePagesContent params={params} />
    </Suspense>
  );
}

async function WebsitePagesContent({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  const { websiteId } = await params;
  return <WebsitePagesPage key={websiteId} websiteId={websiteId} />;
}
