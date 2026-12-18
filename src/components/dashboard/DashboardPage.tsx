"use client";

import AuthGuard from "@/components/dashboard/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardShell>
        <DashboardOverview />
      </DashboardShell>
    </AuthGuard>
  );
}
