"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import AuthGuard from "@/components/dashboard/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getUsers } from "@/lib/auth-api";
import { restoreUsers } from "@/store/usersSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

function getUserLoadErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Could not load workspace users. Please try again.";
}

function UsersContent() {
  const { items: users, currentUser } = useAppSelector((state) => state.users);
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const expectedRole = currentUser?.role.name === "owner" ? "admin" : "team_member";

  const fetchUsers = useCallback(async () => {
    dispatch(restoreUsers(await getUsers(expectedRole)));
  }, [dispatch, expectedRole]);

  useEffect(() => {
    let active = true;
    void fetchUsers()
      .catch((loadError: unknown) => {
        if (active) setError(getUserLoadErrorMessage(loadError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchUsers]);

  const visibleUsers = useMemo(
    () =>
      users.filter((user) =>
        currentUser?.role.name === "owner"
          ? user.role.name === "admin"
          : user.role.name === "team_member",
      ),
    [currentUser?.role.name, users],
  );
  const filteredUsers = useMemo(
    () =>
      visibleUsers.filter((user) =>
        `${user.firstName} ${user.lastName} ${user.email} ${user.role.name}`
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
      ),
    [search, visibleUsers],
  );
  const isOwner = currentUser?.role.name === "owner";
  const pageTitle = isOwner ? "Administrators" : "Your team";
  const pageDescription = isOwner
    ? "Manage the administrators in your workspace."
    : "View the team members assigned to your account.";

  return (
    <div className="dashboard-page people-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> {isOwner ? "WORKSPACE ADMINS" : "YOUR TEAM"}</div>
          <h1>People</h1>
          <p>{pageDescription}</p>
        </div>
      </div>

      <section className="people-summary-grid">
        <article className="people-summary-card">
          <span className={`people-summary-icon ${isOwner ? "people-summary-admin" : "people-summary-team"}`}>
            {isOwner ? <ShieldCheck size={17} /> : <Users size={17} />}
          </span>
          <span className="people-summary-label">{isOwner ? "Administrators" : "Team members"}</span>
          <strong>{isLoading ? "—" : visibleUsers.length}</strong>
          <small>{isOwner ? "Workspace administrators" : "Members assigned to your team"}</small>
        </article>
      </section>

      <section className="content-card people-table-card">
        <div className="people-table-heading">
          <div><span className="card-kicker">{isOwner ? "ADMIN DIRECTORY" : "TEAM DIRECTORY"}</span><h2>{pageTitle} <span className="table-count">{isLoading ? "…" : visibleUsers.length}</span></h2></div>
          <label className="people-search"><Search size={16} /><input aria-label="Search users" onChange={(event) => setSearch(event.target.value)} placeholder="Search people..." value={search} /></label>
        </div>
        {error ? (
          <div className="people-load-state" role="status">
            <p>{error}</p>
            <button
              className="secondary-button"
              onClick={() => {
                setIsLoading(true);
                setError(null);
                void fetchUsers()
                  .catch((loadError: unknown) => {
                    setError(getUserLoadErrorMessage(loadError));
                  })
                  .finally(() => setIsLoading(false));
              }}
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="people-table-scroll">
              <table className="people-table">
                <thead><tr><th>USER <ArrowDownUp size={12} /></th><th>DATE JOINED</th></tr></thead>
                <tbody>
                  {isLoading ? (
                    <tr><td className="empty-table" colSpan={2}>Loading workspace users...</td></tr>
                  ) : filteredUsers.map((user, index) => (
                    <tr key={user.id}>
                      <td><div className="table-person"><span className={`table-avatar table-avatar-${index % 4}`}>{user.firstName[0]}{user.lastName[0]}</span><span><strong>{user.firstName} {user.lastName}</strong><small>{user.email}</small></span></div></td>
                      <td className="table-date">{user.createdAt ? new Date(`${user.createdAt.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
                    </tr>
                  ))}
                  {!isLoading && filteredUsers.length === 0 && <tr><td className="empty-table" colSpan={2}>{search ? "No users match that search." : `No ${isOwner ? "administrators" : "team members"} were returned.`}</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing <strong>{filteredUsers.length}</strong> of <strong>{visibleUsers.length}</strong> {isOwner ? "administrators" : "team members"}</span><span>{isOwner ? "Workspace administrators" : "Your assigned team"}</span></div>
          </>
        )}
      </section>
    </div>
  );
}

export default function UsersPage() {
  return (
    <AuthGuard allowedRoles={["owner", "admin"]}>
      <DashboardShell><UsersContent /></DashboardShell>
    </AuthGuard>
  );
}
