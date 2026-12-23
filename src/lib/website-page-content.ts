import type { CSSProperties } from "react";

export type WebsitePageSectionType =
  | "hero"
  | "text"
  | "image"
  | "features"
  | "callToAction"
  | "columns";

export type WebsitePageSectionInteraction = "none" | "revealOnScroll";
export type WebsitePageBuilderElementType =
  | "container"
  | "heading"
  | "text"
  | "image"
  | "carousel"
  | "testimonialCarousel"
  | "accordion"
  | "button"
  | "features"
  | "anchor"
  | "video"
  | "divider"
  | "spacer"
  | "icon"
  | "htmlElement"
  | "legacySection";

export const websitePageHtmlElementTags = [
  "address",
  "article",
  "aside",
  "blockquote",
  "button",
  "code",
  "div",
  "em",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "header",
  "label",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "small",
  "span",
  "strong",
  "time",
  "ul",
] as const;

export type WebsitePageHtmlElementTag = typeof websitePageHtmlElementTags[number];

export type WebsitePageCarouselSlide = {
  imageUrl: string;
  heading: string;
  caption: string;
};

export type WebsitePageTestimonial = {
  quote: string;
  name: string;
  role: string;
};

export type WebsitePageAccordionItem = {
  title: string;
  content: string;
};

export type WebsitePageCarouselStyle = "2d" | "3d";
export type WebsitePageCarouselDesignTarget =
  | "carousel"
  | "heading"
  | "caption"
  | "textBox"
  | "navigation"
  | "indicators";

export type WebsitePageCarouselBoxShadow = "none" | "soft" | "medium" | "strong";

export type WebsitePageCarouselBoxSpacing = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type WebsitePageCarouselTextBoxDesign = {
  width: number;
  height: number;
  alignment: "left" | "center" | "right";
  margin: WebsitePageCarouselBoxSpacing;
  padding: WebsitePageCarouselBoxSpacing;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  boxShadow: WebsitePageCarouselBoxShadow;
};

export type WebsitePageCarouselDesign = {
  headingColor: string;
  headingFontSize: number;
  headingFontWeight: number;
  captionColor: string;
  captionFontSize: number;
  captionFontWeight: number;
  textBox: WebsitePageCarouselTextBoxDesign;
  headingAlign: "left" | "center" | "right";
  captionAlign: "left" | "center" | "right";
  navIconColor: string;
  navBackgroundColor: string;
  navIconSize: number;
  navButtonSize: number;
  dotColor: string;
  activeDotColor: string;
  dotSize: number;
};

const defaultWebsitePageCarouselTextBox: WebsitePageCarouselTextBoxDesign = {
  width: 100,
  height: 0,
  alignment: "left",
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
  padding: { top: 24, right: 24, bottom: 24, left: 24 },
  backgroundColor: "transparent",
  borderColor: "#ffffff",
  borderWidth: 0,
  borderRadius: 0,
  boxShadow: "none",
};

export const defaultWebsitePageCarouselDesign: WebsitePageCarouselDesign = {
  headingColor: "#ffffff",
  headingFontSize: 34,
  headingFontWeight: 700,
  captionColor: "#ffffff",
  captionFontSize: 15,
  captionFontWeight: 400,
  textBox: {
    ...defaultWebsitePageCarouselTextBox,
    margin: { ...defaultWebsitePageCarouselTextBox.margin },
    padding: { ...defaultWebsitePageCarouselTextBox.padding },
  },
  headingAlign: "left",
  captionAlign: "left",
  navIconColor: "#ffffff",
  navBackgroundColor: "#17241f",
  navIconSize: 18,
  navButtonSize: 38,
  dotColor: "#17241f",
  activeDotColor: "#ffffff",
  dotSize: 8,
};

export type WebsitePageBuilderElement = {
  id: string;
  type: WebsitePageBuilderElementType;
  children: WebsitePageBuilderElement[];
  tag: WebsitePageHtmlElementTag;
  heading: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  videoUrl: string;
  backgroundImageUrl: string;
  buttonText: string;
  buttonUrl: string;
  items: string[];
  accordionItems: WebsitePageAccordionItem[];
  carouselSlides: WebsitePageCarouselSlide[];
  testimonials: WebsitePageTestimonial[];
  autoplayEnabled: boolean;
  autoplayIntervalMs: number;
  carouselStyle: WebsitePageCarouselStyle;
  carouselDesign: WebsitePageCarouselDesign;
  itemBackgroundImageUrls: string[];
  columns: number;
  columnWidths: number[];
  direction: "row" | "column";
  customCss: string;
  hoverCss: string;
  tabletCss: string;
  mobileCss: string;
  customClass: string;
  customId: string;
  interaction: WebsitePageSectionInteraction;
  legacySection: WebsitePageSection | null;
};

export type WebsitePageColumn = {
  id: string;
  heading: string;
  body: string;
  backgroundImageUrl: string;
};

export type WebsitePageSection = {
  id: string;
  type: WebsitePageSectionType;
  heading: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  backgroundImageUrl: string;
  buttonText: string;
  buttonUrl: string;
  items: string[];
  itemBackgroundImageUrls: string[];
  columns: WebsitePageColumn[];
  customCss: string;
  interaction: WebsitePageSectionInteraction;
};

type StoredWebsitePageContent = {
  version: 1;
  sections: WebsitePageSection[];
};

type StoredWebsitePageBuilderContent = {
  version: 3;
  elements: WebsitePageBuilderElement[];
  customCode?: WebsitePageBuilderCustomCode;
  showPageTitle?: boolean;
};

export type WebsitePageBuilderCustomCode = {
  html: string;
  css: string;
  javascript: string;
};

const sectionTypes: WebsitePageSectionType[] = [
  "hero",
  "text",
  "image",
  "features",
  "callToAction",
  "columns",
];

const sectionInteractions: WebsitePageSectionInteraction[] = [
  "none",
  "revealOnScroll",
];

const builderElementTypes: WebsitePageBuilderElementType[] = [
  "container",
  "heading",
  "text",
  "image",
  "carousel",
  "testimonialCarousel",
  "accordion",
  "button",
  "features",
  "anchor",
  "video",
  "divider",
  "spacer",
  "icon",
  "htmlElement",
  "legacySection",
];

const defaultCustomCode: WebsitePageBuilderCustomCode = {
  html: "",
  css: "",
  javascript: "",
};

export const websitePageSectionRootClass = "website-page-builder-section";
export const websitePageSectionRowClass = "website-page-builder-row";
export const websitePageSectionContainerClass = "website-page-builder-container";
export const websitePageSectionColumnClass = "website-page-builder-column";
export const websitePageFluidContainerClass = "website-page-container-fluid";

