"use client";

import { useEffect, useRef, useState } from "react";
import { Link2, LoaderCircle, X } from "lucide-react";
import {
  startWebsiteAnalyticsConnection,
  startWebsiteSearchConsoleConnection,
} from "@/lib/auth-api";

type GoogleService = "analytics" | "search-console";

export default function GoogleOAuthConnectButton({
  websiteId,
  service,
  connected,
  disabled = false,
  label,
  onConnected,
}: {
  websiteId: string;
  service: GoogleService;
  connected: boolean;
  disabled?: boolean;
  label?: string;
  onConnected: () => void;
}) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const popup = useRef<Window | null>(null);
  const callbackOrigin = useRef<string | null>(null);
  const onConnectedRef = useRef(onConnected);
  const serviceName =
    service === "analytics" ? "Google Analytics 4" : "Google Search Console";

  useEffect(() => {
    onConnectedRef.current = onConnected;
  }, [onConnected]);

  useEffect(() => {
    if (!isModalOpen) return;

    function handleOAuthMessage(event: MessageEvent<unknown>) {
      if (
        event.origin !== callbackOrigin.current
        || event.source !== popup.current
        || !event.data
        || typeof event.data !== "object"
      ) {
        return;
      }

      const message = event.data as Record<string, unknown>;
      if (
        message.type !== "google-search-console-oauth"
        || message.websiteId !== websiteId
        || (message.status !== "connected" && message.status !== "error")
      ) {
        return;
      }

      popup.current = null;
      callbackOrigin.current = null;
      setIsModalOpen(false);
      setIsConnecting(false);
      if (message.status === "connected") {
        setError(null);
        onConnectedRef.current();
      } else {
        setError(`${serviceName} authorization did not complete. Please try again.`);
      }
    }

    const closeCheck = window.setInterval(() => {
      if (popup.current?.closed) {
        popup.current = null;
        setIsModalOpen(false);
        setIsConnecting(false);
        setError("Google authorization was closed before completion.");
      }
    }, 500);

    window.addEventListener("message", handleOAuthMessage);
    return () => {
      window.removeEventListener("message", handleOAuthMessage);
      window.clearInterval(closeCheck);
    };
  }, [isModalOpen, serviceName, websiteId]);

  async function connect() {
    const authPopup = window.open(
      "about:blank",
      "google-search-console",
      "popup,width=600,height=720",
    );
    if (!authPopup) {
      setError("Allow pop-up windows for this site, then try connecting again.");
      return;
    }

    popup.current = authPopup;
    setError(null);
    setIsConnecting(true);
    setIsModalOpen(true);

    try {
      const authorizationUrl = new URL(
        service === "analytics"
          ? await startWebsiteAnalyticsConnection(websiteId)
          : await startWebsiteSearchConsoleConnection(websiteId),
      );
      const redirectUri = authorizationUrl.searchParams.get("redirect_uri");
      if (!redirectUri) {
        throw new Error("Google authorization is missing its callback URL.");
      }
      callbackOrigin.current = new URL(redirectUri).origin;
      authPopup.location.href = authorizationUrl.toString();
    } catch (connectError: unknown) {
      authPopup.close();
      popup.current = null;
      callbackOrigin.current = null;
      setIsModalOpen(false);
      setIsConnecting(false);
      setError(
        connectError instanceof Error
          ? connectError.message
          : `Could not start ${serviceName} authorization.`,
      );
    }
  }

  function closeModal() {
    popup.current?.close();
    popup.current = null;
    callbackOrigin.current = null;
    setIsModalOpen(false);
    setIsConnecting(false);
  }

  return (
    <>
      <button
        className="primary-button website-search-console-connect"
        disabled={disabled || isConnecting}
        onClick={connect}
        type="button"
      >
        {isConnecting ? (
          <LoaderCircle className="website-creation-spinner" size={15} />
        ) : (
          <Link2 size={15} />
        )}
        {isConnecting
          ? "Connecting..."
          : label ?? (connected ? "Reconnect with Google" : "Connect with Google")}
      </button>
      {error && <p className="website-search-console-feedback" role="status">{error}</p>}
      {isModalOpen && (
        <div
          className="website-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            aria-labelledby={`${service}-oauth-title`}
            aria-modal="true"
            className="website-modal website-search-console-modal"
            role="dialog"
          >
            <header className="website-modal-header">
              <div>
                <span className="card-kicker">{serviceName.toUpperCase()}</span>
                <h2 id={`${service}-oauth-title`}>Connect your Google account</h2>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button website-modal-close"
                onClick={closeModal}
                type="button"
              >
                <X size={19} />
              </button>
            </header>
            <div className="website-add-domain-modal-content">
              <p>
                Complete authorization in the Google sign-in window. This page
                will update when the connection is complete.
              </p>
              <div className="website-search-console-modal-progress" role="status">
                <LoaderCircle className="website-creation-spinner" size={18} />
                Waiting for Google authorization...
              </div>
              <div className="website-form-actions">
                <button className="secondary-button" onClick={closeModal} type="button">
                  Cancel
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
