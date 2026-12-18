import { Suspense } from "react";
import WebsitePostsPage from "@/components/dashboard/WebsitePostsPage";

export const instant = false;

export default function WebsitePostsRoute({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-pages-state">Loading posts...</div>}>
      <WebsitePostsContent params={params} />
    </Suspense>
  );
}

async function WebsitePostsContent({ params }: { params: Promise<{ websiteId: string }> }) {
  const { websiteId } = await params;
  return <WebsitePostsPage key={websiteId} websiteId={websiteId} />;
}