function isBuilderElementType(value: unknown): value is WebsitePageBuilderElementType {
  return typeof value === "string" &&
    builderElementTypes.some((type) => type === value);
}

function normalizeCarouselSlide(value: unknown): WebsitePageCarouselSlide | null {
  if (
    !isRecord(value) ||
    typeof value.imageUrl !== "string" ||
    typeof value.heading !== "string" ||
    typeof value.caption !== "string"
  ) {
    return null;
  }
  return {
    imageUrl: value.imageUrl,
    heading: value.heading,
    caption: value.caption,
  };
}

function normalizeTestimonial(value: unknown): WebsitePageTestimonial | null {
  if (
    !isRecord(value) ||
    typeof value.quote !== "string" ||
    typeof value.name !== "string" ||
    typeof value.role !== "string"
  ) {
    return null;
  }
  return {
    quote: value.quote,
    name: value.name,
    role: value.role,
  };
}

const defaultWebsitePageTestimonials: WebsitePageTestimonial[] = [
  {
    quote: "Add a genuine customer quote here.",
    name: "Customer name",
    role: "Role or company",
  },
  {
    quote: "Replace this with another customer's feedback.",
    name: "Customer name",
    role: "Role or company",
  },
  {
    quote: "Add another testimonial from a real customer.",
    name: "Customer name",
    role: "Role or company",
  },
];

const defaultWebsitePageAccordionItems: WebsitePageAccordionItem[] = [
  {
    title: "What is included?",
    content: "Add details about what your product or service includes.",
  },
  {
    title: "How does it work?",
    content: "Explain the steps or process so visitors know what to expect.",
  },
  {
    title: "Who is it for?",
    content: "Describe who can benefit and how to get started.",
  },
];

function isWebsitePageAccordionItems(
  value: unknown,
): value is WebsitePageAccordionItem[] {
  return Array.isArray(value) &&
    value.every((item) =>
      isRecord(item) &&
      typeof item.title === "string" &&
      typeof item.content === "string",
    );
}

function normalizeAccordionItems(
  value: unknown,
  type: WebsitePageBuilderElementType,
): WebsitePageAccordionItem[] | null {
  if (value === undefined) {
    return type === "accordion"
      ? defaultWebsitePageAccordionItems.map((item) => ({ ...item }))
      : [];
  }
  return isWebsitePageAccordionItems(value) ? value : null;
}

function isCarouselStyle(value: unknown): value is WebsitePageCarouselStyle {
  return value === "2d" || value === "3d";
}

function safeCarouselColor(
  value: unknown,
  fallback: string,
  allowTransparent = false,
) {
  if (allowTransparent && value === "transparent") return "transparent";
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value)
    ? value
    : fallback;
}

function safeCarouselNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
) {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : fallback;
}

function normalizeCarouselBoxSpacing(
  value: unknown,
  fallback: WebsitePageCarouselBoxSpacing,
): WebsitePageCarouselBoxSpacing {
  if (typeof value === "number") {
    const spacing = safeCarouselNumber(value, 0, 60, fallback.top);
    return { top: spacing, right: spacing, bottom: spacing, left: spacing };
  }
  const sides = isRecord(value) ? value : {};
  return {
    top: safeCarouselNumber(sides.top, 0, 60, fallback.top),
    right: safeCarouselNumber(sides.right, 0, 60, fallback.right),
    bottom: safeCarouselNumber(sides.bottom, 0, 60, fallback.bottom),
    left: safeCarouselNumber(sides.left, 0, 60, fallback.left),
  };
}

function isSameCarouselBoxSpacing(
  first: WebsitePageCarouselBoxSpacing,
  second: WebsitePageCarouselBoxSpacing,
) {
  return first.top === second.top &&
    first.right === second.right &&
    first.bottom === second.bottom &&
    first.left === second.left;
}

function isSameCarouselTextBoxValue(first: unknown, second: unknown) {
  if (isRecord(first) && isRecord(second)) {
    return first.top === second.top &&
      first.right === second.right &&
      first.bottom === second.bottom &&
      first.left === second.left;
  }
  return first === second;
}

function normalizeCarouselTextBox(
  value: unknown,
  fallback: WebsitePageCarouselTextBoxDesign,
): WebsitePageCarouselTextBoxDesign {
  const box = isRecord(value) ? value : {};
  const shadow = box.boxShadow === "soft" ||
    box.boxShadow === "medium" ||
    box.boxShadow === "strong"
    ? box.boxShadow
    : "none";
  return {
    width: safeCarouselNumber(box.width, 20, 100, fallback.width),
    height: safeCarouselNumber(box.height, 0, 240, fallback.height),
    alignment: box.alignment === "center" || box.alignment === "right"
      ? box.alignment
      : "left",
    margin: normalizeCarouselBoxSpacing(box.margin, fallback.margin),
    padding: normalizeCarouselBoxSpacing(box.padding, fallback.padding),
    backgroundColor: safeCarouselColor(
      box.backgroundColor,
      fallback.backgroundColor,
      true,
    ),
    borderColor: safeCarouselColor(box.borderColor, fallback.borderColor),
    borderWidth: safeCarouselNumber(box.borderWidth, 0, 8, fallback.borderWidth),
    borderRadius: safeCarouselNumber(box.borderRadius, 0, 40, fallback.borderRadius),
    boxShadow: shadow,
  };
}

function isSameCarouselTextBox(
  first: WebsitePageCarouselTextBoxDesign,
  second: WebsitePageCarouselTextBoxDesign,
) {
  return first.width === second.width &&
    first.height === second.height &&
    first.alignment === second.alignment &&
  isSameCarouselBoxSpacing(first.margin, second.margin) &&
  isSameCarouselBoxSpacing(first.padding, second.padding) &&
    first.backgroundColor === second.backgroundColor &&
    first.borderColor === second.borderColor &&
    first.borderWidth === second.borderWidth &&
    first.borderRadius === second.borderRadius &&
    first.boxShadow === second.boxShadow;
}

export function websitePageCarouselBoxShadow(
  value: WebsitePageCarouselBoxShadow,
) {
  switch (value) {
    case "soft": return "0 2px 8px #00000033";
    case "medium": return "0 5px 16px #00000040";
    case "strong": return "0 10px 24px #00000055";
    default: return "none";
  }
}

