"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, ImagePlus, LoaderCircle, Pencil, Save, Trash2, Upload, X } from "lucide-react";
import Swal from "sweetalert2";
import {
  deleteWebsiteMedia,
  getWebsiteById,
  getWebsiteMedia,
  updateWebsiteMedia,
  uploadWebsiteMedia,
  type Website,
  type WebsiteMedia,
} from "@/lib/auth-api";

function formatFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function WebsiteMediaPage({ websiteId }: { websiteId: string }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [website, setWebsite] = useState<Website | null>(null);
  const [media, setMedia] = useState<WebsiteMedia[]>([]);
  const [canManage, setCanManage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [metadataForm, setMetadataForm] = useState({ title: "", altText: "", description: "" });
  const [isSavingMetadata, setIsSavingMetadata] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([getWebsiteById(websiteId), getWebsiteMedia(websiteId)])
      .then(([loadedWebsite, loadedMedia]) => {
        if (!active) return;
        setWebsite(loadedWebsite);
        setMedia(loadedMedia.media);
        setCanManage(loadedMedia.canManage);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load this website's media.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [websiteId]);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setError(null);
    setNotice(null);
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose an image smaller than 10 MB.");
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await uploadWebsiteMedia(websiteId, file);
      setMedia((current) => [uploaded, ...current]);
      setNotice("Image uploaded to this website's media library.");
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload this image.");
    } finally {
      setIsUploading(false);
    }
  }

  function openMetadataEditor(item: WebsiteMedia) {
    setEditingMediaId(item.id);
    setMetadataForm({
      title: item.title,
      altText: item.altText,
      description: item.description,
    });
    setError(null);
    setNotice(null);
  }

  async function handleSaveMetadata(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingMediaId) return;

    const title = metadataForm.title.trim();
    if (!title) {
      setError("Enter a title for this image.");
      return;
    }

    setIsSavingMetadata(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await updateWebsiteMedia(websiteId, editingMediaId, {
        ...metadataForm,
        title,
        altText: metadataForm.altText.trim(),
        description: metadataForm.description.trim(),
      });
      setMedia((current) =>
        current.map((item) => item.id === updated.id ? updated : item),
      );
      setEditingMediaId(null);
      setNotice("Image details saved.");
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Could not save image details.");
    } finally {
      setIsSavingMetadata(false);
    }
  }

  async function handleCopyUrl(item: WebsiteMedia) {
    setError(null);
    setNotice(null);
    try {
      await navigator.clipboard.writeText(item.url);
      setNotice(`Copied the URL for ${item.name}.`);
    } catch {
      setError("Could not copy the image URL. Check clipboard permissions and try again.");
    }
  }

  async function handleDelete(item: WebsiteMedia) {
    const result = await Swal.fire({
      icon: "warning",
      title: `Delete "${item.title}"?`,
      text: "This image will be permanently removed from this website's media library.",
      showCancelButton: true,
      confirmButtonText: "Delete image",
      cancelButtonText: "Keep image",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;

    setPendingDeleteId(item.id);
    setError(null);
    setNotice(null);
    try {
      await deleteWebsiteMedia(websiteId, item.id);
      setMedia((current) => current.filter((entry) => entry.id !== item.id));
      if (editingMediaId === item.id) setEditingMediaId(null);
      setNotice("Image deleted.");
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this image.");
    } finally {
      setPendingDeleteId(null);
    }
  }

  if (isLoading) {
    return <div className="website-media-state"><LoaderCircle className="website-creation-spinner" size={17} /> Loading media...</div>;
  }

  if (error && !website) {
    return <div className="website-media-state website-media-error" role="alert">{error}</div>;
  }

  return (
    <div className="dashboard-page website-media-page">
      <div className="page-heading-row website-media-heading">
        <div>
          <Link className="website-builder-back" href={`/websites/${encodeURIComponent(websiteId)}`}>
            <ArrowLeft size={14} /> Back to website
          </Link>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> WEBSITE MEDIA</div>
          <h1>{website?.name ?? "Media library"}</h1>
          <p>Upload and manage images used across this website.</p>
        </div>
        {canManage && (
          <>
            <input
              accept="image/jpeg,image/png,image/webp,image/gif"
              aria-label="Upload an image"
              className="sr-only"
              onChange={(event) => void handleUpload(event)}
              ref={fileInputRef}
              type="file"
            />
            <button
              className="primary-button heading-action"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              type="button"
            >
              {isUploading ? (
                <><LoaderCircle className="website-creation-spinner" size={15} /> Uploading</>
              ) : (
                <><Upload size={15} /> Upload image</>
              )}
            </button>
          </>
        )}
      </div>

      {error && <p className="website-page-action-error" role="alert">{error}</p>}
      {notice && <p className="website-media-notice" role="status">{notice}</p>}
      {!canManage && (
        <p className="website-media-readonly">You can view this media library, but don’t have permission to change it.</p>
      )}

      {media.length > 0 ? (
        <div className="website-media-grid">
          {media.map((item) => (
            <article className="website-media-card" key={item.id}>
              <div className="website-media-thumbnail">
                <Image alt={item.altText} fill src={item.url} title={item.title} unoptimized />
              </div>
              <div className="website-media-card-details">
                <strong title={item.title}>{item.title}</strong>
                <small>{item.name} · {formatFileSize(item.size)} · {item.mimeType}</small>
                <small>Alt text: {item.altText || "Not set"}</small>
                {item.description && <p>{item.description}</p>}
              </div>
              <div className="website-media-card-actions">
                <button className="website-page-action" onClick={() => void handleCopyUrl(item)} type="button">
                  <Copy size={13} /> Copy URL
                </button>
                {canManage && (
                  <>
                    <button
                      aria-label={`Edit details for ${item.title}`}
                      className="website-page-action"
                      onClick={() => openMetadataEditor(item)}
                      type="button"
                    >
                      <Pencil size={13} /> Details
                    </button>
                    <button
                      aria-label={`Delete ${item.title}`}
                      className="website-page-action website-page-action-danger"
                      disabled={pendingDeleteId === item.id}
                      onClick={() => void handleDelete(item)}
                      type="button"
                    >
                      {pendingDeleteId === item.id
                        ? <LoaderCircle className="website-creation-spinner" size={13} />
                        : <Trash2 size={13} />}
                    </button>
                  </>
                )}
              </div>
              {editingMediaId === item.id && (
                <form className="website-media-metadata-form" onSubmit={(event) => void handleSaveMetadata(event)}>
                  <label>
                    Title
                    <input
                      maxLength={255}
                      onChange={(event) => setMetadataForm((current) => ({ ...current, title: event.target.value }))}
                      required
                      value={metadataForm.title}
                    />
                  </label>
                  <label>
                    Alt text
                    <input
                      maxLength={255}
                      onChange={(event) => setMetadataForm((current) => ({ ...current, altText: event.target.value }))}
                      placeholder="Describe the image for screen readers"
                      value={metadataForm.altText}
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      maxLength={5000}
                      onChange={(event) => setMetadataForm((current) => ({ ...current, description: event.target.value }))}
                      rows={3}
                      value={metadataForm.description}
                    />
                  </label>
                  <div className="website-media-metadata-actions">
                    <button className="primary-button" disabled={isSavingMetadata} type="submit">
                      {isSavingMetadata ? <LoaderCircle className="website-creation-spinner" size={13} /> : <Save size={13} />}
                      Save details
                    </button>
                    <button
                      aria-label="Cancel editing image details"
                      className="website-page-action"
                      disabled={isSavingMetadata}
                      onClick={() => setEditingMediaId(null)}
                      type="button"
                    >
                      <X size={14} /> Cancel
                    </button>
                  </div>
                </form>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="website-media-empty">
          <span className="website-media-empty-icon"><ImagePlus size={20} /></span>
          <strong>No images yet</strong>
          <p>Images uploaded here will be stored with this website.</p>
          {canManage && (
            <button
              className="secondary-button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              type="button"
            >
              <Upload size={14} /> Upload your first image
            </button>
          )}
        </div>
      )}

      {canManage && <p className="website-media-upload-hint">JPEG, PNG, WebP, or GIF · up to 10 MB per image</p>}
    </div>
  );
}
