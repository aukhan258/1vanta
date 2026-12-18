import WebsiteFormPage from "@/components/dashboard/WebsiteFormPage";

export default async function EditWebsitePage({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  const { websiteId } = await params;
  return <WebsiteFormPage mode="edit" websiteId={websiteId} />;
}
