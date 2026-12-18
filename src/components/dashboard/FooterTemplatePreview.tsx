import Image from "next/image";

type FooterTemplatePreviewProps = {
  configuration: Record<string, unknown>;
  websiteName?: string;
  websiteMenuItems?: string[];
};

function getPreviewImageUrl(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

export default function FooterTemplatePreview({
  configuration,
  websiteName = "Website name",
  websiteMenuItems,
}: FooterTemplatePreviewProps) {
  const isWebsitePreview = websiteMenuItems !== undefined;
  const layout = configuration.layout === "two-columns"
    ? "two-columns"
    : configuration.layout === "four-columns"
      ? "four-columns"
      : "three-columns";
  const backgroundColor = typeof configuration.backgroundColor === "string"
    ? configuration.backgroundColor
    : "#172e2a";
  const textColor = typeof configuration.textColor === "string"
    ? configuration.textColor
    : "#eaf3f0";
  const linkColor = typeof configuration.linkColor === "string"
    ? configuration.linkColor
    : "#b7dfd2";
  const logoUrl = getPreviewImageUrl(configuration.logoUrl);
  const logoWidth = typeof configuration.logoWidth === "number"
    && Number.isFinite(configuration.logoWidth)
    && configuration.logoWidth > 0
    ? configuration.logoWidth
    : 36;
  const logoHeight = typeof configuration.logoHeight === "number"
    && Number.isFinite(configuration.logoHeight)
    && configuration.logoHeight > 0
    ? configuration.logoHeight
    : 36;
  const spacingCss = (key: string) => {
    const spacing = configuration[key];
    if (!spacing || typeof spacing !== "object" || Array.isArray(spacing)) return "0px";
    const values = spacing as Record<string, unknown>;
    return ["top", "right", "bottom", "left"]
      .map((side) => {
        const value = values[side];
        return `${typeof value === "number" && Number.isFinite(value) ? value : 0}px`;
      })
      .join(" ");
  };
  const description = typeof configuration.description === "string"
    ? configuration.description
    : "";
  const contactDetails = [
    typeof configuration.contactEmail === "string" ? configuration.contactEmail : "",
    typeof configuration.contactWhatsApp === "string"
      ? `WhatsApp: ${configuration.contactWhatsApp}`
      : "",
    typeof configuration.contactPhone === "string" ? configuration.contactPhone : "",
    typeof configuration.contactAddress === "string" ? configuration.contactAddress : "",
  ].filter(Boolean);
  const socialLinks = configuration.socialLinks && typeof configuration.socialLinks === "object"
    ? configuration.socialLinks as Record<string, unknown>
    : {};
  const socialLabels: Record<string, string> = {
    facebook: "Facebook",
    instagram: "Instagram",
    linkedin: "LinkedIn",
    youtube: "YouTube",
    tiktok: "TikTok",
  };
  const activeSocialLinks = Object.entries(socialLabels)
    .filter(([key]) => typeof socialLinks[key] === "string" && socialLinks[key])
    .map(([, label]) => label);
  let copyright = typeof configuration.copyrightTemplate === "string"
    ? configuration.copyrightTemplate
    : "© {CURRENT_YEAR} {WEBSITE_NAME}. All Rights Reserved. | Powered by 1Vanta";

  if (configuration.showPoweredBy === false) {
    copyright = copyright.replace(/\s*\|\s*Powered by 1Vanta/gi, "");
  }
  copyright = copyright
    .replaceAll("{CURRENT_YEAR}", String(new Date().getFullYear()))
    .replaceAll("{WEBSITE_NAME}", websiteName);

  return (
    <div
      className="master-template-preview footer-preview"
      dir={configuration.direction === "rtl" ? "rtl" : "ltr"}
      style={{ backgroundColor, color: textColor }}
    >
      <div className={`footer-preview-columns footer-preview-${layout}`}>
        {configuration.logoSection !== false && (
          <div>
            {configuration.showLogo !== false && (
              logoUrl
                ? <Image
                    alt=""
                    className="footer-preview-logo"
                    height={logoHeight}
                    src={logoUrl}
                    style={{ margin: spacingCss("logoMargin"), padding: spacingCss("logoPadding") }}
                    unoptimized
                    width={logoWidth}
                  />
                : <strong>{isWebsitePreview ? websiteName : "1Vanta site"}</strong>
            )}
            {(description || !isWebsitePreview) && (
              <span>{description || "Thoughtful design, made simple."}</span>
            )}
          </div>
        )}
        {configuration.navigationSections !== false && (
          <div>
            <strong>Explore</strong>
            {(websiteMenuItems ?? ["Home", "About"]).length > 0
              ? (websiteMenuItems ?? ["Home", "About"]).map((label, index) => (
                  <span key={`${label}-${index}`} style={{ color: linkColor }}>{label}</span>
                ))
              : <span>No menu links added</span>}
          </div>
        )}
        {configuration.contactSection !== false && (
          <div>
            <strong>Contact</strong>
            {(isWebsitePreview ? contactDetails : ["hello@example.com"]).length > 0
              ? (isWebsitePreview ? contactDetails : ["hello@example.com"]).map((detail, index) => (
                  <span key={`${detail}-${index}`} style={{ color: linkColor }}>{detail}</span>
                ))
              : <span>No contact details added</span>}
          </div>
        )}
        {configuration.socialSection === true && (
          <div>
            <strong>Connect</strong>
            {(isWebsitePreview ? activeSocialLinks : ["Social links"]).length > 0
              ? (isWebsitePreview ? activeSocialLinks : ["Social links"]).map((label) => (
                  <span key={label} style={{ color: linkColor }}>{label}</span>
                ))
              : <span>No social links added</span>}
          </div>
        )}
      </div>
      <div className="footer-preview-copyright" style={{ color: linkColor }}>{copyright}</div>
    </div>
  );
}