function normalizeCarouselDesign(value: unknown): WebsitePageCarouselDesign {
  const design = isRecord(value) ? value : {};
  const defaultBox = defaultWebsitePageCarouselDesign.textBox;
  const legacyDefaultBox = {
    ...defaultBox,
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
  };
  const headingBox = normalizeCarouselTextBox(design.headingBox, legacyDefaultBox);
  const captionBox = normalizeCarouselTextBox(design.captionBox, legacyDefaultBox);
  const hasLegacyBoxCustomization =
    !isSameCarouselTextBox(headingBox, legacyDefaultBox) ||
    !isSameCarouselTextBox(captionBox, legacyDefaultBox);
  const legacyBoxValue = <Key extends keyof WebsitePageCarouselTextBoxDesign>(
    property: Key,
  ): WebsitePageCarouselTextBoxDesign[Key] =>
    !isSameCarouselTextBoxValue(headingBox[property], legacyDefaultBox[property])
      ? headingBox[property]
      : !isSameCarouselTextBoxValue(captionBox[property], legacyDefaultBox[property])
        ? captionBox[property]
        : defaultBox[property];
  const legacyTextBox = {
    width: legacyBoxValue("width"),
    height: legacyBoxValue("height"),
    alignment: legacyBoxValue("alignment"),
    margin: legacyBoxValue("margin"),
    padding: legacyBoxValue("padding"),
    backgroundColor: legacyBoxValue("backgroundColor"),
    borderColor: legacyBoxValue("borderColor"),
    borderWidth: legacyBoxValue("borderWidth"),
    borderRadius: legacyBoxValue("borderRadius"),
    boxShadow: legacyBoxValue("boxShadow"),
  };
  const legacyAlignment = design.textAlign === "center" || design.textAlign === "right"
    ? design.textAlign
    : "left";
  const alignment = (property: string) => {
    const current = design[property];
    return current === "left" || current === "center" || current === "right"
      ? current
      : legacyAlignment;
  };
  return {
    headingColor: safeCarouselColor(design.headingColor, defaultWebsitePageCarouselDesign.headingColor),
    headingFontSize: safeCarouselNumber(design.headingFontSize, 12, 64, defaultWebsitePageCarouselDesign.headingFontSize),
    headingFontWeight: safeCarouselNumber(design.headingFontWeight, 300, 900, defaultWebsitePageCarouselDesign.headingFontWeight),
    captionColor: safeCarouselColor(design.captionColor, defaultWebsitePageCarouselDesign.captionColor),
    captionFontSize: safeCarouselNumber(design.captionFontSize, 10, 28, defaultWebsitePageCarouselDesign.captionFontSize),
    captionFontWeight: safeCarouselNumber(design.captionFontWeight, 300, 900, defaultWebsitePageCarouselDesign.captionFontWeight),
    textBox: normalizeCarouselTextBox(
      design.textBox ?? (hasLegacyBoxCustomization ? legacyTextBox : defaultBox),
      defaultBox,
    ),
    headingAlign: alignment("headingAlign"),
    captionAlign: alignment("captionAlign"),
    navIconColor: safeCarouselColor(design.navIconColor, defaultWebsitePageCarouselDesign.navIconColor),
    navBackgroundColor: safeCarouselColor(design.navBackgroundColor, defaultWebsitePageCarouselDesign.navBackgroundColor),
    navIconSize: safeCarouselNumber(design.navIconSize, 12, 30, defaultWebsitePageCarouselDesign.navIconSize),
    navButtonSize: safeCarouselNumber(design.navButtonSize, 30, 58, defaultWebsitePageCarouselDesign.navButtonSize),
    dotColor: safeCarouselColor(design.dotColor, defaultWebsitePageCarouselDesign.dotColor),
    activeDotColor: safeCarouselColor(design.activeDotColor, defaultWebsitePageCarouselDesign.activeDotColor),
    dotSize: safeCarouselNumber(design.dotSize, 6, 14, defaultWebsitePageCarouselDesign.dotSize),
  };
}

function isSectionType(value: unknown): value is WebsitePageSectionType {
  return typeof value === "string" && sectionTypes.some((type) => type === value);
}

function isSectionInteraction(
  value: unknown,
): value is WebsitePageSectionInteraction {
  return typeof value === "string" &&
    sectionInteractions.some((interaction) => interaction === value);
}

