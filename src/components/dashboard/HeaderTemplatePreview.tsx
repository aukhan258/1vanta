"use client";

import type { CSSProperties } from "react";

export default function HeaderTemplatePreview({
  configuration,
}: {
  configuration: Record<string, unknown>;
}) {
  const getStringSetting = (key: string, fallback: string) => {
    const value = configuration[key];
    return typeof value === "string" ? value : fallback;
  };
  const primaryColor = getStringSetting("primaryColor", "#157e70");

  return (
    <div
      className={`master-template-preview header-preview header-preview-${getStringSetting("layout", "logo-left-navigation-right")}`}
      dir={getStringSetting("direction", "ltr")}
      style={{
        backgroundColor: getStringSetting("backgroundColor", "#ffffff"),
        color: getStringSetting("textColor", "#1c302c"),
        "--header-preview-button": getStringSetting("buttonColor", primaryColor),
        "--header-preview-button-text": getStringSetting("buttonTextColor", "#ffffff"),
      } as CSSProperties}
    >
      <div className="header-preview-brand">
        <span className="header-preview-mark" style={{ backgroundColor: primaryColor }}>1</span>
        <strong>Website name</strong>
      </div>
      <nav aria-label="Sample header navigation">
        <span>Home</span><span>About</span><span>Contact</span>
      </nav>
      <span className="header-preview-action">Get started</span>
    </div>
  );
}
