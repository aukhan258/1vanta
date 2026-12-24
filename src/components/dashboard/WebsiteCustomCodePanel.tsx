"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Code2, LoaderCircle, Save, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import {
  disconnectManagedWebsiteCustomCodeEntries,
  getWebsiteCustomCodeEntries,
  removeWebsiteCustomCodeEntry,
  saveWebsiteCustomCodeEntries,
  saveWebsiteCustomCodeEntry,
  validateWebsiteCustomCode,
  websiteCustomCodeFields,
  type WebsiteCustomCodeEntry,
  type WebsiteCustomCodeKey,
  type WebsiteCustomCodeLocation,
} from "@/lib/website-custom-code";

const statusLabels = {
  "not-installed": "Not Installed",
  pending: "Pending",
  installed: "Installed",
  verified: "Verified",
  failed: "Failed",
} as const;

export default function WebsiteCustomCodePanel({
  websiteId,
  scope,
  installLabel,
  title = "Custom code",
  onEntriesChange,
}: {
  websiteId: string;
  scope?: WebsiteCustomCodeKey[];
  installLabel?: string;
  title?: string;
  onEntriesChange?: (entries: WebsiteCustomCodeEntry[]) => void;
}) {
  const fields = useMemo(
    () => websiteCustomCodeFields.filter(({ key }) => !scope || scope.includes(key)),
    [scope],
  );
  const [entries, setEntries] = useState<WebsiteCustomCodeEntry[]>([]);
  const [values, setValues] = useState<Partial<Record<WebsiteCustomCodeKey, string>>>({});
  const [locations, setLocations] = useState<Partial<Record<WebsiteCustomCodeKey, WebsiteCustomCodeLocation>>>({});
  const [loading, setLoading] = useState(true);
  const [pendingKey, setPendingKey] = useState<WebsiteCustomCodeKey | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<WebsiteCustomCodeKey, string>>>({});
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getWebsiteCustomCodeEntries(websiteId)
      .then((loadedEntries) => {
        if (!active) return;
        setEntries(loadedEntries);
        setValues(Object.fromEntries(loadedEntries.map(({ key, value }) => [key, value])));
        setLocations(Object.fromEntries(loadedEntries.map(({ key, location }) => [key, location])));
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load custom code.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [websiteId]);

  function currentEntry(key: WebsiteCustomCodeKey) {
    return entries.find((entry) => entry.key === key);
  }
  const integrationHasManualCode = Boolean(
    installLabel && fields.some(({ key }) => currentEntry(key)?.source === "manual"),
  );

  function entryFor(key: WebsiteCustomCodeKey, source: WebsiteCustomCodeEntry["source"]): WebsiteCustomCodeEntry {
    const field = fields.find((item) => item.key === key);
    return {
      key,
      value: values[key] ?? "",
      location: field?.integration
        ? field.defaultLocation
        : locations[key] ?? field?.defaultLocation ?? "head",
      source,
      websiteId,
      status: "pending",
    };
  }

  async function saveManual(key: WebsiteCustomCodeKey) {
    const entry = entryFor(key, "manual");
    const validationError = validateWebsiteCustomCode(key, entry.value);
    if (validationError) {
      setFieldErrors((current) => ({ ...current, [key]: validationError }));
      return;
    }
    setPendingKey(key);
    setError(null);
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
    const previous = currentEntry(key);
    setEntries((current) => [
      ...current.filter((item) => item.key !== key),
      { ...entry, status: "pending" },
    ]);
    try {
      const saved = await saveWebsiteCustomCodeEntry(websiteId, entry);
      setEntries(saved);
      onEntriesChange?.(saved);
      setNotice(`${fields.find((field) => field.key === key)?.label ?? "Custom code"} saved and installed.`);
    } catch (saveError: unknown) {
      if (previous) {
        setEntries((current) => current.map((item) =>
          item.key === key ? previous : item,
        ));
      } else {
        setEntries((current) => current.map((item) =>
          item.key === key ? { ...item, status: "failed" } : item,
        ));
      }
      setFieldErrors((current) => ({
        ...current,
        [key]: saveError instanceof Error ? saveError.message : "Could not save this code.",
      }));
    } finally {
      setPendingKey(null);
    }
  }

  async function installIntegration() {
    if (!installLabel) return;
    const automaticEntries = fields.map(({ key }) => entryFor(key, "automatic"));
    const errors = Object.fromEntries(automaticEntries.flatMap((entry) => {
      const validationError = validateWebsiteCustomCode(entry.key, entry.value);
      return validationError ? [[entry.key, validationError]] : [];
    })) as Partial<Record<WebsiteCustomCodeKey, string>>;
    if (Object.keys(errors).length) {
      setFieldErrors((current) => ({ ...current, ...errors }));
      return;
    }
    setIsInstalling(true);
    setError(null);
    setFieldErrors({});
    setNotice(null);
    const previousEntries = entries.filter(({ key }) => fields.some((field) => field.key === key));
    setEntries((current) => [
      ...current.filter((item) => !automaticEntries.some(({ key }) => key === item.key)),
      ...automaticEntries.map((entry) => ({ ...entry, status: "pending" as const })),
    ]);
    try {
      const saved = await saveWebsiteCustomCodeEntries(websiteId, automaticEntries);
      setEntries(saved);
      onEntriesChange?.(saved);
      setNotice(`${installLabel} installed on this website.`);
    } catch (installError: unknown) {
      setEntries((current) => [
        ...current.filter((item) => !automaticEntries.some(({ key }) => key === item.key)),
        ...automaticEntries.map((entry) => {
          const previous = previousEntries.find((item) => item.key === entry.key);
          return previous ?? { ...entry, status: "failed" as const };
        }),
      ]);
      setError(installError instanceof Error ? installError.message : `Could not install ${installLabel}.`);
    } finally {
      setIsInstalling(false);
    }
  }

  async function removeEntry(key: WebsiteCustomCodeKey) {
    const existing = currentEntry(key);
    if (!existing) return;
    const confirmation = await Swal.fire({
      icon: "warning",
      title: `Remove ${fields.find((field) => field.key === key)?.label ?? "custom code"}?`,
      text: existing.source === "manual"
        ? "This manually added code will be removed from the published website."
        : "Only the code managed by this integration will be removed.",
      showCancelButton: true,
      confirmButtonText: "Remove code",
      cancelButtonText: "Keep code",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });
    if (!confirmation.isConfirmed) return;
    setPendingKey(key);
    setError(null);
    setNotice(null);
    try {
      const remaining = await removeWebsiteCustomCodeEntry(websiteId, key);
      setEntries(remaining);
      onEntriesChange?.(remaining);
      setValues((current) => ({ ...current, [key]: "" }));
      setFieldErrors((current) => ({ ...current, [key]: undefined }));
      setNotice("Code removed from this website.");
    } catch (removeError: unknown) {
      setFieldErrors((current) => ({
        ...current,
        [key]: removeError instanceof Error ? removeError.message : "Could not remove this code.",
      }));
    } finally {
      setPendingKey(null);
    }
  }

  async function disconnectIntegration() {
    if (!installLabel) return;
    const managedEntries = entries.filter(
      (entry) => fields.some((field) => field.key === entry.key) && entry.source === "automatic",
    );
    if (managedEntries.length === 0) return;
    const confirmation = await Swal.fire({
      icon: "warning",
      title: `Disconnect ${title}?`,
      text: "Only code managed by this integration will be removed. Manually added code will be kept.",
      showCancelButton: true,
      confirmButtonText: "Disconnect",
      cancelButtonText: "Keep installed",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });
    if (!confirmation.isConfirmed) return;
    setIsDisconnecting(true);
    setError(null);
    setNotice(null);
    try {
      const remaining = await disconnectManagedWebsiteCustomCodeEntries(
        websiteId,
        fields.map(({ key }) => key),
      );
      setEntries(remaining);
      setValues((current) => ({
        ...current,
        ...Object.fromEntries(managedEntries.map(({ key }) => [key, ""])),
      }));
      onEntriesChange?.(remaining);
      setNotice(`${title} disconnected. Manually added code was not changed.`);
    } catch (disconnectError: unknown) {
      setError(disconnectError instanceof Error ? disconnectError.message : `Could not disconnect ${title}.`);
    } finally {
      setIsDisconnecting(false);
    }
  }

  if (loading) {
    return <div className="website-detail-state" role="status"><LoaderCircle className="website-creation-spinner" size={18} /> Loading custom code...</div>;
  }

  return (
    <section aria-label={title} className="content-card website-custom-code-panel">
      <header>
        <span className="website-design-icon"><Code2 size={17} /></span>
        <span><strong>{title}</strong><small>Changes apply to this website, including template-based pages.</small></span>
        {installLabel && (
          <button
            className="secondary-button website-custom-code-disconnect"
            disabled={isDisconnecting || isInstalling || pendingKey !== null || !entries.some(
              (entry) => fields.some((field) => field.key === entry.key) && entry.source === "automatic",
            )}
            onClick={() => void disconnectIntegration()}
            type="button"
          >
            {isDisconnecting ? <LoaderCircle className="website-creation-spinner" size={14} /> : <Trash2 size={14} />}
            Disconnect
          </button>
        )}
      </header>
      {error && <p className="website-tool-error" role="alert">{error}</p>}
      {notice && <p className="website-tool-feedback" role="status"><Check size={14} /> {notice}</p>}
      {integrationHasManualCode && (
        <p className="website-tool-note">
          This integration code was added manually and will not be overwritten. Edit it in{" "}
          <Link href={`/websites/${encodeURIComponent(websiteId)}/design/header`}>Header → Custom Code</Link>.
        </p>
      )}
      {fields.map((field) => {
        const entry = currentEntry(field.key);
        const value = values[field.key] ?? "";
        const location = field.integration
          ? field.defaultLocation
          : locations[field.key] ?? entry?.location ?? field.defaultLocation;
        const status = entry && (entry.value !== value || entry.location !== location)
          ? "pending"
          : entry?.status ?? "not-installed";
        const validationError = fieldErrors[field.key];
        const manuallyManaged = integrationHasManualCode;
        return (
          <div className="website-custom-code-field" key={field.key}>
            <div className="website-custom-code-heading">
              <label htmlFor={`custom-code-${field.key}`}>{field.label}</label>
              <span className={`website-custom-code-status is-${status}`}>
                {statusLabels[status]}
              </span>
              {entry && <span className="website-custom-code-source">{entry.source === "manual" ? "Manual" : "Managed integration"}</span>}
            </div>
            <p>{field.description}</p>
            {field.multiline ? (
              <textarea
                id={`custom-code-${field.key}`}
                maxLength={20000}
                onChange={(event) => {
                  setValues((current) => ({ ...current, [field.key]: event.target.value }));
                  setFieldErrors((current) => ({ ...current, [field.key]: undefined }));
                }}
                placeholder={field.placeholder}
                rows={field.key.startsWith("custom-") ? 5 : 3}
                value={value}
              />
            ) : (
              <input
                autoComplete="off"
                id={`custom-code-${field.key}`}
                maxLength={20000}
                onChange={(event) => {
                  setValues((current) => ({ ...current, [field.key]: event.target.value }));
                  setFieldErrors((current) => ({ ...current, [field.key]: undefined }));
                }}
                placeholder={field.placeholder}
                value={value}
              />
            )}
            <label className="website-custom-code-location">
              Placement
              <select
                disabled={field.integration}
                onChange={(event) => setLocations((current) => ({
                  ...current,
                  [field.key]: event.target.value as WebsiteCustomCodeLocation,
                }))}
                value={field.integration
                  ? field.defaultLocation
                  : location}
              >
                <option value="head">Head</option>
                <option value="body-start">Body start</option>
                <option value="body-end">Body end</option>
              </select>
            </label>
            {validationError && <p className="website-tool-error" role="alert">{validationError}</p>}
            <div className="website-custom-code-actions">
              {installLabel ? (
                field.key === fields[0]?.key ? (
                <button
                  className="primary-button"
                  disabled={isInstalling || Boolean(pendingKey) || Boolean(manuallyManaged)}
                  onClick={() => void installIntegration()}
                  type="button"
                >
                  {isInstalling ? <LoaderCircle className="website-creation-spinner" size={14} /> : <Code2 size={14} />}
                  {manuallyManaged ? "Added manually — manage in Header" : entry?.source === "automatic" ? "Update integration" : installLabel}
                </button>
                ) : null
              ) : (
                <button
                  className="secondary-button"
                  disabled={pendingKey === field.key || isInstalling}
                  onClick={() => void saveManual(field.key)}
                  type="button"
                >
                  {pendingKey === field.key ? <LoaderCircle className="website-creation-spinner" size={14} /> : <Save size={14} />}
                  Save code
                </button>
              )}
              {entry && (
                <button
                  aria-label={`Remove ${field.label}`}
                  className="secondary-button website-custom-code-remove"
                  disabled={pendingKey === field.key || isInstalling}
                  onClick={() => void removeEntry(field.key)}
                  type="button"
                >
                  <Trash2 size={14} /> Remove
                </button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
