import { Suspense } from "react";
import WebsitePostEditorPage from "@/components/dashboard/WebsitePostEditorPage";

export const instant = false;

export default function NewWebsitePostRoute({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-pages-state">Loading editor...</div>}>
      <NewWebsitePostContent params={params} />
    </Suspense>
  );
}

async function NewWebsitePostContent({ params }: { params: Promise<{ websiteId: string }> }) {
  const { websiteId } = await params;
  return <WebsitePostEditorPage key={websiteId} websiteId={websiteId} />;
}
