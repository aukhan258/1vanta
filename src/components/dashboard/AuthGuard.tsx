"use client";

import { useEffect, type ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import type { UserRoleName } from "@/types/user";
import { useAppSelector } from "@/store/hooks";

export default function AuthGuard({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: UserRoleName[];
}) {
  const router = useRouter();
  const { status, currentUser } = useAppSelector((state) => state.users);

  useEffect(() => {
    if (status === "ready" && !currentUser) router.replace("/login");
  }, [router, status, currentUser]);

  if (status === "loading" || !currentUser) {
    return <div className="auth-loading" aria-label="Checking your access" />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role.name)) {
    return (
      <main className="access-denied">
        <div className="access-denied-card">
          <span className="form-icon"><ShieldCheck size={22} /></span>
          <span className="eyebrow">ROLE RESTRICTED</span>
          <h1>This area isn&apos;t available for your role.</h1>
          <p>Your account doesn&apos;t have permission to view this section.</p>
          <a className="primary-button" href="/dashboard">Back to dashboard</a>
        </div>
      </main>
    );
  }

  return children;
}
