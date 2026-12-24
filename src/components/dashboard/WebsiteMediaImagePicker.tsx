"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Images, LoaderCircle, X } from "lucide-react";
import { getWebsiteMedia, type WebsiteMedia } from "@/lib/auth-api";

export default function WebsiteMediaImagePicker({
  websiteId,
  value,
  disabled = false,
  onChange,
  onMediaSelected,
  label,
  emptyValueLabel,
  inheritedValue,
  inheritedValueLabel = "Using Single Post default",
  id,
}: {
  websiteId: string;
  id?: string;
  value: string | null;
  inheritedValue?: string | null;
  inheritedValueLabel?: string;
  disabled?: boolean;
  onChange: (value: string | null) => void;
  onMediaSelected?: (media: WebsiteMedia) => void;
  label: string;
  emptyValueLabel: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [media, setMedia] = useState<WebsiteMedia[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openPicker() {
    setIsLoading(true);
    setError(null);
    setIsOpen(true);
  }

  const isInherited = inheritedValue !== undefined && value === null;
  const previewValue = isInherited ? inheritedValue : value;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    getWebsiteMedia(websiteId)
      .then(({ media: items }) => {
        if (active) setMedia(items.filter((item) => item.mimeType.startsWith("image/")));
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load website media.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, websiteId]);

  return (
    <div className="website-media-image-picker" id={id} tabIndex={id ? -1 : undefined}>
      <span className="website-media-image-picker-label">{label}</span>
      {previewValue ? (
        <div className="website-media-image-picker-selected">
          <span aria-label="Selected image preview" className="website-media-image-picker-preview" role="img">
            <Image alt="" fill sizes="100px" src={previewValue} unoptimized />
          </span>
          {isInherited && <span className="website-media-image-picker-empty">{inheritedValueLabel}</span>}
          <button disabled={disabled} onClick={openPicker} type="button">Change image</button>
          {!isInherited && (
            <button disabled={disabled} onClick={() => onChange(null)} type="button">{emptyValueLabel}</button>
          )}
        </div>
      ) : (
        <div className="website-media-image-picker-selected">
          <span className="website-media-image-picker-empty">
            {isInherited ? `${inheritedValueLabel} (no image)` : emptyValueLabel}
          </span>
          <button disabled={disabled} onClick={openPicker} type="button">Choose image</button>
        </div>
      )}
      {isOpen && (
        <div
          className="website-builder-media-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section aria-labelledby="website-background-image-picker-title" aria-modal="true" className="website-builder-media-dialog" role="dialog">
            <header className="website-builder-media-dialog-header">
              <div><span className="card-kicker">WEBSITE MEDIA</span><h2 id="website-background-image-picker-title">Choose an image</h2></div>
              <button aria-label="Close media picker" className="website-builder-remove-section" onClick={() => setIsOpen(false)} type="button"><X size={15} /></button>
            </header>
            {isLoading ? (
              <div className="website-media-state" role="status"><LoaderCircle className="website-creation-spinner" size={17} /> Loading images...</div>
            ) : error ? (
              <p className="website-page-action-error" role="alert">{error}</p>
            ) : media.length ? (
              <div className="website-builder-media-grid">
                {media.map((item) => (
                  <button
                    aria-label={`Select ${item.title}`}
                    className="website-builder-media-option"
                    key={item.id}
                    onClick={() => {
                      onChange(item.url);
                      onMediaSelected?.(item);
                      setIsOpen(false);
                    }}
                    type="button"
                  >
                    <span className="website-builder-media-thumbnail">
                      <Image alt={item.altText || item.title} fill sizes="200px" src={item.url} unoptimized />
                    </span>
                    <span className="website-builder-media-title">{item.title}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="website-media-empty">
                <span className="website-media-empty-icon"><Images size={20} /></span>
                <strong>No images in this media library</strong>
                <p>Upload an image to this website&apos;s media library, then choose it here.</p>
                <Link className="secondary-button" href={`/websites/${encodeURIComponent(websiteId)}/media`}>Open media library</Link>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
