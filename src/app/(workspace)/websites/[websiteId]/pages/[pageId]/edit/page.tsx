import { Suspense } from "react";
import WebsitePageEditPage from "@/components/dashboard/WebsitePageEditPage";

export const instant = false;

export default function WebsitePageEditRoute({
  params,
}: {
  params: Promise<{ websiteId: string; pageId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-pages-state">Loading page editor...</div>}>
      <WebsitePageEditContent params={params} />
    </Suspense>
  );
}

async function WebsitePageEditContent({
  params,
}: {
  params: Promise<{ websiteId: string; pageId: string }>;
}) {
  const { websiteId, pageId } = await params;
  return (
    <WebsitePageEditPage
      key={`${websiteId}:${pageId}`}
      pageId={pageId}
      websiteId={websiteId}
    />
  );
}
