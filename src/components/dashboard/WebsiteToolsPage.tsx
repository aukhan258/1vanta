"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Copy,
  Download,
  Edit3,
  LoaderCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import GoogleOAuthConnectButton from "@/components/dashboard/GoogleOAuthConnectButton";
import WebsiteCustomCodePanel from "@/components/dashboard/WebsiteCustomCodePanel";
import {
  createWebsiteDnsRecord,
  deleteWebsiteDnsRecord,
  getWebsiteAnalyticsProperties,
  getWebsiteAnalyticsReport,
  getWebsiteAnalyticsStatus,
  getWebsiteDns,
  getWebsiteDomains,
  getWebsiteLlmsTxt,
  getWebsiteSearchConsoleReport,
  getWebsiteSearchConsoleSites,
  getWebsiteSearchConsoleStatus,
  getWebsiteSitemap,
  selectWebsiteAnalyticsProperty,
  selectWebsiteSearchConsoleSite,
  updateWebsiteDnsRecord,
  type WebsiteAnalyticsReport,
  type WebsiteAnalyticsStatus,
  type WebsiteDnsRecord,
  type WebsiteDnsRecordInput,
  type WebsiteSearchConsoleReport,
  type WebsiteToolContent,
} from "@/lib/auth-api";

export type WebsiteToolId =
  | "sitemap"
  | "dns"
  | "llms-txt"
  | "analytics"
  | "search-console";

const toolTitles: Record<WebsiteToolId, string> = {
  sitemap: "XML Sitemap",
  dns: "DNS management",
  "llms-txt": "llms.txt",
  analytics: "Google Analytics 4",
  "search-console": "Google Search Console",
};

type SitemapPreviewEntry = {
  location: string;
  lastModified: string | null;
};

function decodeXmlText(value: string): string {
  return value.replace(/&(amp|lt|gt|quot|apos);/g, (entity, name: string) => {
    const entities: Record<string, string> = {
      amp: "&",
      apos: "'",
      gt: ">",
      lt: "<",
      quot: '"',
    };
    return entities[name] ?? entity;
  });
}

function parseSitemapEntries(xml: string): SitemapPreviewEntry[] {
  const entries: SitemapPreviewEntry[] = [];
  const urlPattern = /<url>([\s\S]*?)<\/url>/g;
  let urlMatch: RegExpExecArray | null;

  while ((urlMatch = urlPattern.exec(xml)) !== null) {
    const locationMatch = /<loc>([\s\S]*?)<\/loc>/.exec(urlMatch[1]);
    if (!locationMatch) continue;

    const lastModifiedMatch = /<lastmod>([\s\S]*?)<\/lastmod>/.exec(urlMatch[1]);
    entries.push({
      location: decodeXmlText(locationMatch[1]),
      lastModified: lastModifiedMatch ? decodeXmlText(lastModifiedMatch[1]) : null,
    });
  }

  return entries;
}

export default function WebsiteToolsPage({
  websiteId,
  toolId,
}: {
  websiteId: string;
  toolId: WebsiteToolId;
}) {
  if (toolId === "sitemap" || toolId === "llms-txt") {
    return <GeneratedContentPage websiteId={websiteId} kind={toolId} />;
  }
  if (toolId === "dns") return <WebsiteDnsPage websiteId={websiteId} />;
  if (toolId === "analytics") return <WebsiteAnalyticsPage websiteId={websiteId} />;
  return <WebsiteSearchConsolePage websiteId={websiteId} />;
}

function ToolLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-page website-tool-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow">
            <span className="eyebrow-dot" /> WEBSITE TOOLS
          </div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function GeneratedContentPage({
  websiteId,
  kind,
}: {
  websiteId: string;
  kind: "sitemap" | "llms-txt";
}) {
  const [content, setContent] = useState<WebsiteToolContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const title = kind === "sitemap" ? toolTitles.sitemap : toolTitles["llms-txt"];
  const sitemapEntries =
    kind === "sitemap" && content ? parseSitemapEntries(content.content) : [];
  const sitemapPreviewInvalid =
    kind === "sitemap" && content !== null && sitemapEntries.length !== content.pageCount;

  useEffect(() => {
    let active = true;
    const request =
      kind === "sitemap" ? getWebsiteSitemap(websiteId) : getWebsiteLlmsTxt(websiteId);

    request
      .then((value) => {
        if (active) setContent(value);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : `Could not load ${title}.`);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [kind, reloadKey, title, websiteId]);

  async function copyContent() {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content.content);
      setFeedback("Generated content copied.");
    } catch (copyError: unknown) {
      setFeedback(
        copyError instanceof Error
          ? `Could not copy content: ${copyError.message}`
          : "Could not copy content.",
      );
    }
  }

  function downloadContent() {
    if (!content) return;
    const blob = new Blob([content.content], {
      type: kind === "sitemap" ? "application/xml" : "text/plain",
    });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = kind === "sitemap" ? "sitemap.xml" : "llms.txt";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  }

  return (
    <ToolLayout
      description={
        kind === "sitemap"
          ? "Your sitemap is generated from this website’s published pages."
          : "A concise llms.txt file is generated from this website’s published pages."
      }
      title={title}
    >
      {isLoading ? (
        <div className="website-detail-state" role="status">
          <LoaderCircle className="website-creation-spinner" size={18} />
          Generating {title}...
        </div>
      ) : error ? (
        <ToolError
          error={error}
          onRetry={() => {
            setError(null);
            setIsLoading(true);
            setReloadKey((key) => key + 1);
          }}
        />
      ) : content ? (
        <>
          <section className="content-card website-tool-card">
            <div className="website-tool-summary">
              <div>
                <span className="website-tool-label">PUBLIC FILE URL</span>
                <a className="website-tool-public-url" href={content.url} rel="noreferrer" target="_blank">
                  {content.url} <ArrowUpRight size={14} />
                </a>
              </div>
              <strong>{content.pageCount} published pages</strong>
            </div>
            <div className="website-tool-actions">
              <button className="secondary-button" onClick={copyContent} type="button">
                <Copy size={15} /> Copy
              </button>
              <button className="secondary-button" onClick={downloadContent} type="button">
                <Download size={15} /> Download
              </button>
              <button className="secondary-button" onClick={() => { setError(null); setIsLoading(true); setReloadKey((key) => key + 1); }} type="button">
                <RefreshCw size={15} /> Regenerate
              </button>
            </div>
          </section>
          {feedback && <p className="website-tool-feedback" role="status">{feedback}</p>}
          <section className="content-card website-tool-preview">
            <header><h2>Generated preview</h2></header>
            {kind === "sitemap" ? (
              sitemapPreviewInvalid ? (
                <p className="website-tool-error" role="alert">Could not display the sitemap entries.</p>
              ) : sitemapEntries.length === 0 ? (
                <p className="website-tool-empty">No published pages are listed in this sitemap.</p>
              ) : (
                <div className="website-tool-table-wrap">
                  <table className="website-tool-table">
                    <thead>
                      <tr><th>Page URL</th><th>Last modified</th></tr>
                    </thead>
                    <tbody>
                      
                      {sitemapEntries.map((entry) => (
                        <tr key={entry.location}>
                          <td>
                            <a
                              className="website-sitemap-location"
                              href={entry.location}
                              rel="noreferrer"
                              target="_blank"
                            >
                              {entry.location}
                            </a>
                          </td>
                          <td>{entry.lastModified ?? "Not available"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              <pre>{content.content}</pre>
            )}
          </section>
        </>
      ) : null}
    </ToolLayout>
  );
}

function WebsiteDnsPage({ websiteId }: { websiteId: string }) {
  const [zone, setZone] = useState<string | null>(null);
  const [records, setRecords] = useState<WebsiteDnsRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<WebsiteDnsRecord | null>(null);
  const [type, setType] = useState("A");
  const [name, setName] = useState("@");
  const [recordContent, setRecordContent] = useState("");
  const [ttl, setTtl] = useState(1);
  const [proxied, setProxied] = useState(false);
  const [priority, setPriority] = useState(10);
  const [srvService, setSrvService] = useState("_service");
  const [srvProtocol, setSrvProtocol] = useState("_tcp");
  const [srvWeight, setSrvWeight] = useState(5);
  const [srvPort, setSrvPort] = useState(5060);
  const [caaFlags, setCaaFlags] = useState(0);
  const [caaTag, setCaaTag] = useState("issue");

  useEffect(() => {
    let active = true;
    getWebsiteDns(websiteId)
      .then((result) => {
        if (!active) return;
        setZone(result.zone);
        setRecords(result.records);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load DNS records.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, websiteId]);

  function openAddRecord() {
    setEditingRecord(null);
    setType("A");
    setName("@");
    setRecordContent("");
    setTtl(1);
    setProxied(false);
    setPriority(10);
    setSrvService("_service");
    setSrvProtocol("_tcp");
    setSrvWeight(5);
    setSrvPort(5060);
    setCaaFlags(0);
    setCaaTag("issue");
    setIsRecordModalOpen(true);
    setError(null);
  }

  function openEditRecord(record: WebsiteDnsRecord) {
    const rootName = zone ? record.name.replace(new RegExp(`\\.?${zone.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"), "") : record.name;
    const recordData = record.data ?? {};
    setEditingRecord(record);
    setType(record.type);
    setName(rootName || "@");
    setRecordContent(
      record.type === "SRV"
        ? String(recordData.target ?? "")
        : record.type === "CAA"
          ? String(recordData.value ?? "")
          : record.content ?? "",
    );
    setTtl(record.ttl);
    setProxied(record.proxied);
    setPriority(Number(record.priority ?? recordData.priority ?? 10));
    setSrvService(String(recordData.service ?? "_service"));
    setSrvProtocol(String(recordData.proto ?? "_tcp"));
    setSrvWeight(Number(recordData.weight ?? 5));
    setSrvPort(Number(recordData.port ?? 5060));
    setCaaFlags(Number(recordData.flags ?? 0));
    setCaaTag(String(recordData.tag ?? "issue"));
    setIsRecordModalOpen(true);
    setError(null);
  }

  async function saveRecord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    const record: WebsiteDnsRecordInput = {
      type,
      name: name.trim(),
      ttl,
      ...(type === "MX" ? { priority } : {}),
      ...(type === "A" || type === "AAAA" || type === "CNAME" ? { proxied } : {}),
      ...(type === "SRV"
        ? {
            data: {
              service: srvService.trim(),
              proto: srvProtocol.trim(),
              priority,
              weight: srvWeight,
              port: srvPort,
              target: recordContent.trim(),
            },
          }
        : type === "CAA"
          ? {
              data: {
                flags: caaFlags,
                tag: caaTag,
                value: recordContent.trim(),
              },
            }
          : { content: recordContent.trim() }),
    };
    try {
      if (editingRecord) {
        await updateWebsiteDnsRecord(websiteId, editingRecord.id, record);
        setFeedback("DNS record updated.");
      } else {
        await createWebsiteDnsRecord(websiteId, record);
        setFeedback("DNS record added.");
      }
      setIsRecordModalOpen(false);
      setReloadKey((key) => key + 1);
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Could not add DNS record.");
    } finally {
      setIsSaving(false);
    }
  }

  async function removeRecord(record: WebsiteDnsRecord) {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Delete this DNS record?",
      text: `${record.type} record for ${record.name} will be removed from Cloudflare.`,
      showCancelButton: true,
      confirmButtonText: "Delete record",
      cancelButtonText: "Keep record",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });
    if (!confirmation.isConfirmed) return;

    setError(null);
    try {
      await deleteWebsiteDnsRecord(websiteId, record.id);
      setFeedback("DNS record deleted.");
      setReloadKey((key) => key + 1);
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete DNS record.");
    }
  }

  const filteredRecords = records.filter((record) => {
    const matchesType = typeFilter === "ALL" || record.type === typeFilter;
    const matchesSearch = `${record.type} ${record.name} ${record.content ?? ""} ${JSON.stringify(record.data ?? {})}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchesType && matchesSearch;
  });

  function recordValue(record: WebsiteDnsRecord) {
    if (record.type === "SRV" && record.data) {
      return `${record.data.priority} ${record.data.weight} ${record.data.port} ${record.data.target}`;
    }
    if (record.type === "CAA" && record.data) {
      return `${record.data.flags} ${record.data.tag} ${record.data.value}`;
    }
    return record.content ?? "";
  }

  return (
    <ToolLayout
      description="Manage DNS records for this website’s active Cloudflare nameserver zone."
      title={toolTitles.dns}
    >
      {isLoading ? (
        <div className="website-detail-state" role="status">
          <LoaderCircle className="website-creation-spinner" size={18} /> Loading Cloudflare DNS...
        </div>
      ) : error && !zone ? (
        <ToolError
          error={error}
          onRetry={() => {
            setError(null);
            setIsLoading(true);
            setReloadKey((key) => key + 1);
          }}
        />
      ) : (
        <>
          <section className="content-card website-tool-card">
            <div className="website-tool-summary">
              <div>
                <span className="website-tool-label">CLOUDFLARE ZONE</span>
                <strong>{zone}</strong>
              </div>
              <span>{records.length} records loaded</span>
            </div>
            {error && <p className="website-tool-error" role="alert">{error}</p>}
            {feedback && <p className="website-tool-feedback" role="status">{feedback}</p>}
          </section>
          <section className="content-card website-tool-card">
            <header className="website-tool-section-heading">
              <h2>DNS records</h2>
              <div className="website-tool-actions">
                <select
                  aria-label="Filter DNS records by type"
                  className="website-dns-type-filter"
                  onChange={(event) => setTypeFilter(event.target.value)}
                  value={typeFilter}
                >
                  <option value="ALL">All types</option>
                  {["A", "AAAA", "CNAME", "MX", "TXT", "SRV", "CAA", "NS"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <label className="website-dns-search">
                  <Search size={14} />
                  <input
                    aria-label="Search DNS records"
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search records"
                    value={search}
                  />
                </label>
                <button className="secondary-button" onClick={openAddRecord} type="button">
                  <Plus size={14} /> Add record
                </button>
                <button className="secondary-button" onClick={() => { setError(null); setIsLoading(true); setReloadKey((key) => key + 1); }} type="button">
                  <RefreshCw size={14} /> Refresh
                </button>
              </div>
            </header>
            {records.length === 0 ? (
              <p className="website-tool-empty">No DNS records were returned for this Cloudflare zone.</p>
            ) : filteredRecords.length === 0 ? (
              <p className="website-tool-empty">No DNS records match that search.</p>
            ) : (
              <div className="website-tool-table-wrap">
                <table className="website-tool-table">
                  <thead>
                    <tr>
                      <th>Type</th><th>Name</th><th>Content / Value</th><th>TTL</th>
                      <th>Proxy status</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.type}</td>
                        <td>{record.name}</td>
                        <td className="website-tool-cell-content">{recordValue(record)}</td>
                        <td>{record.ttl === 1 ? "Auto" : `${record.ttl}s`}</td>
                        <td>
                          {["A", "AAAA", "CNAME"].includes(record.type)
                            ? record.proxied ? "Proxied" : "DNS only"
                            : "—"}
                        </td>
                        <td>Active</td>
                        <td>
                          <div className="website-dns-row-actions">
                            <button
                              aria-label={`Edit ${record.type} record for ${record.name}`}
                              className="icon-button"
                              onClick={() => openEditRecord(record)}
                              type="button"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              aria-label={`Delete ${record.type} record for ${record.name}`}
                              className="icon-button website-tool-delete"
                              onClick={() => void removeRecord(record)}
                              type="button"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
      {isRecordModalOpen && (
        <div
          className="website-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) {
              setIsRecordModalOpen(false);
            }
          }}
        >
          <section
            aria-labelledby="website-dns-record-title"
            aria-modal="true"
            className="website-modal website-dns-record-modal"
            role="dialog"
          >
            <header className="website-modal-header">
              <div>
                <span className="card-kicker">CLOUDFLARE DNS</span>
                <h2 id="website-dns-record-title">
                  {editingRecord ? "Edit DNS record" : "Add DNS record"}
                </h2>
                <p>Changes are applied directly to the connected Cloudflare zone.</p>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button website-modal-close"
                disabled={isSaving}
                onClick={() => setIsRecordModalOpen(false)}
                type="button"
              >
                <X size={19} />
              </button>
            </header>
            <form className="website-dns-record-form" onSubmit={(event) => void saveRecord(event)}>
              <label>
                Record type
                <select onChange={(event) => setType(event.target.value)} value={type}>
                  {["A", "AAAA", "CNAME", "MX", "TXT", "SRV", "CAA", "NS"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Name / Host
                <input
                  autoComplete="off"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="@ or www"
                  required
                  value={name}
                />
              </label>
              {type === "SRV" && (
                <div className="website-dns-record-grid">
                  <label>
                    Service
                    <input onChange={(event) => setSrvService(event.target.value)} required value={srvService} />
                  </label>
                  <label>
                    Protocol
                    <input onChange={(event) => setSrvProtocol(event.target.value)} required value={srvProtocol} />
                  </label>
                </div>
              )}
              {type === "CAA" && (
                <div className="website-dns-record-grid">
                  <label>
                    Flags
                    <input
                      max={255}
                      min={0}
                      onChange={(event) => setCaaFlags(Number(event.target.value))}
                      required
                      type="number"
                      value={caaFlags}
                    />
                  </label>
                  <label>
                    Tag
                    <select onChange={(event) => setCaaTag(event.target.value)} value={caaTag}>
                      {["issue", "issuewild", "iodef"].map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                </div>
              )}
              <label>
                {type === "SRV" ? "Target" : type === "CAA" ? "Value" : "Content / Value"}
                <input
                  onChange={(event) => setRecordContent(event.target.value)}
                  required
                  value={recordContent}
                />
              </label>
              <label>
                TTL
                <select onChange={(event) => setTtl(Number(event.target.value))} value={ttl}>
                  <option value={1}>Auto</option>
                  <option value={60}>1 minute</option>
                  <option value={300}>5 minutes</option>
                  <option value={3600}>1 hour</option>
                  <option value={86400}>1 day</option>
                </select>
              </label>
              {(type === "MX" || type === "SRV") && (
                <label>
                  Priority
                  <input
                    max={65535}
                    min={0}
                    onChange={(event) => setPriority(Number(event.target.value))}
                    required
                    type="number"
                    value={priority}
                  />
                </label>
              )}
              {type === "SRV" && (
                <div className="website-dns-record-grid">
                  <label>
                    Weight
                    <input
                      max={65535}
                      min={0}
                      onChange={(event) => setSrvWeight(Number(event.target.value))}
                      required
                      type="number"
                      value={srvWeight}
                    />
                  </label>
                  <label>
                    Port
                    <input
                      max={65535}
                      min={1}
                      onChange={(event) => setSrvPort(Number(event.target.value))}
                      required
                      type="number"
                      value={srvPort}
                    />
                  </label>
                </div>
              )}
              {["A", "AAAA", "CNAME"].includes(type) && (
                <label className="website-dns-proxy">
                  <input checked={proxied} onChange={(event) => setProxied(event.target.checked)} type="checkbox" />
                  Proxy through Cloudflare
                </label>
              )}
              {error && <p className="website-form-error" role="alert">{error}</p>}
              <div className="website-form-actions">
                <button
                  className="secondary-button"
                  disabled={isSaving}
                  onClick={() => setIsRecordModalOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button className="primary-button" disabled={isSaving} type="submit">
                  {isSaving && <LoaderCircle className="website-creation-spinner" size={15} />}
                  {editingRecord ? "Save changes" : "Add record"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </ToolLayout>
  );
}

function WebsiteSearchConsolePage({ websiteId }: { websiteId: string }) {
  const [status, setStatus] = useState<Awaited<ReturnType<typeof getWebsiteSearchConsoleStatus>> | null>(null);
  const [hasCustomDomain, setHasCustomDomain] = useState(false);
  const [sites, setSites] = useState<Array<{ site_url: string; permission_level: string | null }>>([]);
  const [selectedSiteUrl, setSelectedSiteUrl] = useState<string | null>(null);
  const [verifiedSiteUrl, setVerifiedSiteUrl] = useState<string | null>(null);
  const [report, setReport] = useState<WebsiteSearchConsoleReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [loadedStatus, loadedDomains] = await Promise.all([
          getWebsiteSearchConsoleStatus(websiteId),
          getWebsiteDomains(websiteId),
        ]);
        if (!active) return;
        setStatus(loadedStatus);
        setHasCustomDomain(loadedDomains.domains.length > 0);
        setSites([]);
        setSelectedSiteUrl(null);
        setVerifiedSiteUrl(null);
        setReport(null);
        if (!loadedStatus.connected || !loadedStatus.hasScope) return;
        const loadedSites = await getWebsiteSearchConsoleSites(websiteId);
        if (!active) return;
        setSites(loadedSites.sites);
        let selectedSite = loadedSites.selected_site_url;
        if (!loadedSites.sites.some((site) => site.site_url === selectedSite)) {
          selectedSite = loadedSites.sites.length === 1
            ? loadedSites.sites[0].site_url
            : null;
          if (selectedSite) {
            await selectWebsiteSearchConsoleSite(websiteId, selectedSite);
          }
        }
        setSelectedSiteUrl(selectedSite);
        if (selectedSite) {
          const loadedReport = await getWebsiteSearchConsoleReport(websiteId);
          if (active) {
            setReport(loadedReport);
            setVerifiedSiteUrl(selectedSite);
          }
        } else {
          setReport(null);
          setVerifiedSiteUrl(null);
        }
      } catch (loadError: unknown) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load Search Console.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [reloadKey, websiteId]);

  async function verifySelectedProperty() {
    if (!selectedSiteUrl) return;
    setIsVerifying(true);
    setError(null);
    try {
      await selectWebsiteSearchConsoleSite(websiteId, selectedSiteUrl);
      const verifiedReport = await getWebsiteSearchConsoleReport(websiteId);
      setReport(verifiedReport);
      setVerifiedSiteUrl(selectedSiteUrl);
    } catch (verifyError: unknown) {
      setError(verifyError instanceof Error ? verifyError.message : "Could not verify this Search Console property.");
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <ToolLayout
      description="Review clicks, impressions, click-through rate, and average search position for this website."
      title={toolTitles["search-console"]}
    >
      {isLoading ? (
        <div className="website-detail-state" role="status">
          <LoaderCircle className="website-creation-spinner" size={18} /> Loading Search Console...
        </div>
      ) : (
        <>
          <section className="content-card website-tool-card">
            <div className="website-tool-integration-heading">
              <div>
                <span className="website-tool-label">GOOGLE ACCOUNT</span>
                <strong>{verifiedSiteUrl ? "Verified" : status?.connected && status.hasScope ? "Connected — select a property" : "Not connected"}</strong>
              </div>
              <GoogleOAuthConnectButton
                connected={Boolean(status?.connected && status.hasScope)}
                disabled={!hasCustomDomain}
                label={status?.connected && !status.hasScope ? "Reconnect and grant Search Console access" : undefined}
                onConnected={() => { setError(null); setReloadKey((key) => key + 1); }}
                service="search-console"
                websiteId={websiteId}
              />
            </div>
            {!hasCustomDomain && (
              <p className="website-tool-note">
                Add a custom domain from the website overview before connecting Google Search Console.
              </p>
            )}
            {!status?.configured && (
              <p className="website-tool-note">The system owner must configure the platform Google OAuth app before accounts can connect.</p>
            )}
            {status?.connected && status.hasScope && sites.length > 0 && (
              <div className="website-tool-property-picker">
                <label htmlFor="search-console-property">Search Console property</label>
                <select
                  id="search-console-property"
                  onChange={(event) => {
                    setSelectedSiteUrl(event.target.value || null);
                    setVerifiedSiteUrl(null);
                  }}
                  value={selectedSiteUrl ?? ""}
                >
                  <option value="">Select a property</option>
                  {sites.map((site) => (
                    <option key={site.site_url} value={site.site_url}>
                      {site.site_url}
                    </option>
                  ))}
                </select>
                <button
                  className="primary-button"
                  disabled={!selectedSiteUrl || isVerifying}
                  onClick={() => void verifySelectedProperty()}
                  type="button"
                >
                  {isVerifying && <LoaderCircle className="website-creation-spinner" size={14} />}
                  {isVerifying ? "Verifying..." : "Submit & verify"}
                </button>
                {selectedSiteUrl && <span className="website-tool-selected-property">{verifiedSiteUrl === selectedSiteUrl ? "Verified property: " : "Selected property: "}{selectedSiteUrl}</span>}
              </div>
            )}
            {status?.connected && status.hasScope && sites.length === 0 && (
              <p className="website-tool-note">
                No Search Console property matching this website was found for the connected Google account.
              </p>
            )}
            {error && <p className="website-tool-error" role="alert">{error}</p>}
            {error && (
              <button
                className="secondary-button website-tool-retry"
                onClick={() => { setError(null); setReloadKey((key) => key + 1); }}
                type="button"
              >
                <RefreshCw size={14} /> Refresh data
              </button>
            )}
          </section>
          {report ? (
            <>
              <MetricCards
                metrics={[
                  ["Clicks", report.totals.clicks.toLocaleString()],
                  ["Impressions", report.totals.impressions.toLocaleString()],
                  ["Average CTR", `${(report.totals.ctr * 100).toFixed(1)}%`],
                  ["Average position", report.totals.position.toFixed(1)],
                ]}
              />
              <ReportTable
                columns={["Date", "Clicks", "Impressions", "CTR", "Position"]}
                rows={report.rows.map((row) => [
                  row.date,
                  row.clicks.toLocaleString(),
                  row.impressions.toLocaleString(),
                  `${(row.ctr * 100).toFixed(1)}%`,
                  row.position.toFixed(1),
                ])}
              />
            </>
          ) : null}
          <WebsiteCustomCodePanel
            installLabel="Install verification tag"
            scope={["search-console"]}
            title="Search Console verification"
            websiteId={websiteId}
          />
        </>
      )}
    </ToolLayout>
  );
}

function WebsiteAnalyticsPage({ websiteId }: { websiteId: string }) {
  const [status, setStatus] = useState<WebsiteAnalyticsStatus | null>(null);
  const [hasCustomDomain, setHasCustomDomain] = useState(false);
  const [properties, setProperties] = useState<Array<{ property_id: string; display_name: string }>>([]);
  const [report, setReport] = useState<WebsiteAnalyticsReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [loadedStatus, loadedDomains] = await Promise.all([
          getWebsiteAnalyticsStatus(websiteId),
          getWebsiteDomains(websiteId),
        ]);
        if (!active) return;
        setStatus(loadedStatus);
        setHasCustomDomain(loadedDomains.domains.length > 0);
        if (!loadedStatus.connected) return;
        const loadedProperties = await getWebsiteAnalyticsProperties(websiteId);
        if (!active) return;
        setProperties(loadedProperties.properties);
        if (loadedStatus.propertyId) {
          const loadedReport = await getWebsiteAnalyticsReport(websiteId);
          if (active) setReport(loadedReport);
        } else {
          setReport(null);
        }
      } catch (loadError: unknown) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load Google Analytics.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [reloadKey, websiteId]);

  async function chooseProperty(propertyId: string) {
    setError(null);
    try {
      await selectWebsiteAnalyticsProperty(websiteId, propertyId);
      setReloadKey((key) => key + 1);
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this property.");
    }
  }

  return (
    <ToolLayout
      description="View active users, sessions, and page views from the selected Google Analytics 4 property."
      title={toolTitles.analytics}
    >
      {isLoading ? (
        <div className="website-detail-state" role="status">
          <LoaderCircle className="website-creation-spinner" size={18} /> Loading Google Analytics...
        </div>
      ) : (
        <>
          <section className="content-card website-tool-card">
            <div className="website-tool-integration-heading">
              <div>
                <span className="website-tool-label">GOOGLE ACCOUNT</span>
                <strong>{status?.connected ? "Connected" : "Not connected"}</strong>
              </div>
              <GoogleOAuthConnectButton
                connected={Boolean(status?.connected)}
                disabled={!hasCustomDomain}
                onConnected={() => { setError(null); setReloadKey((key) => key + 1); }}
                service="analytics"
                websiteId={websiteId}
              />
            </div>
            {!hasCustomDomain && (
              <p className="website-tool-note">
                Add a custom domain from the website overview before connecting Google Analytics.
              </p>
            )}
            {!status?.configured && (
              <p className="website-tool-note">The system owner must configure the platform Google OAuth app before accounts can connect.</p>
            )}
            {status?.connected && (
              <label className="website-tool-property-picker">
                Google Analytics 4 property for this website
                <select
                  disabled={properties.length === 0}
                  onChange={(event) => void chooseProperty(event.target.value)}
                  value={status.propertyId ?? ""}
                >
                  <option value="">Select a property</option>
                  {properties.map((property) => (
                    <option key={property.property_id} value={property.property_id}>
                      {property.display_name} ({property.property_id})
                    </option>
                  ))}
                </select>
              </label>
            )}
            {status?.connected && properties.length === 0 && (
              <p className="website-tool-note">
                No GA4 properties are available to this Google account. Enable the Google Analytics Admin API and confirm the account has access.
              </p>
            )}
            {error && <p className="website-tool-error" role="alert">{error}</p>}
            {error && (
              <button
                className="secondary-button website-tool-retry"
                onClick={() => { setError(null); setReloadKey((key) => key + 1); }}
                type="button"
              >
                <RefreshCw size={14} /> Refresh data
              </button>
            )}
          </section>
          {report ? (
            <>
              <MetricCards
                metrics={[
                  ["Active users", report.totals.active_users.toLocaleString()],
                  ["Sessions", report.totals.sessions.toLocaleString()],
                  ["Page views", report.totals.page_views.toLocaleString()],
                ]}
              />
              <ReportTable
                columns={["Date", "Active users", "Sessions", "Page views"]}
                rows={report.rows.map((row) => [
                  row.date,
                  row.active_users.toLocaleString(),
                  row.sessions.toLocaleString(),
                  row.page_views.toLocaleString(),
                ])}
              />
            </>
          ) : status?.connected && !status.propertyId ? (
            <p className="website-tool-empty">Select the GA4 property that tracks this website to load its report.</p>
          ) : null}
          <WebsiteCustomCodePanel
            installLabel="Connect / Install GA4"
            scope={["ga4"]}
            title="GA4 website installation"
            websiteId={websiteId}
          />
        </>
      )}
    </ToolLayout>
  );
}

function MetricCards({ metrics }: { metrics: Array<[string, string]> }) {
  return (
    <section className="website-tool-metrics" aria-label="Report totals">
      {metrics.map(([label, value]) => (
        <article className="website-overview-stat" key={label}>
          <span className="website-overview-label">{label}</span>
          <strong>{value}</strong>
        </article>
      ))}
    </section>
  );
}

function ReportTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: string[][];
}) {
  return (
    <section className="content-card website-tool-card">
      <header className="website-tool-section-heading">
        <h2>Last 28 days</h2>
      </header>
      {rows.length === 0 ? (
        <p className="website-tool-empty">No report data is available for this date range.</p>
      ) : (
        <div className="website-tool-table-wrap">
          <table className="website-tool-table">
            <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
            <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ToolError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="website-detail-state website-detail-error" role="alert">
      <p>{error}</p>
      <button className="secondary-button" onClick={onRetry} type="button">
        <RefreshCw size={15} /> Try again
      </button>
    </div>
  );
}
