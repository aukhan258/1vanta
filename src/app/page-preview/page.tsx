import { Suspense } from "react";
import WebsitePagePreviewTab from "@/components/dashboard/WebsitePagePreviewTab";

export const instant = false;

export default async function WebsitePagePreviewRoute({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <Suspense fallback={<main className="website-page-preview-tab">Loading page preview...</main>}>
      <WebsitePagePreviewTab token={token ?? ""} />
    </Suspense>
  );
}
