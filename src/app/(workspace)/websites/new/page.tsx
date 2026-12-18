import AuthGuard from "@/components/dashboard/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import WebsiteFormPage from "@/components/dashboard/WebsiteFormPage";

export default function NewWebsitePage() {
  return (
    <AuthGuard>
      <DashboardShell>
        <WebsiteFormPage mode="create" />
      </DashboardShell>
    </AuthGuard>
  );
}
