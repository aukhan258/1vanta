import { Suspense } from "react";
import WebsitePostEditorPage from "@/components/dashboard/WebsitePostEditorPage";

export const instant = false;

export default function WebsitePostEditRoute({
  params,
}: {
  params: Promise<{ websiteId: string; postId: string }>;
}) {
  return (
    <Suspense fallback={<div className="website-pages-state">Loading editor...</div>}>
      <WebsitePostEditContent params={params} />
    </Suspense>
  );
}

async function WebsitePostEditContent({
  params,
}: {
  params: Promise<{ websiteId: string; postId: string }>;
}) {
  const { websiteId, postId } = await params;
  return <WebsitePostEditorPage key={`${websiteId}:${postId}`} postId={postId} websiteId={websiteId} />;
}
