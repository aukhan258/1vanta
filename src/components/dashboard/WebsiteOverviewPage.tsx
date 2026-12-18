"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  FileText,
  Globe,
  LoaderCircle,
  Palette,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  addWebsiteDomain,
  deleteWebsiteDomain,
  getWebsiteById,
  getWebsiteDomain,
  getWebsiteDomains,
  getWebsitePages,
  getWebsiteSearchConsoleStatus,
  setWebsitePrimaryDomain,
  verifyWebsiteDomainRecord,
  type Website,
  type WebsiteDomainConnection,
  type WebsiteDomainRecord,
  type WebsitePage,
  type WebsiteSearchConsoleStatus,
} from "@/lib/auth-api";
import GoogleOAuthConnectButton from "@/components/dashboard/GoogleOAuthConnectButton";
import { useAppSelector } from "@/store/hooks";

function normalizeRootDomain(domain: string) {
  return domain.trim().toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
}

function domainStatusLabel(status: string) {
  return (status === "connected" ? "active" : status)
    .replace(/^ssl_/, "")
    .replaceAll("_", " ");
}

export default function WebsiteOverviewPage({
  websiteId,
}: {
  websiteId: string;
}) {
  const searchParams = useSearchParams();
  const isAdmin = useAppSelector(
    (state) => state.users.currentUser?.role.name === "admin",
  );
  const [website, setWebsite] = useState<Website | null>(null);
  const [pages, setPages] = useState<WebsitePage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isAddDomainOpen, setIsAddDomainOpen] = useState(false);
  const [domainConnection, setDomainConnection] =
    useState<WebsiteDomainConnection | null>(null);
  const [websiteDomains, setWebsiteDomains] = useState<WebsiteDomainRecord[]>([]);
  const [domainServerIp, setDomainServerIp] = useState<string | null>(null);
  const [domainName, setDomainName] = useState("");
  const [domainError, setDomainError] = useState<string | null>(null);
  const [domainFeedback, setDomainFeedback] = useState<string | null>(null);
  const [isDomainWorking, setIsDomainWorking] = useState(false);
  const [searchConsoleStatus, setSearchConsoleStatus] =
    useState<WebsiteSearchConsoleStatus | null>(null);
  const [searchConsoleFeedback, setSearchConsoleFeedback] = useState<
    string | null
  >(null);
  const searchConsoleCallbackResult = searchParams.get("search_console");

  useEffect(() => {
    let active = true;

    Promise.all([
      getWebsiteById(websiteId),
      getWebsitePages(websiteId),
      getWebsiteSearchConsoleStatus(websiteId),
      getWebsiteDomain(websiteId),
      getWebsiteDomains(websiteId),
    ])
      .then(([loadedWebsite, loadedPages, loadedSearchConsoleStatus, loadedDomain, loadedDomains]) => {
        if (!active) return;
        setWebsite(loadedWebsite);
        setPages(loadedPages);
        setSearchConsoleStatus(loadedSearchConsoleStatus);
        setDomainConnection(loadedDomain.connection);
        setWebsiteDomains(loadedDomains.domains);
        setDomainServerIp(loadedDomains.server_ip);
        setDomainName(
          loadedDomains.domains.find((domain) =>
            ["pending", "pending_activation", "validation_required", "verification_in_progress"].includes(domain.connection_status),
          )?.domain ??
            loadedDomains.domains.find((domain) => domain.is_primary)?.domain ??
            loadedDomain.connection.pending_domain ??
            loadedDomain.connection.domain ??
            loadedDomain.connection.validated_domain ??
            "",
        );
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this website.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, websiteId]);

  useEffect(() => {
    let active = true;
    const refreshDomain = async () => {
      try {
        const [legacyResult, domainsResult] = await Promise.all([
          getWebsiteDomain(websiteId),
          getWebsiteDomains(websiteId),
        ]);
        if (active) {
          setDomainConnection(legacyResult.connection);
          setWebsiteDomains(domainsResult.domains);
          setDomainServerIp(domainsResult.server_ip);
        }
      } catch (refreshError: unknown) {
        console.error("Could not refresh the website domain status.", refreshError);
      }
    };
    const intervalId = window.setInterval(() => void refreshDomain(), 30000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [websiteId]);

  function retryLoading() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function submitDomainConnection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsDomainWorking(true);
    setDomainError(null);
    setDomainFeedback(null);
    try {
      const result = await addWebsiteDomain(
        websiteId,
        domainName.trim(),
        "NAMESERVER",
      );
      setWebsiteDomains((domains) => [
        ...domains.filter((domain) => domain.id !== result.domain.id),
        result.domain,
      ]);
      setDomainServerIp(result.server_ip);
      window.dispatchEvent(new Event("website-domain-connection-changed"));
      setDomainFeedback(result.message);
    } catch (connectError: unknown) {
      setDomainError(
        connectError instanceof Error
          ? connectError.message
          : "Could not start the domain connection.",
      );
    } finally {
      setIsDomainWorking(false);
    }
  }

  async function verifyDomainConnection(domain: WebsiteDomainRecord) {
    setIsDomainWorking(true);
    setDomainError(null);
    setDomainFeedback(null);
    try {
      const result = await verifyWebsiteDomainRecord(websiteId, domain.id);
      setWebsiteDomains((domains) =>
        domains.map((item) => item.id === domain.id ? result.domain : item),
      );
      setDomainServerIp(result.server_ip);
      setDomainFeedback(result.message);
      window.dispatchEvent(new Event("website-domain-connection-changed"));
    } catch (verifyError: unknown) {
      setDomainError(
        verifyError instanceof Error
          ? verifyError.message
          : "Could not verify the domain connection.",
      );
    } finally {
      setIsDomainWorking(false);
    }
  }

  async function handleSetPrimaryDomain(domain: WebsiteDomainRecord) {
    setIsDomainWorking(true);
    setDomainError(null);
    setDomainFeedback(null);
    try {
      await setWebsitePrimaryDomain(websiteId, domain.id);
      const result = await getWebsiteDomains(websiteId);
      setWebsiteDomains(result.domains);
      setDomainServerIp(result.server_ip);
      setDomainFeedback(`${domain.domain} is now the primary domain.`);
      window.dispatchEvent(new Event("website-domain-connection-changed"));
    } catch (primaryError: unknown) {
      setDomainError(
        primaryError instanceof Error
          ? primaryError.message
          : "Could not set the primary domain.",
      );
    } finally {
      setIsDomainWorking(false);
    }
  }

  async function handleDeleteDomain(domain: WebsiteDomainRecord) {
    if (!window.confirm(`Remove ${domain.domain} from this website?`)) return;
    setIsDomainWorking(true);
    setDomainError(null);
    setDomainFeedback(null);
    try {
      await deleteWebsiteDomain(websiteId, domain.id);
      const result = await getWebsiteDomains(websiteId);
      setWebsiteDomains(result.domains);
      setDomainServerIp(result.server_ip);
      setDomainFeedback(`${domain.domain} was removed.`);
      window.dispatchEvent(new Event("website-domain-connection-changed"));
    } catch (deleteError: unknown) {
      setDomainError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not remove the domain.",
      );
    } finally {
      setIsDomainWorking(false);
    }
  }

  async function copyDomainText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setDomainError(null);
      setDomainFeedback(`${label} copied.`);
    } catch {
      setDomainError("Clipboard access is unavailable in this browser.");
    }
  }

  if (isLoading) {
    return (
      <div className="website-detail-state" role="status">
        <LoaderCircle className="website-creation-spinner" size={18} />
        Loading website overview...
      </div>
    );
  }

  if (error || !website) {
    return (
      <div className="website-detail-state website-detail-error" role="alert">
        <p>{error ?? "This website could not be found."}</p>
        <button
          className="secondary-button"
          onClick={retryLoading}
          type="button"
        >
          Try again
        </button>
      </div>
    );
  }

  const statusLabel =
    website.creationStatus === "creating"
      ? "Creating"
      : website.status ?? "Ready";
  const isDomainConnected = websiteDomains.some((domain) =>
    ["connected", "active"].includes(domain.connection_status),
  );
  const enteredRootDomain = normalizeRootDomain(domainName);
  const selectedDomain =
    websiteDomains.find((domain) => domain.domain === enteredRootDomain) ?? null;
  const hasMatchingPendingSetup = Boolean(
    selectedDomain &&
      !["connected", "active"].includes(selectedDomain.connection_status),
  );
  const dnsRootHost = enteredRootDomain || "your-domain.com";
  const dnsWwwHost = `www.${dnsRootHost}`;
  const dnsInstructions = (domainServerIp ?? domainConnection?.server_ip)
    ? `A  @  ${domainServerIp ?? domainConnection?.server_ip}\nA  www  ${domainServerIp ?? domainConnection?.server_ip}`
    : "";

  return (
    <div className="dashboard-page website-detail-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow">
            <span className="eyebrow-dot" /> WEBSITE OVERVIEW
          </div>
          <h1>{website.name}</h1>
          <p>Overview and pages for this website.</p>
        </div>
        <a
          className="secondary-button website-preview-action"
          href={website.url}
          rel="noreferrer"
          target="_blank"
        >
          Preview website <ArrowUpRight size={15} />
        </a>
        <Link
          className="secondary-button website-preview-action"
          href={`/websites/${encodeURIComponent(website.id)}/design`}
        >
          Customize design <Palette size={15} />
        </Link>
        {isAdmin && (
          <Link
            className="secondary-button website-preview-action"
            href={`/websites/${encodeURIComponent(website.id)}/edit`}
          >
            Edit details <Pencil size={15} />
          </Link>
        )}
      </div>

      <section className="website-overview-grid" aria-label="Website summary">
        <article className="website-overview-stat">
          <span className="website-overview-icon"><Globe size={17} /></span>
          <span className="website-overview-label">Status</span>
          <strong>{statusLabel}</strong>
        </article>
        <article className="website-overview-stat">
          <span className="website-overview-icon"><FileText size={17} /></span>
          <span className="website-overview-label">Pages</span>
          <strong>{pages.length}</strong>
        </article>
        <article className="website-overview-stat">
          <span className="website-overview-icon"><Globe size={17} /></span>
          <span className="website-overview-label">Category</span>
          <strong>{website.category ?? "Not set"}</strong>
        </article>
      </section>

      <section className="website-overview-domain-grid" aria-label="Website domains">
        <article
          className={`content-card website-overview-domain-card${!isDomainConnected ? " website-needs-action-card" : ""}`}
        >
          <header className="website-pages-heading">
            <div className="website-overview-card-title">
              <h4>Domains</h4>
              {!isDomainConnected && (
                <span className="website-needs-action-badge">Next action</span>
              )}
            </div>
            <button
              className="secondary-button website-overview-add-domain"
              onClick={() => {
                setDomainName("");
                setDomainError(null);
                setDomainFeedback(null);
                setIsAddDomainOpen(true);
              }}
              type="button"
            >
              <Plus size={15} />
              Add domain
            </button>
          </header>
          <div className="website-overview-domain-content">
            {websiteDomains.length > 0 ? (
              <div className="website-domain-list">
                {websiteDomains.map((domain) => {
                  const isConnected = ["connected", "active"].includes(domain.connection_status);
                  return (
                    <div className="website-domain-list-item" key={domain.id}>
                      <span className="website-overview-domain-icon">
                        {isConnected ? <CheckCircle2 size={18} /> : <Globe size={18} />}
                      </span>
                      <div className="website-domain-list-details">
                        <strong>{domain.domain}</strong>
                        <div className="website-domain-list-statuses">
                          <span className={`website-domain-status${isConnected ? " is-connected" : ` is-${domain.connection_status}`}`}>
                            {domainStatusLabel(domain.connection_status)}
                          </span>
                          {domain.ssl_status && (
                            <span className={`website-domain-status${domain.ssl_status === "ssl_active" ? " is-connected" : ""}`}>
                              SSL {domainStatusLabel(domain.ssl_status)}
                            </span>
                          )}
                          {domain.is_primary && (
                            <span className="website-domain-status is-connected">Primary</span>
                          )}
                        </div>
                        {isConnected && (
                          <a href={`https://${domain.domain}`} rel="noreferrer" target="_blank">
                            Visit domain
                          </a>
                        )}
                      </div>
                      <div className="website-domain-row-actions">
                        {!isConnected && (
                          <button
                            className="secondary-button"
                            disabled={isDomainWorking}
                            onClick={() => void verifyDomainConnection(domain)}
                            type="button"
                          >
                            Verify
                          </button>
                        )}
                        {isConnected && !domain.is_primary && (
                          <button
                            aria-label={`Set ${domain.domain} as primary`}
                            className="secondary-button"
                            disabled={isDomainWorking}
                            onClick={() => void handleSetPrimaryDomain(domain)}
                            type="button"
                          >
                            <Star size={13} /> Primary
                          </button>
                        )}
                        <button
                          aria-label={`Remove ${domain.domain}`}
                          className="icon-button"
                          disabled={isDomainWorking}
                          onClick={() => void handleDeleteDomain(domain)}
                          type="button"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="website-overview-domain-empty">
                <span className="website-overview-domain-icon"><Globe size={19} /></span>
                <div>
                  <strong>No custom domains connected</strong>
                  <p>Your website is currently available at:</p>
                  <a href={website.url} rel="noreferrer" target="_blank">{website.url}</a>
                </div>
              </div>
            )}
          </div>
        </article>
        <article
          className={`content-card website-overview-search-console-card${isDomainConnected && !searchConsoleStatus?.connected ? " website-needs-action-card" : ""}`}
        >
          <header className="website-pages-heading website-search-console-heading">
            <div className="website-overview-card-title">
              <h2>Google Search Console</h2>
              {isDomainConnected && !searchConsoleStatus?.connected && (
                <span className="website-needs-action-badge">Next action</span>
              )}
            </div>
            <span
              className={`website-search-console-status${searchConsoleStatus?.connected ? " is-connected" : ""}`}
            >
              {searchConsoleStatus?.connected
                ? "Connected"
                : searchConsoleStatus?.configured
                  ? "Not connected"
                  : "Platform setup required"}
            </span>
          </header>
          <div className="website-search-console-content">
            <div className="website-overview-domain-empty">
              <span className="website-search-console-icon"><Search size={18} /></span>
              <p>
                {!isDomainConnected
                  ? "Connect a custom domain before connecting Google Search Console."
                  : searchConsoleStatus?.connected
                    ? "Google Search Console is connected for this website."
                    : "Connect Google Search Console to monitor how your website appears in Google Search."}
              </p>
            </div>
            {isDomainConnected && (
              <GoogleOAuthConnectButton
                connected={Boolean(searchConsoleStatus?.connected)}
                label={
                  searchConsoleStatus?.connected && !searchConsoleStatus.hasScope
                    ? "Reconnect and grant Search Console access"
                    : undefined
                }
                onConnected={() => {
                  setSearchConsoleFeedback("Google Search Console connected successfully.");
                  setReloadKey((key) => key + 1);
                }}
                service="search-console"
                websiteId={websiteId}
              />
            )}
            {!searchConsoleStatus?.configured && (
              <p className="website-search-console-feedback" role="status">
                OAuth app credentials are configured once for the platform. After setup, this website&apos;s admin can connect a Google account here.
              </p>
            )}
            {searchConsoleFeedback && (
              <p className="website-search-console-feedback" role="status">
                {searchConsoleFeedback}
              </p>
            )}
            {!searchConsoleFeedback &&
              searchConsoleCallbackResult === "connected" && (
                <p className="website-search-console-feedback" role="status">
                  Google Search Console connected successfully.
                </p>
              )}
            {!searchConsoleFeedback &&
              searchConsoleCallbackResult === "error" && (
                <p className="website-search-console-feedback" role="status">
                  Google Search Console could not be connected. Please try again.
                </p>
              )}
          </div>
        </article>
      </section>

      {isAddDomainOpen && (
        <div
          className="website-modal-backdrop website-add-domain-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsAddDomainOpen(false);
          }}
        >
          <section
            aria-labelledby="website-add-domain-title"
            aria-modal="true"
            className="website-modal website-add-domain-modal"
            role="dialog"
          >
            <header className="website-modal-header">
              <div>
                <span className="card-kicker">WEBSITE DOMAINS</span>
                <h2 id="website-add-domain-title">
                  Add a custom domain
                </h2>
                <p>Connect your domain to {website.name}.</p>
                <a href={website.url} rel="noreferrer" target="_blank">{website.url}</a>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button website-modal-close"
                onClick={() => setIsAddDomainOpen(false)}
                type="button"
              >
                <X size={19} />
              </button>
            </header>
            <form
              className="website-add-domain-modal-content"
              onSubmit={(event) => void submitDomainConnection(event)}
            >
              <label className="website-domain-input">
                Domain
                <input
                  autoComplete="url"
                  disabled={isDomainWorking}
                  onChange={(event) => {
                    setDomainName(event.target.value);
                    setDomainError(null);
                    setDomainFeedback(null);
                  }}
                  placeholder="example.com"
                  required
                  value={domainName}
                />
              </label>

              {selectedDomain?.method === "A_RECORD" ? (
                <section className="website-domain-instructions" aria-label="A record instructions">
                  <div className="website-domain-instructions-heading">
                    <strong>Required DNS records</strong>
                    {(domainServerIp ?? domainConnection?.server_ip) && (
                      <button
                        className="secondary-button"
                        onClick={() => void copyDomainText(
                          domainServerIp ?? domainConnection?.server_ip ?? "",
                          "Server IP",
                        )}
                        type="button"
                      >
                        <Copy size={13} /> Copy IP
                      </button>
                    )}
                  </div>
                  {(domainServerIp ?? domainConnection?.server_ip) ? (
                    <>
                      <code>Type A&nbsp;&nbsp; Name @ ({dnsRootHost})&nbsp;&nbsp; Value {domainServerIp ?? domainConnection?.server_ip}</code>
                      <code>Type A&nbsp;&nbsp; Name www ({dnsWwwHost})&nbsp;&nbsp; Value {domainServerIp ?? domainConnection?.server_ip}</code>
                      <p>
                        Use @ for the root domain and www for the www address.
                        Replace conflicting ALIAS/CNAME records for these hostnames; leave MX, TXT,
                        and unrelated records unchanged.
                      </p>
                      <button
                        className="secondary-button"
                        onClick={() => void copyDomainText(dnsInstructions, "DNS instructions")}
                        type="button"
                      >
                        <Copy size={13} /> Copy DNS instructions
                      </button>
                    </>
                  ) : (
                    <p>The website server IP is not available yet. Contact your administrator.</p>
                  )}
                  <small>DNS changes may take up to 48 hours to propagate.</small>
                </section>
              ) : (
                <section className="website-domain-instructions" aria-label="Nameserver instructions">
                  {selectedDomain ? (
                    <>
                      <strong>
                        {["connected", "active"].includes(selectedDomain.connection_status)
                          ? "Cloudflare nameservers"
                          : "Update nameservers at your registrar"}
                      </strong>
                      <p>
                        Replace the current nameservers with both Cloudflare nameservers below. We will
                        verify the delegation and configure the website records automatically; you do not
                        need to add A records.
                      </p>
                      {selectedDomain.nameservers?.length ? (
                        selectedDomain.nameservers.map((nameserver, index) => (
                          <div className="website-domain-nameserver" key={nameserver}>
                            <code>{nameserver}</code>
                            <button
                              aria-label={`Copy nameserver ${index + 1}`}
                              className="secondary-button"
                              onClick={() => void copyDomainText(nameserver, "Nameserver")}
                              type="button"
                            >
                              <Copy size={13} /> Copy
                            </button>
                          </div>
                        ))
                      ) : (
                        <p role="alert">
                          Laravel did not return Cloudflare nameservers for this domain. Refresh the
                          page and confirm the Laravel domains API is updated.
                        </p>
                      )}
                      <p>
                        Changing nameservers moves DNS hosting to Cloudflare. Existing email records
                        (MX/TXT) are not copied automatically, so make sure they are present in the new
                        Cloudflare zone before switching if the domain uses email.
                      </p>
                      <small>We check the nameserver change automatically. Propagation can take up to 48 hours.</small>
                    </>
                  ) : (
                    <>
                      <strong>Cloudflare nameserver setup</strong>
                      <p>
                        Enter the root domain and select Add domain. We will create its Cloudflare zone
                        and show the assigned nameservers here. Update the nameservers at the registrar;
                        the website records will be configured automatically.
                      </p>
                      <p>
                        Nameserver changes move DNS hosting to Cloudflare. Existing email records
                        (MX/TXT) are not copied automatically, so make sure they are present in the new
                        Cloudflare zone before switching if the domain uses email.
                      </p>
                    </>
                  )}
                </section>
              )}

              {selectedDomain && (
                  <div
                    className={`website-domain-status is-${selectedDomain.connection_status}`}
                    role="status"
                  >
                    {["verification_in_progress", "pending_activation"].includes(selectedDomain.connection_status) && (
                      <LoaderCircle className="website-creation-spinner" size={14} />
                    )}
                    {domainStatusLabel(selectedDomain.connection_status)}
                    {selectedDomain.dns_verification_status === "connected"
                      ? " — DNS verified"
                      : ""}
                  </div>
                )}
              {!selectedDomain && (
                <div className="website-domain-status" role="status">
                  {domainError ? "validation required" : "awaiting DNS configuration"}
                </div>
              )}
              {domainError && <p className="website-form-error" role="alert">{domainError}</p>}
              {domainFeedback && <p className="website-tool-feedback" role="status">{domainFeedback}</p>}

              <div className="website-form-actions">
                <button
                  className="secondary-button"
                  onClick={() => setIsAddDomainOpen(false)}
                  type="button"
                >
                  Close
                </button>
                {hasMatchingPendingSetup && selectedDomain && (
                  <button
                    className="primary-button"
                    disabled={isDomainWorking}
                    onClick={() => void verifyDomainConnection(selectedDomain)}
                    type="button"
                  >
                    {isDomainWorking ? (
                      <LoaderCircle className="website-creation-spinner" size={15} />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                    {selectedDomain.method === "NAMESERVER"
                      ? "Check now"
                      : "Check activation"}
                  </button>
                )}
                {!hasMatchingPendingSetup && (
                  <button
                    className="primary-button"
                    disabled={isDomainWorking || !enteredRootDomain || Boolean(selectedDomain)}
                    type="submit"
                  >
                    {isDomainWorking ? (
                      <LoaderCircle className="website-creation-spinner" size={15} />
                    ) : (
                      <Plus size={15} />
                    )}
                    Add domain
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      )}

    </div>
  );
}
