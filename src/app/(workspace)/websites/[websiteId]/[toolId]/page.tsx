import { notFound } from "next/navigation";
import WebsiteToolsPage, {
  type WebsiteToolId,
} from "@/components/dashboard/WebsiteToolsPage";

const websiteTools: WebsiteToolId[] = [
  "sitemap",
  "dns",
  "llms-txt",
  "analytics",
  "search-console",
];

function isWebsiteToolId(value: string): value is WebsiteToolId {
  return websiteTools.some((tool) => tool === value);
}

export const instant = false;

export default async function WebsiteToolRoute({
  params,
}: {
  params: Promise<{ websiteId: string; toolId: string }>;
}) {
  const { websiteId, toolId } = await params;
  if (!isWebsiteToolId(toolId)) notFound();

  return (
    <WebsiteToolsPage
      key={`${websiteId}:${toolId}`}
      websiteId={websiteId}
      toolId={toolId}
    />
  );
}
