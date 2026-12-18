import AuthGuard from "@/components/dashboard/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const instant = false;

export default function WebsiteLayout({
  children,
}: LayoutProps<"/websites/[websiteId]">) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}
