import { Suspense } from "react";
import WebsitePageBuilderPage from "@/components/dashboard/WebsitePageBuilderPage";

export const instant = false;

export default function WebsitePageBuilderRoute({
  params,
}: {
  params: Promise<{ websiteId: string; pageId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-pages-state">Loading page builder...</div>}>
      <WebsitePageBuilderContent params={params} />
    </Suspense>
  );
}

async function WebsitePageBuilderContent({
  params,
}: {
  params: Promise<{ websiteId: string; pageId: string }>;
}) {
  const { websiteId, pageId } = await params;
  return (
    <WebsitePageBuilderPage
      key={`${websiteId}:${pageId}`}
      pageId={pageId}
      websiteId={websiteId}
    />
  );
}