function isWebsitePageHtmlElementTag(value: unknown): value is WebsitePageHtmlElementTag {
  return typeof value === "string" &&
    websitePageHtmlElementTags.some((tag) => tag === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function safeWebsitePageImageUrl(value: string) {
  const url = value.trim();
  if (!url) return null;

  if (url.startsWith("/") && !url.startsWith("//")) {
    try {
      const parsed = new URL(url, "https://1vanto.invalid");
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return null;
    }
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function isSafeColor(value: string) {
  return /^#[\da-f]{3,8}$/i.test(value) ||
    /^(?:rgb|rgba|hsl|hsla)\([\d\s.,%+-]+\)$/i.test(value) ||
    /^[a-z]{3,20}$/i.test(value);
}

function isSafeLength(value: string) {
  return /^(?:0|auto|fit-content|max-content|min-content|(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%|vw|vh))$/i.test(value);
}

function isSafePositionOffset(value: string) {
  return /^-?(?:0|(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%|vw|vh))$/i.test(value);
}

function isSafeSpacing(value: string) {
  const parts = value.split(/\s+/);
  return parts.length <= 4 && parts.every(isSafeLength);
}

function isSafeTransform(value: string) {
  if (value.toLowerCase() === "none") return true;
  return value.split(/\s+/).every((transform) =>
    /^(?:perspective\([1-9]\d{0,3}(?:\.\d+)?px\)|(?:rotate|rotateX|rotateY|rotateZ|skewX|skewY)\(-?(?:\d+(?:\.\d+)?|\.\d+)deg\)|translateZ\(-?(?:\d+(?:\.\d+)?|\.\d+)px\)|scale\((?:0\.98|1\.05)\)|translateY\(-4px\))$/i.test(transform),
  );
}

export function parseWebsitePageSectionCss(css: string): {
  style: CSSProperties;
  error: string | null;
} {
  if (!css.trim()) return { style: {}, error: null };
  if (css.length > 1600) {
    return { style: {}, error: "Custom CSS must be 1600 characters or fewer." };
  }

  const style: CSSProperties = {};
  let hasInvalidDeclaration = false;

  for (const declaration of css.split(";").map((part) => part.trim()).filter(Boolean)) {
    const separator = declaration.indexOf(":");
    if (separator <= 0) {
      hasInvalidDeclaration = true;
      continue;
    }

    const property = declaration.slice(0, separator).trim().toLowerCase();
    const value = declaration.slice(separator + 1).trim();
    if (!value) {
      hasInvalidDeclaration = true;
      continue;
    }

    switch (property) {
      case "color":
        if (isSafeColor(value)) style.color = value;
        else hasInvalidDeclaration = true;
        break;
      case "background-color":
        if (isSafeColor(value)) style.backgroundColor = value;
        else hasInvalidDeclaration = true;
        break;
      case "padding":
        if (isSafeSpacing(value)) style.padding = value;
        else hasInvalidDeclaration = true;
        break;
      case "padding-top":
        if (isSafeLength(value)) style.paddingTop = value;
        else hasInvalidDeclaration = true;
        break;
      case "padding-right":
        if (isSafeLength(value)) style.paddingRight = value;
        else hasInvalidDeclaration = true;
        break;
      case "padding-bottom":
        if (isSafeLength(value)) style.paddingBottom = value;
        else hasInvalidDeclaration = true;
        break;
      case "padding-left":
        if (isSafeLength(value)) style.paddingLeft = value;
        else hasInvalidDeclaration = true;
        break;
      case "border-radius":
        if (isSafeSpacing(value)) style.borderRadius = value;
        else hasInvalidDeclaration = true;
        break;
      case "font-size":
        if (isSafeLength(value)) style.fontSize = value;
        else hasInvalidDeclaration = true;
        break;
      case "font-weight":
        if (/^(?:normal|bold|[1-9]00)$/i.test(value)) {
          const fontWeight = value.toLowerCase();
          style.fontWeight = fontWeight === "normal" || fontWeight === "bold"
            ? fontWeight
            : Number(fontWeight);
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "line-height":
        if (/^(?:normal|\d+(?:\.\d+)?(?:px|rem|em|%)?)$/i.test(value)) {
          style.lineHeight = value;
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "text-align":
        if (/^(?:left|right|center|justify|start|end)$/i.test(value)) {
          style.textAlign = value as CSSProperties["textAlign"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "text-decoration":
        if (/^(?:none|underline|overline|line-through)$/i.test(value)) {
          style.textDecoration = value as CSSProperties["textDecoration"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "width":
      case "height":
      case "min-width":
      case "max-width":
      case "min-height":
      case "max-height":
      case "top":
      case "right":
      case "bottom":
      case "left":
      case "margin":
      case "margin-top":
      case "margin-right":
      case "margin-bottom":
      case "margin-left":
      case "gap":
        if (property === "margin" ? isSafeSpacing(value) :
          ["top", "right", "bottom", "left"].includes(property)
            ? isSafePositionOffset(value)
            : isSafeLength(value)) {
          const cssProperty = property.replace(/-([a-z])/g, (_, letter: string) =>
            letter.toUpperCase(),
          );
          Object.assign(style, { [cssProperty]: value });
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "font-family":
        if (/^[\w\s,"'-]{1,100}$/.test(value)) style.fontFamily = value;
        else hasInvalidDeclaration = true;
        break;
      case "border":
        if (/^(?:none|\d+(?:\.\d+)?px\s+(?:solid|dashed|dotted)\s+(?:#[\da-f]{3,8}|[a-z]{3,20}|rgba?\([\d\s.,%+-]+\)))$/i.test(value)) {
          style.border = value;
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "box-shadow":
        if (/^(?:none|(?:\d+(?:\.\d+)?px\s+){2,4}(?:#[\da-f]{3,8}|rgba?\([\d\s.,%+-]+\)))$/i.test(value)) {
          style.boxShadow = value;
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "opacity":
        if (/^(?:0|1|0?\.\d+)$/.test(value)) style.opacity = Number(value);
        else hasInvalidDeclaration = true;
        break;
      case "z-index":
        if (/^-?\d{1,5}$/.test(value) && Math.abs(Number(value)) <= 10000) {
          style.zIndex = Number(value);
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "display":
        if (/^(?:block|inline|inline-block|flex|inline-flex|grid|none)$/i.test(value)) {
          style.display = value as CSSProperties["display"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "position":
        if (/^(?:static|relative|absolute|sticky)$/i.test(value)) {
          style.position = value as CSSProperties["position"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "overflow":
        if (/^(?:visible|hidden|clip|scroll|auto)$/i.test(value)) {
          style.overflow = value as CSSProperties["overflow"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "align-items":
        if (/^(?:stretch|start|end|center|flex-start|flex-end|baseline)$/i.test(value)) {
          style.alignItems = value as CSSProperties["alignItems"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "align-self":
        if (/^(?:auto|stretch|start|end|center|flex-start|flex-end|self-start|self-end|baseline|normal)$/i.test(value)) {
          style.alignSelf = value as CSSProperties["alignSelf"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "justify-self":
        if (/^(?:auto|normal|stretch|start|end|center|flex-start|flex-end|self-start|self-end|left|right|baseline)$/i.test(value)) {
          style.justifySelf = value as CSSProperties["justifySelf"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "transform":
        if (isSafeTransform(value)) {
          style.transform = value;
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "perspective":
        if (/^(?:[1-9]\d{0,3})(?:\.\d+)?px$/i.test(value)) {
          style.perspective = value;
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "clip-path": {
        const polygon = /^polygon\(\s*(\d{1,3}(?:\.\d+)?% \d{1,3}(?:\.\d+)?%)(?:\s*,\s*\d{1,3}(?:\.\d+)?% \d{1,3}(?:\.\d+)?%){3}\s*\)$/i;
        const coordinates = value.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
        if (
          polygon.test(value) &&
          coordinates.length === 8 &&
          coordinates.every((coordinate) => coordinate >= 0 && coordinate <= 100)
        ) {
          style.clipPath = value;
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      }
      case "flex-direction":
        if (/^(?:row|row-reverse|column|column-reverse)$/i.test(value)) {
          style.flexDirection = value as CSSProperties["flexDirection"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "flex-wrap":
        if (/^(?:nowrap|wrap|wrap-reverse)$/i.test(value)) {
          style.flexWrap = value as CSSProperties["flexWrap"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "grid-auto-flow":
        if (/^(?:row|column|dense|row dense|column dense)$/i.test(value)) {
          style.gridAutoFlow = value as CSSProperties["gridAutoFlow"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "justify-content":
        if (/^(?:start|end|center|space-between|space-around|space-evenly|flex-start|flex-end)$/i.test(value)) {
          style.justifyContent = value as CSSProperties["justifyContent"];
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      case "grid-template-columns":
        if (
          /^(?:repeat\(\s*(?:[1-9]|1[0-2])\s*,\s*minmax\(0\s*,\s*1fr\)\s*\)|(?:minmax\(0,\s*1fr\)\s*){1,12})$/i.test(value) ||
          value.split(/\s+/).length <= 12 &&
            value.split(/\s+/).every((column) =>
              /^(?:\d+(?:\.\d+)?|\.\d+)%$/.test(column) &&
              Number.parseFloat(column) > 0 &&
              Number.parseFloat(column) <= 100,
            )
        ) {
          style.gridTemplateColumns = value;
        } else {
          hasInvalidDeclaration = true;
        }
        break;
      default:
        hasInvalidDeclaration = true;
    }
  }

  return {
    style: hasInvalidDeclaration ? {} : style,
    error: hasInvalidDeclaration
      ? "One or more CSS declarations are invalid or unsupported."
      : null,
  };
}

function normalizeColumn(value: unknown): WebsitePageColumn | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.heading !== "string" ||
    typeof value.body !== "string" ||
    (value.backgroundImageUrl !== undefined && typeof value.backgroundImageUrl !== "string")
  ) {
    return null;
  }

  return {
    id: value.id,
    heading: value.heading,
    body: value.body,
    backgroundImageUrl: typeof value.backgroundImageUrl === "string"
      ? value.backgroundImageUrl
      : "",
  };
}

function normalizeSection(value: unknown): WebsitePageSection | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isSectionType(value.type) ||
    typeof value.heading !== "string" ||
    typeof value.body !== "string" ||
    typeof value.imageUrl !== "string" ||
    typeof value.imageAlt !== "string" ||
    (value.backgroundImageUrl !== undefined && typeof value.backgroundImageUrl !== "string") ||
    typeof value.buttonText !== "string" ||
    typeof value.buttonUrl !== "string" ||
    (value.customCss !== undefined && typeof value.customCss !== "string") ||
    (value.interaction !== undefined && !isSectionInteraction(value.interaction)) ||
    !Array.isArray(value.items) ||
    value.items.some((item) => typeof item !== "string") ||
    (value.itemBackgroundImageUrls !== undefined &&
      (!Array.isArray(value.itemBackgroundImageUrls) ||
        value.itemBackgroundImageUrls.some((url) => typeof url !== "string"))) ||
    (value.columns !== undefined && !Array.isArray(value.columns))
  ) {
    return null;
  }

  const columns = Array.isArray(value.columns)
    ? value.columns.map(normalizeColumn)
    : [];
  if (
    columns.some((column) => column === null) ||
    (value.type === "columns" && (columns.length < 1 || columns.length > 6))
  ) {
    return null;
  }

  return {
    id: value.id,
    type: value.type,
    heading: value.heading,
    body: value.body,
    imageUrl: value.imageUrl,
    imageAlt: value.imageAlt,
    backgroundImageUrl: typeof value.backgroundImageUrl === "string"
      ? value.backgroundImageUrl
      : "",
    buttonText: value.buttonText,
    buttonUrl: value.buttonUrl,
    items: value.items,
    itemBackgroundImageUrls: value.items.map((_, index) =>
      Array.isArray(value.itemBackgroundImageUrls) &&
        typeof value.itemBackgroundImageUrls[index] === "string"
        ? value.itemBackgroundImageUrls[index]
        : "",
    ),
    columns: columns.filter((column): column is WebsitePageColumn => column !== null),
    customCss: typeof value.customCss === "string" ? value.customCss : "",
    interaction: isSectionInteraction(value.interaction) ? value.interaction : "none",
  };
}

function normalizeBuilderElement(
  value: unknown,
  depth = 0,
): WebsitePageBuilderElement | null {
  if (
    depth > 16 ||
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isBuilderElementType(value.type) ||
    !Array.isArray(value.children) ||
    value.children.length > 100 ||
    typeof value.heading !== "string" ||
    typeof value.body !== "string" ||
    typeof value.imageUrl !== "string" ||
    typeof value.imageAlt !== "string" ||
    typeof value.backgroundImageUrl !== "string" ||
    typeof value.buttonText !== "string" ||
    typeof value.buttonUrl !== "string" ||
    !Array.isArray(value.items) ||
    value.items.some((item) => typeof item !== "string") ||
    !Array.isArray(value.itemBackgroundImageUrls) ||
    value.itemBackgroundImageUrls.some((url) => typeof url !== "string") ||
    typeof value.columns !== "number" ||
    !Number.isInteger(value.columns) ||
    value.columns < 1 ||
    value.columns > 12 ||
    (value.columnWidths !== undefined &&
      (!Array.isArray(value.columnWidths) ||
        value.columnWidths.length > 12 ||
        value.columnWidths.some((width) =>
          typeof width !== "number" || !Number.isFinite(width) || width < 5 || width > 100,
        ))) ||
    (value.direction !== "row" && value.direction !== "column") ||
    typeof value.customCss !== "string" ||
    !isSectionInteraction(value.interaction) ||
    (value.tag !== undefined && !isWebsitePageHtmlElementTag(value.tag)) ||
    (value.videoUrl !== undefined && typeof value.videoUrl !== "string") ||
    (value.tabletCss !== undefined && typeof value.tabletCss !== "string") ||
    (value.mobileCss !== undefined && typeof value.mobileCss !== "string") ||
    (value.hoverCss !== undefined && typeof value.hoverCss !== "string") ||
    (value.carouselSlides !== undefined && !Array.isArray(value.carouselSlides)) ||
    (value.testimonials !== undefined &&
      (!Array.isArray(value.testimonials) || value.testimonials.length > 50)) ||
    (value.autoplayEnabled !== undefined && typeof value.autoplayEnabled !== "boolean") ||
    (value.autoplayIntervalMs !== undefined &&
      (typeof value.autoplayIntervalMs !== "number" ||
        !Number.isInteger(value.autoplayIntervalMs) ||
        value.autoplayIntervalMs < 2500 ||
        value.autoplayIntervalMs > 20000)) ||
    (value.carouselStyle !== undefined && !isCarouselStyle(value.carouselStyle)) ||
    (value.customClass !== undefined && typeof value.customClass !== "string") ||
    (value.customId !== undefined && typeof value.customId !== "string")
  ) {
    return null;
  }

  const children = value.children.map((child) =>
    normalizeBuilderElement(child, depth + 1),
  );
  if (children.some((child) => child === null)) return null;
  if (
    value.type !== "container" &&
    value.type !== "htmlElement" &&
    children.length > 0
  ) return null;

  const legacySection = value.type === "legacySection"
    ? normalizeSection(value.legacySection)
    : null;
  if (value.type === "legacySection" && !legacySection) return null;
  const carouselSlides = Array.isArray(value.carouselSlides)
    ? value.carouselSlides.map(normalizeCarouselSlide)
    : value.type === "carousel"
      ? value.items.map((imageUrl) => ({ imageUrl, heading: "", caption: "" }))
      : [];
  if (carouselSlides.some((slide) => slide === null)) return null;
  const testimonials = Array.isArray(value.testimonials)
    ? value.testimonials.map(normalizeTestimonial)
    : value.type === "testimonialCarousel"
      ? defaultWebsitePageTestimonials.map((testimonial) => ({ ...testimonial }))
      : [];
  if (testimonials.some((testimonial) => testimonial === null)) return null;
  const accordionItems = normalizeAccordionItems(value.accordionItems, value.type);
  if (!accordionItems) return null;

  return {
    id: value.id,
    type: value.type,
    children: children.filter(
      (child): child is WebsitePageBuilderElement => child !== null,
    ),
    tag: isWebsitePageHtmlElementTag(value.tag) ? value.tag : "div",
    heading: value.heading,
    body: value.body,
    imageUrl: value.imageUrl,
    imageAlt: value.imageAlt,
    videoUrl: typeof value.videoUrl === "string" ? value.videoUrl : "",
    backgroundImageUrl: value.backgroundImageUrl,
    buttonText: value.buttonText,
    buttonUrl: value.buttonUrl,
    items: value.items,
    accordionItems,
    carouselSlides: carouselSlides.filter(
      (slide): slide is WebsitePageCarouselSlide => slide !== null,
    ),
    testimonials: testimonials.filter(
      (testimonial): testimonial is WebsitePageTestimonial => testimonial !== null,
    ),
    autoplayEnabled: typeof value.autoplayEnabled === "boolean"
      ? value.autoplayEnabled
      : value.type === "testimonialCarousel",
    autoplayIntervalMs: typeof value.autoplayIntervalMs === "number"
      ? value.autoplayIntervalMs
      : 8000,
    carouselStyle: isCarouselStyle(value.carouselStyle) ? value.carouselStyle : "2d",
    carouselDesign: normalizeCarouselDesign(value.carouselDesign),
    itemBackgroundImageUrls: value.itemBackgroundImageUrls,
    columns: value.columns,
    columnWidths: Array.isArray(value.columnWidths) ? value.columnWidths : [],
    direction: value.direction,
    customCss: value.customCss,
    hoverCss: typeof value.hoverCss === "string" ? value.hoverCss : "",
    tabletCss: typeof value.tabletCss === "string" ? value.tabletCss : "",
    mobileCss: typeof value.mobileCss === "string" ? value.mobileCss : "",
    customClass: typeof value.customClass === "string" ? value.customClass : "",
    customId: typeof value.customId === "string" ? value.customId : "",
    interaction: value.interaction,
    legacySection,
  };
}

function countBuilderElements(elements: WebsitePageBuilderElement[]): number {
  return elements.reduce(
    (count, element) => count + 1 + countBuilderElements(element.children),
    0,
  );
}

export function findWebsitePageBuilderElement(
  elements: WebsitePageBuilderElement[],
  elementId: string,
): WebsitePageBuilderElement | undefined {
  for (const element of elements) {
    if (element.id === elementId) return element;
    const child = findWebsitePageBuilderElement(element.children, elementId);
    if (child) return child;
  }
  return undefined;
}

export function updateWebsitePageBuilderElement(
  elements: WebsitePageBuilderElement[],
  elementId: string,
  updates: Partial<WebsitePageBuilderElement>,
): WebsitePageBuilderElement[] {
  return elements.map((element) => {
    if (element.id === elementId) return { ...element, ...updates };
    const children = updateWebsitePageBuilderElement(
      element.children,
      elementId,
      updates,
    );
    return children === element.children ? element : { ...element, children };
  });
}

export function insertWebsitePageBuilderElement(
  elements: WebsitePageBuilderElement[],
  parentId: string | null,
  child: WebsitePageBuilderElement,
  index = Number.MAX_SAFE_INTEGER,
): WebsitePageBuilderElement[] {
  const insertAt = (siblings: WebsitePageBuilderElement[]) => {
    const next = [...siblings];
    next.splice(Math.max(0, Math.min(index, next.length)), 0, child);
    return next;
  };
  if (!parentId) return insertAt(elements);

  return elements.map((element) => {
    if (
      element.id === parentId &&
      (element.type === "container" || element.type === "htmlElement")
    ) {
      return { ...element, children: insertAt(element.children) };
    }

    const children = insertWebsitePageBuilderElement(
      element.children,
      parentId,
      child,
    );
    return children === element.children ? element : { ...element, children };
  });
}

export function moveWebsitePageBuilderElementTo(
  elements: WebsitePageBuilderElement[],
  elementId: string,
  parentId: string | null,
  index: number,
): WebsitePageBuilderElement[] {
  const moving = findWebsitePageBuilderElement(elements, elementId);
  if (!moving || moving.id === parentId) return elements;
  const destination = parentId
    ? findWebsitePageBuilderElement(elements, parentId)
    : undefined;
  if (
    (parentId && (!destination ||
      (destination.type !== "container" && destination.type !== "htmlElement") ||
      containsElement(moving, parentId))) ||
    (destination && destination.children.length >= 100 &&
      !destination.children.some((child) => child.id === elementId))
  ) {
    return elements;
  }

  const withoutMoving = removeWebsitePageBuilderElement(elements, elementId);
  const insertAt = (siblings: WebsitePageBuilderElement[]) => {
    const next = [...siblings];
    next.splice(Math.max(0, Math.min(index, next.length)), 0, moving);
    return next;
  };
  if (!parentId) return insertAt(withoutMoving);

  const insertIntoParent = (
    nodes: WebsitePageBuilderElement[],
  ): WebsitePageBuilderElement[] => nodes.map((node) => {
    if (node.id === parentId) {
      return { ...node, children: insertAt(node.children) };
    }
    const children = insertIntoParent(node.children);
    return children === node.children ? node : { ...node, children };
  });
  return insertIntoParent(withoutMoving);
}

function containsElement(
  element: WebsitePageBuilderElement,
  elementId: string,
): boolean {
  return element.id === elementId ||
    element.children.some((child) => containsElement(child, elementId));
}

export function duplicateWebsitePageBuilderElement(
  elements: WebsitePageBuilderElement[],
  elementId: string,
): WebsitePageBuilderElement[] {
  const duplicateWithNewIds = (
    element: WebsitePageBuilderElement,
  ): WebsitePageBuilderElement => ({
    ...element,
    id: `${element.type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    children: element.children.map(duplicateWithNewIds),
    accordionItems: element.accordionItems.map((item) => ({ ...item })),
    carouselSlides: element.carouselSlides.map((slide) => ({ ...slide })),
    testimonials: element.testimonials.map((testimonial) => ({ ...testimonial })),
    carouselDesign: {
      ...element.carouselDesign,
      textBox: {
        ...element.carouselDesign.textBox,
        margin: { ...element.carouselDesign.textBox.margin },
        padding: { ...element.carouselDesign.textBox.padding },
      },
    },
    legacySection: element.legacySection
      ? {
          ...element.legacySection,
          id: `${element.legacySection.type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          columns: element.legacySection.columns.map((column) => ({
            ...column,
            id: `column-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          })),
        }
      : null,
  });
  const index = elements.findIndex((element) => element.id === elementId);

  if (index >= 0) {
    const duplicated = [...elements];
    duplicated.splice(index + 1, 0, duplicateWithNewIds(elements[index]));
    return duplicated;
  }

  return elements.map((element) => {
    const children = duplicateWebsitePageBuilderElement(element.children, elementId);
    return children === element.children ? element : { ...element, children };
  });
}

export function removeWebsitePageBuilderElement(
  elements: WebsitePageBuilderElement[],
  elementId: string,
): WebsitePageBuilderElement[] {
  const remaining = elements.filter((element) => element.id !== elementId);
  if (remaining.length !== elements.length) return remaining;

  return elements.map((element) => {
    const children = removeWebsitePageBuilderElement(element.children, elementId);
    return children === element.children ? element : { ...element, children };
  });
}

export function moveWebsitePageBuilderElement(
  elements: WebsitePageBuilderElement[],
  elementId: string,
  direction: -1 | 1,
): WebsitePageBuilderElement[] {
  const index = elements.findIndex((element) => element.id === elementId);
  if (index >= 0) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= elements.length) return elements;
    const reordered = [...elements];
    [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    return reordered;
  }

  return elements.map((element) => {
    const children = moveWebsitePageBuilderElement(
      element.children,
      elementId,
      direction,
    );
    return children === element.children ? element : { ...element, children };
  });
}

function createBuilderElementBase(
  type: WebsitePageBuilderElementType,
): WebsitePageBuilderElement {
  const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    type,
    children: [],
    tag: "div",
    heading: type === "testimonialCarousel" ? "What customers say" : "",
    body: "",
    imageUrl: "",
    imageAlt: "",
    videoUrl: "",
    backgroundImageUrl: "",
    buttonText: type === "button" ? "Click here" : "",
    buttonUrl: "",
    items: [],
    accordionItems: type === "accordion"
      ? defaultWebsitePageAccordionItems.map((item) => ({ ...item }))
      : [],
    carouselSlides: type === "carousel"
      ? [
          {
            imageUrl: "/carousel-demo-1.svg",
            heading: "Discover something new",
            caption: "A bold image and a short message make your story stand out.",
          },
          {
            imageUrl: "/carousel-demo-2.svg",
            heading: "Designed to inspire",
            caption: "Use a second slide to share another part of your story.",
          },
          {
            imageUrl: "/carousel-demo-3.svg",
            heading: "Built for every moment",
            caption: "Add more slides, change the images, and make it your own.",
          },
        ]
      : [],
    testimonials: type === "testimonialCarousel"
        ? defaultWebsitePageTestimonials.map((testimonial) => ({ ...testimonial }))
        : [],
    autoplayEnabled: type === "testimonialCarousel",
    autoplayIntervalMs: 8000,
    carouselStyle: "2d",
    carouselDesign: {
      ...defaultWebsitePageCarouselDesign,
      textBox: {
        ...defaultWebsitePageCarouselDesign.textBox,
        margin: { ...defaultWebsitePageCarouselDesign.textBox.margin },
        padding: { ...defaultWebsitePageCarouselDesign.textBox.padding },
      },
    },
    itemBackgroundImageUrls: [],
    columns: 2,
    columnWidths: [],
    direction: "column",
    customCss: "",
    hoverCss: "",
    tabletCss: "",
    mobileCss: "",
    customClass: "",
    customId: "",
    interaction: "none",
    legacySection: null,
  };
}

export function createWebsitePageBuilderElement(
  type: Exclude<WebsitePageBuilderElementType, "legacySection">,
): WebsitePageBuilderElement {
  return createBuilderElementBase(type);
}

export function createWebsitePageBuilderElementFromSection(
  section: WebsitePageSection,
  options: { emptyColumns?: boolean } = {},
): WebsitePageBuilderElement {
  const create = (
    type: Exclude<WebsitePageBuilderElementType, "legacySection">,
    suffix: string,
    values: Partial<WebsitePageBuilderElement> = {},
  ): WebsitePageBuilderElement => ({
    ...createWebsitePageBuilderElement(type),
    id: `${section.id}-${suffix}`,
    ...values,
  });
  const root = create("container", "container", {
    id: section.id,
    backgroundImageUrl: section.backgroundImageUrl,
    customCss: [
      "padding: 40px",
      section.customCss,
    ].filter(Boolean).join(";\n"),
    interaction: section.interaction,
  });
  if (section.type === "hero" || section.type === "callToAction") {
    root.customCss = [
      "background-color: #f4f8f5",
      "padding: 40px",
      section.customCss,
    ].filter(Boolean).join(";\n");
  }
  const heading = () => create("heading", "heading", { heading: section.heading });
  const body = () => create("text", "text", { body: section.body });
  const button = () => create("button", "button", {
    buttonText: section.buttonText,
    buttonUrl: section.buttonUrl,
  });

  if (section.type === "hero") {
    root.children = [
      create("text", "kicker", { body: "INTRODUCTION" }),
      heading(),
      body(),
      button(),
    ];
  } else if (section.type === "image") {
    const textGroup = create("container", "text-content", {
      customCss: "padding: 0",
    });
    textGroup.children = [heading(), body()];
    root.direction = "row";
    root.columns = 2;
    root.children = [
      textGroup,
      create("image", "image", {
        imageUrl: section.imageUrl,
        imageAlt: section.imageAlt,
      }),
    ];
  } else if (section.type === "features") {
    const featureRow = create("container", "feature-items", {
      direction: "row",
      columns: Math.max(1, Math.min(section.items.length, 6)),
      customCss: "padding: 0",
    });
    if (section.items.length) {
      const featureElements = section.items.map((item, index) =>
        create("text", `feature-${index + 1}`, {
          body: item,
          backgroundImageUrl: section.itemBackgroundImageUrls[index] ?? "",
          customCss: "padding: 14px;\nborder-radius: 7px;\nbackground-color: #fafcfb",
        }),
      );
      featureRow.children = featureElements.length <= 100
        ? featureElements
        : Array.from(
            { length: Math.ceil(featureElements.length / 100) },
            (_, index) => {
              const row = create("container", `feature-row-${index + 1}`, {
                direction: "row",
                columns: 6,
                customCss: "padding: 0",
              });
              row.children = featureElements.slice(index * 100, (index + 1) * 100);
              return row;
            },
          );
    } else {
      featureRow.children = [create("features", "features")];
    }
    root.children = [heading(), body(), featureRow];
  } else if (section.type === "callToAction") {
    const textGroup = create("container", "text-content", {
      customCss: "padding: 0",
    });
    textGroup.children = [heading(), body()];
    root.direction = "row";
    root.columns = 2;
    root.children = [textGroup, button()];
  } else if (section.type === "columns") {
    const columns = create("container", "columns", {
      direction: "row",
      columns: section.columns.length,
      columnWidths: Array.from(
        { length: section.columns.length },
        () => 100 / section.columns.length,
      ),
      customCss: "padding: 0",
    });
    columns.children = section.columns.flatMap((column, index) => {
      const columnElement = create("container", `column-${index + 1}`, {
        backgroundImageUrl: column.backgroundImageUrl,
        customCss: "padding: 14px;\nborder-radius: 7px;\nbackground-color: #fafcfb",
      });
      if (!options.emptyColumns) {
        columnElement.children = [
          create("heading", `column-${index + 1}-heading`, {
            heading: column.heading,
            customCss: "font-size: 13px;\nfont-weight: 600",
          }),
          create("text", `column-${index + 1}-text`, { body: column.body }),
        ];
      }
      return [columnElement];
    });
    root.children = options.emptyColumns
      ? [columns]
      : [heading(), body(), columns];
  } else {
    root.children = [heading(), body()];
  }

  return root;
}

function expandLegacyBuilderElements(
  elements: WebsitePageBuilderElement[],
): WebsitePageBuilderElement[] {
  return elements.flatMap((element) => {
    if (element.type === "legacySection" && element.legacySection) {
      return [createWebsitePageBuilderElementFromSection(element.legacySection)];
    }
    if (element.children.length) {
      return [{
        ...element,
        children: expandLegacyBuilderElements(element.children),
      }];
    }
    return [element];
  });
}

export function parseWebsitePageBuilderElementsForEditor(
  content: string,
): WebsitePageBuilderElement[] {
  const elements = parseWebsitePageBuilderElements(content);
  const expanded = expandLegacyBuilderElements(elements);
  return countBuilderElements(expanded) <= 500 ? expanded : elements;
}

export function createWebsitePageLegacyElement(
  section: WebsitePageSection,
): WebsitePageBuilderElement {
  return {
    ...createBuilderElementBase("legacySection"),
    id: section.id,
    heading: section.heading,
    backgroundImageUrl: section.backgroundImageUrl,
    legacySection: section,
  };
}

export function parseWebsitePageBuilderElements(
  content: string,
): WebsitePageBuilderElement[] {
  try {
    const stored: unknown = JSON.parse(content);
    if (isRecord(stored) && (stored.version === 2 || stored.version === 3)) {
      if (Array.isArray(stored.elements)) {
        const elements = stored.elements.map((element) =>
          normalizeBuilderElement(element),
        );
        if (elements.every(
          (element): element is WebsitePageBuilderElement => element !== null,
        )) {
          const validElements = elements.filter(
            (element): element is WebsitePageBuilderElement => element !== null,
          );
          if (countBuilderElements(validElements) <= 500) {
            const hasEmptyPageCss = isRecord(stored.customCode) &&
              typeof stored.customCode.css === "string" &&
              !stored.customCode.css.trim();
            return hasEmptyPageCss
              ? clearElementStylesheets(validElements)
              : validElements;
          }
        }
      }
      return [];
    }
  } catch {
    // Older pages contain plain text or version-one section data.
  }

  return parseWebsitePageSections(content).map(createWebsitePageLegacyElement);
}

export function serializeWebsitePageBuilderElements(
  elements: WebsitePageBuilderElement[],
  customCode: WebsitePageBuilderCustomCode = defaultCustomCode,
  showPageTitle = true,
): string {
  const stored: StoredWebsitePageBuilderContent = {
    version: 3,
    elements,
    customCode,
    showPageTitle,
  };
  return JSON.stringify(stored);
}

export function parseWebsitePageBuilderShowTitle(content: string): boolean {
  try {
    const stored: unknown = JSON.parse(content);
    if (
      isRecord(stored) &&
      stored.version === 3 &&
      typeof stored.showPageTitle === "boolean"
    ) {
      return stored.showPageTitle;
    }
  } catch {
    return true;
  }
  return true;
}

export function parseWebsitePageBuilderCustomCode(
  content: string,
): WebsitePageBuilderCustomCode {
  try {
    const stored: unknown = JSON.parse(content);
    if (
      isRecord(stored) &&
      stored.version === 3 &&
      isRecord(stored.customCode)
    ) {
      const { html, css, javascript } = stored.customCode;
      if (
        typeof html !== "string" ||
        typeof css !== "string" ||
        typeof javascript !== "string"
      ) return defaultCustomCode;
      const legacyStylesheets = collectElementStylesheets(stored.elements);
      return {
        html,
        css: css.trim() ? css : legacyStylesheets.join("\n\n"),
        javascript,
      };
    }
  } catch {
    return defaultCustomCode;
  }
  return defaultCustomCode;
}

function collectElementStylesheets(
  elements: unknown,
  depth = 0,
): string[] {
  if (!Array.isArray(elements) || depth > 16) return [];

  return elements.flatMap((element) => {
    if (!isRecord(element)) return [];

    const css = typeof element.customCss === "string" &&
      /\{[^{}]*\}/.test(element.customCss)
      ? [element.customCss]
      : [];
    return [...css, ...collectElementStylesheets(element.children, depth + 1)];
  });
}

function clearElementStylesheets(
  elements: WebsitePageBuilderElement[],
): WebsitePageBuilderElement[] {
  return elements.map((element) => ({
    ...element,
    customCss: /\{[^{}]*\}/.test(element.customCss) ? "" : element.customCss,
    children: clearElementStylesheets(element.children),
  }));
}

export function createWebsitePageSection(
  type: WebsitePageSectionType,
  columnCount = 1,
): WebsitePageSection {
  const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    type,
    heading: "",
    body: "",
    imageUrl: "",
    imageAlt: "",
    backgroundImageUrl: "",
    buttonText: "",
    buttonUrl: "",
    items: [],
    itemBackgroundImageUrls: [],
    customCss: "",
    interaction: "none",
    columns: type === "columns"
      ? Array.from({ length: Math.min(Math.max(Math.floor(columnCount), 1), 6) }, (_, index) => ({
          id: `${id}-column-${index + 1}`,
          heading: "",
          body: "",
          backgroundImageUrl: "",
        }))
      : [],
  };
}

export function parseWebsitePageSections(content: string): WebsitePageSection[] {
  try {
    const stored: unknown = JSON.parse(content);
    if (
      isRecord(stored) &&
      stored.version === 1 &&
      Array.isArray(stored.sections)
    ) {
      const sections = stored.sections.map(normalizeSection);
      if (sections.every((section): section is WebsitePageSection => section !== null)) {
        return sections;
      }
    }
  } catch {
    // Existing pages store plain text; parse it as a Text section below.
  }

  const legacyText = content.trim();
  return legacyText
    ? [{ ...createWebsitePageSection("text"), id: "legacy-text", body: legacyText }]
    : [];
}

export function serializeWebsitePageSections(
  sections: WebsitePageSection[],
): string {
  const stored: StoredWebsitePageContent = { version: 1, sections };
  return JSON.stringify(stored);
}
