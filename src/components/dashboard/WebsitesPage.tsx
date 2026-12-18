"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, Globe, LoaderCircle, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import AuthGuard from "@/components/dashboard/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  getWebsiteCreationStatus,
  getWebsites,
  type Website,
} from "@/lib/auth-api";
import { useAppSelector } from "@/store/hooks";

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function WebsiteSquarePreview({ url, name }: { url: string; name: string }) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className="website-square-preview"
      style={{
        width: 52,
        height: 52,
        borderRadius: 10,
        overflow: "hidden",
        position: "relative",
        flexShrink: 0,
        border: "1px solid #e2e8f0",
        backgroundColor: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {hasError ? (
        <Globe size={20} color="#64748b" aria-hidden="true" />
      ) : (
        <iframe
          title={`${name} preview`}
          src={url}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          onError={() => setHasError(true)}
          style={{
            width: 520,
            height: 520,
            transform: "scale(0.1)",
            transformOrigin: "top left",
            border: 0,
            pointerEvents: "none",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        />
      )}
    </div>
  );
}

function WebsitesContent() {
  const isAdmin = useAppSelector(
    (state) => state.users.currentUser?.role.name === "admin",
  );
  const [websites, setWebsites] = useState<Website[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusErrors, setStatusErrors] = useState<Record<string, string>>({});
  const [currentTime, setCurrentTime] = useState(0);
  const statusRetryAt = useRef(new Map<string, number>());

  useEffect(() => {
    if (!websites.some((website) => website.creationStatus === "creating")) return;

    const timer = window.setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);

      websites.forEach((website) => {
        if (website.creationStatus !== "creating" || !website.creationEndsAt) return;
        const endsAt = Date.parse(website.creationEndsAt);
        if (!Number.isFinite(endsAt) || endsAt > now) return;

        const retryAt = statusRetryAt.current.get(website.id) ?? 0;
        if (retryAt > now) return;
        statusRetryAt.current.set(website.id, Number.POSITIVE_INFINITY);

        void getWebsiteCreationStatus(website.id)
          .then((status) => {
            setWebsites((current) =>
              current.map((item) =>
                item.id === website.id
                  ? {
                      ...item,
                      creationStatus: status.status,
                      ...(status.endsAt ? { creationEndsAt: status.endsAt } : {}),
                    }
                  : item,
              ),
            );
            setStatusErrors((current) => {
              const next = { ...current };
              delete next[website.id];
              return next;
            });
            statusRetryAt.current.delete(website.id);
          })
          .catch((statusError: unknown) => {
            statusRetryAt.current.set(website.id, Date.now() + 15_000);
            setStatusErrors((current) => ({
              ...current,
              [website.id]:
                statusError instanceof Error
                  ? statusError.message
                  : "Could not refresh the website status.",
            }));
          });
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [websites]);

  useEffect(() => {
    let active = true;
    getWebsites()
      .then((loadedWebsites) => {
        if (active) setWebsites(loadedWebsites);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load websites. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function reloadWebsites() {
    setIsLoading(true);
    setError(null);
    try {
      setWebsites(await getWebsites());
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load websites. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="dashboard-page websites-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> WEBSITE DIRECTORY</div>
          <h1>Websites</h1>
          <p>Keep your organization&apos;s websites together in one place.</p>
        </div>
        {isAdmin && (
          <Link
            className="primary-button heading-action"
            href="/websites/new"
          >
            <Plus size={17} />
            Add website
          </Link>
        )}
      </div>

      {error ? (
        <section className="content-card website-state" role="status">
          <p>{error}</p>
          <button className="secondary-button" onClick={() => void reloadWebsites()} type="button">
            Try again
          </button>
        </section>
      ) : isLoading ? (
        <section className="content-card website-state" role="status">Loading websites...</section>
      ) : websites.length === 0 ? (
        <section className="content-card website-state">
          <span className="website-empty-icon"><Globe size={22} /></span>
          <h2>No websites yet</h2>
          <p>{isAdmin ? "Add your first website to get started." : "Websites shared with you will appear here."}</p>
        </section>
      ) : (
        <section
          className="content-card website-table-wrapper"
          aria-label="Websites"
          style={{ padding: 0, overflowX: "auto" }}
        >
          <table
            className="website-table"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid #e2e8f0",
                  backgroundColor: "#f8fafc",
                  color: "#475569",
                  fontSize: "0.78rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                <th style={{ padding: "14px 16px 14px 24px", width: 80 }}>Preview</th>
                <th style={{ padding: "14px 16px" }}>Website</th>
                <th style={{ padding: "14px 16px" }}>Category</th>
                <th style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>Status</th>
                <th style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>Added</th>
                <th style={{ padding: "14px 24px 14px 16px", textAlign: "right", width: 170 }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {websites.map((website) => (
                <tr
                  className="website-row"
                  key={website.id}
                  style={{
                    borderBottom: "1px solid #f1f5f9",
                    verticalAlign: "middle",
                  }}
                >
                  <td style={{ padding: "14px 16px 14px 24px" }}>
                    <WebsiteSquarePreview name={website.name} url={website.url} />
                  </td>
                  <td style={{ padding: "14px 16px", fontWeight: 600 }}>
                    <Link
                      className="website-name-link"
                      href={`/websites/${encodeURIComponent(website.id)}`}
                    >
                      {website.name}
                    </Link>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    {website.category ?? "—"}
                  </td>
                  <td style={{ padding: "14px 16px", minWidth: 140 }}>
                    {website.creationStatus === "creating" ? (
                      <div className="website-creation-status" role="status">
                        <span className="website-creation-label">
                          <LoaderCircle aria-hidden="true" className="website-creation-spinner" size={15} />
                          Creating
                        </span>
                        {website.creationEndsAt ? (
                          <span className="website-creation-countdown">
                            {currentTime > 0
                              ? formatCountdown(
                                  Math.max(
                                    0,
                                    Math.ceil(
                                      (Date.parse(website.creationEndsAt) -
                                        currentTime) /
                                        1000,
                                    ),
                                  ),
                                )
                              : "--:--"}{" "}
                            remaining
                          </span>
                        ) : (
                          <span className="website-creation-countdown">Waiting for status</span>
                        )}
                        {statusErrors[website.id] && (
                          <span className="website-creation-error" title={statusErrors[website.id]}>
                            Status refresh failed; retrying.
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="website-ready-status">
                        <CheckCircle2 aria-hidden="true" size={15} />
                        Ready
                      </span>
                    )}
                  </td>

                  <td
                    style={{
                      padding: "14px 16px",
                      color: "#64748b",
                      fontSize: "0.9rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {website.createdAt
                      ? new Date(website.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "—"}
                  </td>
                  <td style={{ padding: "14px 24px 14px 16px", textAlign: "right" }}>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      {isAdmin && (
                        <Link
                          aria-label={`Edit ${website.name}`}
                          title="Edit website"
                          className="preview-button"
                          href={`/websites/${encodeURIComponent(website.id)}/edit`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 34,
                            height: 34,
                            borderRadius: 8,
                            border: "1px solid #e2e8f0",
                            color: "#334155",
                            backgroundColor: "#ffffff",
                          }}
                        >
                          <Pencil size={15} />
                        </Link>
                      )}
                      <a
                        aria-label={`Preview ${website.name}`}
                        title="Preview website"
                        className="preview-button"
                        href={website.url}
                        rel="noreferrer"
                        target="_blank"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 34,
                          height: 34,
                          borderRadius: 8,
                          border: "1px solid #e2e8f0",
                          color: "#334155",
                          backgroundColor: "#ffffff",
                        }}
                      >
                        <Eye size={16} />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

export default function WebsitesPage() {
  return (
    <AuthGuard>
      <DashboardShell><WebsitesContent /></DashboardShell>
    </AuthGuard>
  );
}