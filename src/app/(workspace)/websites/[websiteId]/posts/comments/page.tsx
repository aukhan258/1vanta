import { Suspense } from "react";
import WebsitePostCommentsPage from "@/components/dashboard/WebsitePostCommentsPage";

export const instant = false;

export default function WebsitePostCommentsRoute({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-pages-state">Loading comments...</div>}>
      <WebsitePostCommentsContent params={params} />
    </Suspense>
  );
}

async function WebsitePostCommentsContent({ params }: { params: Promise<{ websiteId: string }> }) {
  const { websiteId } = await params;
  return <WebsitePostCommentsPage key={websiteId} websiteId={websiteId} />;
}
