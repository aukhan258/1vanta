"use client";

import NextImage from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, DragEvent, FormEvent, ReactNode } from "react";
import Link from "next/link";
import {
  AlignLeft,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Code2,
  Check,
  Copy,
  Eye,
  Image,
  Link2,
  Layers,
  LayoutTemplate,
  List,
  LoaderCircle,
  Megaphone,
  Monitor,
  Minus,
  MoveVertical,
  Images,
  Plus,
  Quote,
  Search,
  Save,
  Sparkles,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  X,
  Video,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  createWebsitePageSection,
  createWebsitePageBuilderElement,
  createWebsitePageBuilderElementFromSection,
  parseWebsitePageSections,
  serializeWebsitePageSections,
  duplicateWebsitePageBuilderElement,
  findWebsitePageBuilderElement,
  insertWebsitePageBuilderElement,
  moveWebsitePageBuilderElement,
  moveWebsitePageBuilderElementTo,
  parseWebsitePageBuilderElementsForEditor,
  parseWebsitePageBuilderCustomCode,
  parseWebsitePageBuilderShowTitle,
  parseWebsitePageSectionCss,
  removeWebsitePageBuilderElement,
  serializeWebsitePageBuilderElements,
  safeWebsitePageImageUrl,
  updateWebsitePageBuilderElement,
  defaultWebsitePageCarouselDesign,
  type WebsitePageCarouselDesign,
  type WebsitePageCarouselDesignTarget,
  type WebsitePageCarouselTextBoxDesign,
  type WebsitePageBuilderElement,
  type WebsitePageBuilderElementType,
  type WebsitePageSection,
  type WebsitePageSectionType,
  type WebsitePageColumn,
  type WebsitePageBuilderCustomCode,
  type WebsitePageHtmlElementTag,
  websitePageHtmlElementTags,
  websitePageSectionRootClass,
  websitePageSectionRowClass,
  websitePageSectionContainerClass,
  websitePageFluidContainerClass,
  websitePageCarouselBoxShadow,
} from "@/lib/website-page-content";
import {
  getWebsiteById,
  getWebsiteDesign,
  getWebsiteMedia,
  getWebsitePages,
  generateWebsitePageDraft,
  generateWebsitePageFieldDraft,
  updateWebsitePage,
  validateWebsitePageSeo,
  type Website,
  type WebsiteDesignResponse,
  type WebsiteMedia,
  type WebsitePage,
  type WebsitePageGenerationDraft,
  type WebsitePageGenerationField,
  type WebsiteSeoReport,
} from "@/lib/auth-api";
import {
  WebsitePageBuilderElementView,
  WebsitePageCustomCodePreview,
  WebsitePageBuilderResponsiveStyles,
  type WebsitePageColumnDesignSuggestion,
} from "@/components/public/WebsitePageSections";
import WebsiteAiFieldAction from "@/components/dashboard/WebsiteAiFieldAction";
import WebsiteSeoReviewDialog from "@/components/dashboard/WebsiteSeoReviewDialog";

type BuilderTab = "widgets" | "elements" | "library";
type SectionLibraryType = Exclude<WebsitePageSectionType, "columns">;
type InspectorTab = "content" | "style" | "advanced";
type InspectorMode = "settings" | "code";
type CodePanelTab = "html" | "css" | "javascript";
type CanvasViewport = "desktop" | "tablet" | "mobile";

function createPreviewToken(): string {
  const bytes = new Uint8Array(16);
  if (typeof window.crypto?.getRandomValues === "function") {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

type SectionCssProperty =
  | "background-color"
  | "color"
  | "padding"
  | "padding-top"
  | "padding-right"
  | "padding-bottom"
  | "padding-left"
  | "border-radius"
  | "width"
  | "height"
  | "min-width"
  | "max-width"
  | "min-height"
  | "max-height"
  | "margin"
  | "margin-top"
  | "margin-right"
  | "margin-bottom"
  | "margin-left"
  | "font-family"
  | "font-size"
  | "font-weight"
  | "text-align"
  | "text-decoration"
  | "border"
  | "box-shadow"
  | "display"
  | "position"
  | "top"
  | "right"
  | "bottom"
  | "left"
  | "opacity"
  | "overflow"
  | "align-items"
  | "align-self"
  | "justify-self"
  | "transform"
  | "perspective"
  | "clip-path"
  | "z-index"
  | "flex-direction"
  | "flex-wrap"
  | "justify-content"
  | "grid-auto-flow"
  | "line-height"
  | "gap"
  | "grid-template-columns";
type BackgroundImageTarget =
  | { sectionId: string; type: "section"; selectedUrl: string }
  | { sectionId: string; type: "image"; selectedUrl: string }
  | { sectionId: string; type: "column"; columnId: string; selectedUrl: string }
  | { sectionId: string; type: "feature"; itemIndex: number; selectedUrl: string }
  | { elementId: string; type: "builder-image"; selectedUrl: string }
  | { elementId: string; type: "carousel-slide"; slideIndex: number; selectedUrl: string }
  | { elementId: string; type: "builder-background"; selectedUrl: string }
  | { elementId: string; type: "builder-feature"; itemIndex: number; selectedUrl: string };

const inspectorTabs: Array<{ id: InspectorTab; label: string }> = [
  { id: "content", label: "Content" },
  { id: "style", label: "Style" },
  { id: "advanced", label: "Advanced" },
];

const sectionOptions: Array<{
  type: SectionLibraryType;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  { type: "hero", label: "Hero", description: "Large intro with a call to action", icon: LayoutTemplate },
  { type: "text", label: "Text", description: "Heading and paragraph content", icon: AlignLeft },
  { type: "image", label: "Image", description: "Image with optional text", icon: Image },
  { type: "features", label: "Features", description: "A list of highlights", icon: List },
  { type: "callToAction", label: "Call to action", description: "A focused closing section", icon: Megaphone },
];

const widgetOptions: Array<{
  type: Exclude<WebsitePageBuilderElementType, "legacySection">;
  label: string;
  icon: LucideIcon;
  tag?: WebsitePageHtmlElementTag;
}> = [
  { type: "container", label: "Container", icon: LayoutTemplate },
  { type: "heading", label: "Heading", icon: Type },
  { type: "text", label: "Text editor", icon: AlignLeft },
  { type: "image", label: "Image", icon: Image },
  { type: "carousel", label: "Carousel", icon: Images },
  { type: "testimonialCarousel", label: "Testimonial carousel", icon: Quote },
  { type: "accordion", label: "Accordion", icon: Layers },
  { type: "button", label: "Button", icon: Megaphone },
  { type: "anchor", label: "Anchor / Link", icon: Link2 },
  { type: "video", label: "Video", icon: Video },
  { type: "divider", label: "Divider", icon: Minus },
  { type: "spacer", label: "Spacer", icon: MoveVertical },
  { type: "icon", label: "Icon", icon: Sparkles },
  { type: "features", label: "Features", icon: List },
  { type: "htmlElement", label: "Paragraph", icon: AlignLeft, tag: "p" },
  { type: "htmlElement", label: "Span", icon: Type, tag: "span" },
  { type: "htmlElement", label: "HTML element", icon: Code2, tag: "div" },
];

const sectionColumnCounts = [1, 2, 3, 4, 5, 6];
const sectionColumnSpans = Array.from({ length: 12 }, (_, index) => 12 - index);

function createBuilderSectionRow() {
  const row = createWebsitePageBuilderElement("container");
  const column = createWebsitePageBuilderElement("container");

  row.direction = "row";
  row.customClass = `row ${websitePageSectionRowClass}`;
  row.columns = 12;
  row.customCss = "gap: 16px";
  column.customClass = "col-span-12";
  column.customCss = "padding: 0px";
  row.children = [column];

  return row;
}

function SectionLayoutPicker({
  onSelect,
}: {
  onSelect: (columnCount: number) => void;
}) {
  return (
    <div
      aria-label="Choose a column layout"
      className="website-builder-layout-picker"
      id="website-builder-section-layout-picker"
      role="group"
    >
      {sectionColumnCounts.map((count) => (
        <button
          aria-label={`Add ${count} column section`}
          className="website-builder-column-option"
          key={count}
          onClick={() => onSelect(count)}
          type="button"
        >
          <span
            aria-hidden="true"
            className="website-builder-column-icon"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          >
            {sectionColumnCounts.slice(0, count).map((column) => <span key={column} />)}
          </span>
          <span>{count} {count === 1 ? "column" : "columns"}</span>
        </button>
      ))}
    </div>
  );
}

function sectionLabel(type: WebsitePageSectionType) {
  if (type === "columns") return "Columns";
  return sectionOptions.find((option) => option.type === type)?.label ?? "Section";
}

function sectionName(section: WebsitePageSection, index: number) {
  if (section.type === "columns") return `${section.columns.length} columns`;
  return section.heading || `${sectionLabel(section.type)} ${index + 1}`;
}

function createLibraryPreview(type: WebsitePageSectionType) {
  const section = createWebsitePageSection(type, 2);
  section.heading = type === "hero"
    ? "A clear introduction"
    : type === "callToAction"
      ? "Ready to get started?"
      : "Designed for your next idea";
  section.body = "A reusable starting point that you can tailor to your page.";
  section.buttonText = type === "hero" || type === "callToAction" ? "Learn more" : "";
  section.buttonUrl = "/";
  if (type === "features") section.items = ["Thoughtful design", "Flexible sections", "Simple editing"];
  if (type === "columns") {
    section.columns = section.columns.map((column, index) => ({
      ...column,
      heading: `Column ${index + 1}`,
      body: "Add your own content here.",
    }));
  }
  return createWebsitePageBuilderElementFromSection(section);
}

function builderElementLabel(element: WebsitePageBuilderElement, index: number) {
  if (element.type === "legacySection" && element.legacySection) {
    return sectionName(element.legacySection, index);
  }
  if (element.type === "container") return "Container";
  if (element.type === "heading") return element.heading || "Heading";
  if (element.type === "text") return "Text editor";
  if (element.type === "image") return "Image";
  if (element.type === "carousel") return "Carousel";
  if (element.type === "testimonialCarousel") return "Testimonial carousel";
  if (element.type === "accordion") return "Accordion";
  if (element.type === "button") return element.buttonText || "Button";
  if (element.type === "anchor") return element.buttonText || "Anchor / Link";
  if (element.type === "video") return "Video";
  if (element.type === "divider") return "Divider";
  if (element.type === "spacer") return "Spacer";
  if (element.type === "icon") return element.body || "Icon";
  if (element.type === "htmlElement") return `<${element.tag}>`;
  return element.heading || `Features ${index + 1}`;
}

function escapeMarkup(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function SyntaxHighlightedCode({
  code,
  language,
}: {
  code: string;
  language: CodePanelTab;
}) {
  const tokenPattern = /(<!--[\s\S]*?-->|<\/?[\w-]+|\/?>|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|#[\da-fA-F]{3,8}\b|\b(?:const|let|var|function|return|if|else|new|true|false|null|document|window)\b|[{}()[\];:])/g;
  const tokens = code.split(tokenPattern);

  return (
    <code>
      {tokens.map((token, index) => {
        let tokenClass = "";
        if (/^(?:<!--|\/\/|\/\*)/.test(token)) tokenClass = "is-comment";
        else if (/^(?:"|')/.test(token)) tokenClass = "is-string";
        else if (/^#/.test(token) && language === "css") tokenClass = "is-color";
        else if (/^(?:<\/?[\w-]+|\/?>)$/.test(token) && language === "html") tokenClass = "is-tag";
        else if (/^(?:const|let|var|function|return|if|else|new|true|false|null|document|window)$/.test(token) && language === "javascript") {
          tokenClass = "is-keyword";
        } else if (/^[{}()[\];:]$/.test(token)) tokenClass = "is-punctuation";
        return tokenClass
          ? <span className={`website-builder-code-token ${tokenClass}`} key={index}>{token}</span>
          : <span key={index}>{token}</span>;
      })}
    </code>
  );
}

function isSafeMarkupLink(value: string) {
  return Boolean(safeWebsitePageImageUrl(value));
}

function generatedElementMarkup(element: WebsitePageBuilderElement, depth = 0): string {
  const indent = "  ".repeat(depth);
  const classes = [
    "website-content-element",
    `website-content-element-${element.type}`,
    element.type === "carousel" ? "website-content-carousel" : "",
    element.type === "carousel" ? `is-${element.carouselStyle}` : "",
    element.type === "testimonialCarousel" ? "website-content-testimonial-carousel" : "",
    element.autoplayEnabled ? "is-autoplay-enabled" : "",
    element.type === "container" ? "website-content-container" : "",
    element.type === "button" ? "website-content-section-button" : "",
    element.customClass,
  ].filter(Boolean).join(" ");
  const attrs = [
    ` class="${escapeMarkup(classes)}"`,
    element.customId ? ` id="${escapeMarkup(element.customId)}"` : "",
    ` data-builder-element-id="${escapeMarkup(element.id)}"`,
  ].join("");
  const childrenMarkup = element.children
    .map((child) => generatedElementMarkup(child, depth + 1))
    .join("\n");
  const content = escapeMarkup(element.body);
  const paragraphs = element.body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `${indent}  <p>${escapeMarkup(paragraph)}</p>`)
    .join("\n");

  if (element.type === "container") {
    return `${indent}<div${attrs}>\n${childrenMarkup || `${indent}  <!-- Add elements to this container -->`}\n${indent}</div>`;
  }
  if (element.type === "htmlElement") {
    const tag = websitePageHtmlElementTags.includes(element.tag) ? element.tag : "div";
    return `${indent}<${tag}${attrs}>${content}${childrenMarkup ? `\n${childrenMarkup}\n${indent}` : ""}</${tag}>`;
  }
  if (element.type === "heading") {
    return element.heading
      ? `${indent}<h2${attrs}>${escapeMarkup(element.heading)}</h2>`
      : `${indent}<!-- Heading content is empty -->`;
  }
  if (element.type === "text") {
    return `${indent}<div${attrs}>\n${paragraphs || `${indent}  <!-- Text content is empty -->`}\n${indent}</div>`;
  }
  if (element.type === "accordion") {
    const items = element.accordionItems.map((item, index) => [
      `${indent}  <details class="website-content-accordion-item">`,
      `${indent}    <summary>${escapeMarkup(item.title || `Accordion item ${index + 1}`)}</summary>`,
      `${indent}    <div class="website-content-accordion-panel">${item.content
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) => `<p>${escapeMarkup(paragraph)}</p>`)
        .join("") || (item.content ? escapeMarkup(item.content) : "")}</div>`,
      `${indent}  </details>`,
    ].join("\n")).join("\n");
    return `${indent}<div${attrs}>\n${items || `${indent}  <!-- Add accordion items in the builder -->`}\n${indent}</div>`;
  }
  if (element.type === "image") {
    const src = safeWebsitePageImageUrl(element.imageUrl);
    return `${indent}<div${attrs}><div class="website-content-image" role="img" aria-label="${escapeMarkup(element.imageAlt || "Page image")}"${src ? ` style="background-image: url(&quot;${escapeMarkup(src)}&quot;)"` : ""}></div></div>`;
  }
  if (element.type === "carousel") {
    const slides = element.carouselSlides.flatMap((slide, index) => {
      const src = safeWebsitePageImageUrl(slide.imageUrl);
      const position = index === 0
        ? "is-active"
        : index === 1
          ? "is-next"
          : index === element.carouselSlides.length - 1
            ? "is-previous"
            : "is-hidden";
      return src
        ? [
            `${indent}  <article class="website-content-carousel-slide ${position}">`,
            `${indent}    <div class="website-content-carousel-image" role="img" aria-label="${escapeMarkup(slide.heading || element.imageAlt || `Carousel slide ${index + 1}`)}" style="background-image: url(&quot;${escapeMarkup(src)}&quot;)"></div>`,
            slide.heading || slide.caption
              ? `${indent}    <div class="website-content-carousel-caption">${slide.heading ? `<h3>${escapeMarkup(slide.heading)}</h3>` : ""}${slide.caption ? `<p>${escapeMarkup(slide.caption)}</p>` : ""}</div>`
              : "",
            `${indent}  </article>`,
          ].filter(Boolean).join("\n")
        : [];
    });
    return `${indent}<div${attrs} data-carousel-style="${element.carouselStyle}" data-autoplay="${element.autoplayEnabled}" data-interval-ms="${element.autoplayIntervalMs}" role="region" aria-label="Image carousel">\n${slides.join("\n") || `${indent}  <!-- Add slide images in the builder -->`}\n${indent}</div>`;
  }
  if (element.type === "testimonialCarousel") {
    const testimonials = element.testimonials.map((testimonial, index) => {
      const isInitiallyVisible = index < 3;
      return [
        `${indent}    <article class="website-content-testimonial-slide${isInitiallyVisible ? "" : " is-hidden"}"${isInitiallyVisible ? "" : ' aria-hidden="true"'} aria-roledescription="slide">`,
        `${indent}      <blockquote>${escapeMarkup(testimonial.quote)}</blockquote>`,
        `${indent}      <p class="website-content-testimonial-author">${escapeMarkup(testimonial.name)}</p>`,
        testimonial.role
          ? `${indent}      <p class="website-content-testimonial-role">${escapeMarkup(testimonial.role)}</p>`
          : "",
        `${indent}    </article>`,
      ].filter(Boolean).join("\n");
    }).join("\n");
    const controls = element.testimonials.length > 1
      ? [
          `${indent}  <div class="website-content-testimonial-controls">`,
          `${indent}    <button aria-label="Previous testimonial">Previous</button>`,
          `${indent}    <div class="website-content-testimonial-dots" role="group" aria-label="Testimonial slides">`,
          ...element.testimonials.map((testimonial, index) =>
            `${indent}      <button aria-label="Show testimonial ${index + 1}" aria-pressed="${index === 0}"></button>`),
          `${indent}    </div>`,
          `${indent}    <button aria-label="Next testimonial">Next</button>`,
          `${indent}  </div>`,
        ].join("\n")
      : "";
    return `${indent}<section${attrs} data-autoplay="${element.autoplayEnabled}" data-interval-ms="${element.autoplayIntervalMs}" role="region" aria-roledescription="carousel" aria-label="Customer testimonials">\n${element.heading ? `${indent}  <h2 class="website-content-testimonial-heading">${escapeMarkup(element.heading)}</h2>\n` : ""}${indent}  <div class="website-content-testimonial-stage" aria-live="${element.autoplayEnabled ? "off" : "polite"}">\n${testimonials || `${indent}    <!-- Add testimonials in the builder -->`}\n${indent}  </div>${controls ? `\n${controls}` : ""}\n${indent}</section>`;
  }
  if (element.type === "video") {
    const src = isSafeMarkupLink(element.videoUrl) ? element.videoUrl : "";
    return `${indent}<video${attrs} controls src="${escapeMarkup(src)}"></video>`;
  }
  if (element.type === "button" || element.type === "anchor") {
    const href = isSafeMarkupLink(element.buttonUrl) ? element.buttonUrl : null;
    const text = escapeMarkup(element.buttonText || element.body || "Link");
    if (element.type === "button") {
      return href
        ? `${indent}<a${attrs} href="${escapeMarkup(href)}">${text}</a>`
        : `${indent}<span${attrs}>${text}</span>`;
    }
    return href
      ? `${indent}<a${attrs} href="${escapeMarkup(href)}">${text}</a>`
      : `${indent}<span${attrs}>${text}</span>`;
  }
  if (element.type === "divider") return `${indent}<hr${attrs} />`;
  if (element.type === "spacer") return `${indent}<div${attrs} aria-hidden="true"></div>`;
  if (element.type === "icon") {
    return `${indent}<span${attrs} aria-label="${escapeMarkup(element.imageAlt || "Icon")}">${content || "✦"}</span>`;
  }
  if (element.type === "features") {
    const items = element.items
      .map((item) => `${indent}  <li>${escapeMarkup(item)}</li>`)
      .join("\n");
    const heading = element.heading ? `${indent}  <h3>${escapeMarkup(element.heading)}</h3>\n` : "";
    const body = paragraphs ? `${paragraphs}\n` : "";
    return `${indent}<div${attrs}>\n${heading}${body}${items ? `${indent}  <ul>\n${items}\n${indent}  </ul>\n` : ""}${indent}</div>`;
  }
  return `${indent}<!-- Legacy section: ${escapeMarkup(element.heading || element.id)} -->`;
}

function generatedElementCss(element: WebsitePageBuilderElement): string {
  const customCss = element.customCss.trim();
  if (element.type === "testimonialCarousel") {
    const elementId = element.id.replace(/["\\\n\r]/g, "\\$&");
    const selector = `[data-builder-element-id="${elementId}"]`;
    const generatedRules = [
      `${selector} {\n  display: grid;\n  max-width: 860px;\n  justify-items: center;\n  gap: 18px;\n  margin: 0 auto;\n  border: 1px solid #e8eeeb;\n  border-radius: 14px;\n  padding: clamp(22px, 5vw, 56px);\n  text-align: center;\n}`,
      `${selector} .website-content-testimonial-stage {\n  display: flex;\n  width: 100%;\n  min-height: 200px;\n  align-items: stretch;\n  justify-content: center;\n  gap: 2%;\n}`,
      `${selector} .website-content-testimonial-slide {\n  box-sizing: border-box;\n  display: grid;\n  flex: 0 0 30%;\n  max-width: 30%;\n  align-content: center;\n  justify-items: center;\n  gap: 12px;\n  border: 1px solid #e8eeeb;\n  border-radius: 12px;\n  padding: 24px 20px;\n  background: #fff;\n  box-shadow: 0 8px 22px #17251f0d;\n}`,
      `${selector} .website-content-testimonial-slide.is-hidden {\n  display: none;\n}`,
      `${selector} blockquote {\n  max-width: 680px;\n  margin: 0;\n  font-size: clamp(15px, 1.35vw, 19px);\n  line-height: 1.55;\n}`,
      `@media (max-width: 900px) {\n  ${selector} .website-content-testimonial-slide {\n    flex-basis: calc(50% - 8px);\n    max-width: calc(50% - 8px);\n  }\n  ${selector} .website-content-testimonial-slide:nth-child(n+3) {\n    display: none;\n  }\n}`,
      `@media (max-width: 640px) {\n  ${selector} .website-content-testimonial-slide {\n    flex-basis: 100%;\n    max-width: 100%;\n  }\n  ${selector} .website-content-testimonial-slide:nth-child(n+2) {\n    display: none;\n  }\n}`,
    ];
    return [customCss, ...generatedRules].filter(Boolean).join("\n\n");
  }
  if (element.type === "accordion") {
    const elementId = element.id.replace(/["\\\n\r]/g, "\\$&");
    const selector = `[data-builder-element-id="${elementId}"]`;
    const generatedRules = [
      `${selector} {\n  display: grid;\n  gap: 8px;\n}`,
      `${selector} details {\n  overflow: hidden;\n  border: 1px solid #e8eeeb;\n  border-radius: 8px;\n  background: #ffffff;\n}`,
      `${selector} summary {\n  position: relative;\n  cursor: pointer;\n  padding: 12px 40px 12px 14px;\n  color: #40564b;\n  font-size: 13px;\n  font-weight: 650;\n  list-style: none;\n}`,
      `${selector} summary::-webkit-details-marker {\n  display: none;\n}`,
      `${selector} summary::after {\n  position: absolute;\n  top: 50%;\n  right: 14px;\n  transform: translateY(-50%);\n  color: #47836e;\n  content: \"+\";\n  font-size: 18px;\n}`,
      `${selector} details[open] > summary::after {\n  content: \"-\";\n}`,
      `${selector} .website-content-accordion-panel {\n  display: grid;\n  gap: 8px;\n  padding: 0 14px 14px;\n  color: #6d7d74;\n  font-size: 12px;\n  line-height: 1.7;\n  white-space: pre-wrap;\n}`,
      `${selector} .website-content-accordion-panel p {\n  margin: 0;\n}`,
    ];
    return [customCss, ...generatedRules].filter(Boolean).join("\n\n");
  }
  if (element.type !== "carousel") {
    return customCss || "/* No element styles yet */";
  }

  const design = element.carouselDesign;
  const elementId = element.id.replace(/["\\\n\r]/g, "\\$&");
  const selector = `[data-builder-element-id="${elementId}"]`;
  const textBox = design.textBox;
  const textBoxDeclarations = () => {
    const horizontalMargins = textBox.margin.left + textBox.margin.right;
    const left = textBox.alignment === "center"
      ? `calc(50% - ${textBox.margin.left}px)`
      : textBox.alignment === "right"
        ? "auto"
        : "0";
    const right = textBox.alignment === "right" ? "0" : "auto";
    const transform = textBox.alignment === "center"
      ? "translateX(-50%)"
      : "none";
    return `  box-sizing: border-box;\n  width: max(0px, calc(${textBox.width}% - ${horizontalMargins}px));\n  height: ${textBox.height === 0 ? "auto" : `${textBox.height}px`};\n  left: ${left};\n  right: ${right};\n  bottom: 0;\n  transform: ${transform};\n  margin: ${textBox.margin.top}px ${textBox.margin.right}px ${textBox.margin.bottom}px ${textBox.margin.left}px;\n  padding: ${textBox.padding.top}px ${textBox.padding.right}px ${textBox.padding.bottom}px ${textBox.padding.left}px;\n  background-color: ${textBox.backgroundColor};\n  border: ${textBox.borderWidth > 0 ? `${textBox.borderWidth}px solid ${textBox.borderColor}` : "none"};\n  border-radius: ${textBox.borderRadius}px;\n  box-shadow: ${websitePageCarouselBoxShadow(textBox.boxShadow)};`;
  };
  const generatedRules = [
    `${selector} .website-content-carousel-caption {\n${textBoxDeclarations()}\n}`,
    `${selector} .website-content-carousel-caption h3 {\n  color: ${design.headingColor};\n  font-size: ${design.headingFontSize}px;\n  font-weight: ${design.headingFontWeight};\n  text-align: ${design.headingAlign};\n}`,
    `${selector} .website-content-carousel-caption p {\n  color: ${design.captionColor};\n  font-size: ${design.captionFontSize}px;\n  font-weight: ${design.captionFontWeight};\n  text-align: ${design.captionAlign};\n}`,
    `${selector} .website-content-carousel-arrow {\n  background-color: ${design.navBackgroundColor};\n  border-color: ${design.navIconColor};\n  color: ${design.navIconColor};\n  height: ${design.navButtonSize}px;\n  width: ${design.navButtonSize}px;\n}`,
    `${selector} .website-content-carousel-arrow svg {\n  height: ${design.navIconSize}px;\n  width: ${design.navIconSize}px;\n}`,
    `${selector} .website-content-carousel-dots button {\n  background-color: ${design.dotColor};\n  border-color: ${design.activeDotColor};\n  height: ${design.dotSize}px;\n  width: ${design.dotSize}px;\n}`,
    `${selector} .website-content-carousel-dots button.is-active {\n  background-color: ${design.activeDotColor};\n  width: ${design.dotSize * 2.75}px;\n}`,
  ];
  return [customCss, ...generatedRules].filter(Boolean).join("\n\n");
}

function flattenBuilderElements(elements: WebsitePageBuilderElement[]): WebsitePageBuilderElement[] {
  return elements.flatMap((element) => [
    element,
    ...flattenBuilderElements(element.children),
  ]);
}

function getSelectedWebsitePrimaryColor(design: WebsiteDesignResponse): string {
  const candidates = [
    design.design.color_overrides?.primaryColor,
    design.design.theme?.configuration.primaryColor,
    design.design.primary_color,
  ];
  return candidates.find(
    (color): color is string =>
      typeof color === "string" && /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(color),
  ) ?? "#157e70";
}

function removeBuilderElementsWithoutIds(
  elements: WebsitePageBuilderElement[],
  representedIds: string[],
): WebsitePageBuilderElement[] {
  const represented = new Set(representedIds);
  return elements.flatMap((element) => {
    if (!represented.has(element.id)) return [];
    return [{
      ...element,
      children: removeBuilderElementsWithoutIds(element.children, representedIds),
    }];
  });
}

function containsBuilderElement(
  element: WebsitePageBuilderElement,
  elementId: string,
): boolean {
  return element.id === elementId ||
    element.children.some((child) => containsBuilderElement(child, elementId));
}

function getBuilderElementDepth(
  elements: WebsitePageBuilderElement[],
  elementId: string,
  depth = 0,
): number | null {
  for (const element of elements) {
    if (element.id === elementId) return depth;
    const childDepth = getBuilderElementDepth(element.children, elementId, depth + 1);
    if (childDepth !== null) return childDepth;
  }
  return null;
}

function findBuilderElementSiblings(
  elements: WebsitePageBuilderElement[],
  elementId: string,
): WebsitePageBuilderElement[] | null {
  if (elements.some((element) => element.id === elementId)) return elements;
  for (const element of elements) {
    const siblings = findBuilderElementSiblings(element.children, elementId);
    if (siblings) return siblings;
  }
  return null;
}

function findBuilderElementParentId(
  elements: WebsitePageBuilderElement[],
  elementId: string,
): string | null | undefined {
  for (const element of elements) {
    if (element.children.some((child) => child.id === elementId)) return element.id;
    const parentId = findBuilderElementParentId(element.children, elementId);
    if (parentId !== undefined) return parentId;
  }
  return elements.some((element) => element.id === elementId) ? null : undefined;
}

function findBuilderElementRootId(
  elements: WebsitePageBuilderElement[],
  elementId: string,
): string | null {
  const parentId = findBuilderElementParentId(elements, elementId);
  if (parentId === undefined) return null;
  return parentId === null
    ? elementId
    : findBuilderElementRootId(elements, parentId);
}

function isBuilderColumn(
  elements: WebsitePageBuilderElement[],
  elementId: string,
): boolean {
  const parentId = findBuilderElementParentId(elements, elementId);
  const parent = typeof parentId === "string"
    ? findWebsitePageBuilderElement(elements, parentId)
    : undefined;
  return parent?.type === "container" && parent.direction === "row";
}

function getBuilderElementHeight(element: WebsitePageBuilderElement): number {
  return element.children.length
    ? 1 + Math.max(...element.children.map(getBuilderElementHeight))
    : 0;
}

function getBuilderElementCount(element: WebsitePageBuilderElement): number {
  return 1 + element.children.reduce(
    (count, child) => count + getBuilderElementCount(child),
    0,
  );
}

function resizedColumnWidths(
  currentWidths: number[],
  count: number,
  resizedIndex: number,
  width: number,
) {
  if (count < 2) return [100];
  const widths = currentWidths.length === count
    ? [...currentWidths]
    : Array.from({ length: count }, () => 100 / count);
  const otherTotal = widths.reduce(
    (total, current, index) => index === resizedIndex ? total : total + current,
    0,
  );
  const maxWidth = Math.min(70, 100 - (count - 1) * 5);
  const resizedWidth = Math.min(maxWidth, Math.max(5, width));
  const remainder = 100 - resizedWidth;

  return widths.map((current, index) => index === resizedIndex
    ? resizedWidth
    : Number((otherTotal ? remainder * current / otherTotal : remainder / (count - 1)).toFixed(2)));
}

function BuilderLayerTree({
  elements,
  selectedElementId,
  onSelect,
  onMove,
  depth = 0,
}: {
  elements: WebsitePageBuilderElement[];
  selectedElementId: string | null;
  onSelect: (elementId: string) => void;
  onMove: (elementId: string, direction: -1 | 1) => void;
  depth?: number;
}) {
  return elements.map((element, index) => (
    <div className="website-builder-layer-group" key={element.id}>
      <div
        className={`website-builder-layer${element.id === selectedElementId ? " is-selected" : ""}`}
        style={{ marginLeft: depth * 10 }}
      >
        <button
          aria-pressed={element.id === selectedElementId}
          className="website-builder-layer-select"
          onClick={() => onSelect(element.id)}
          type="button"
        >
          <Type size={14} />
          <span>{builderElementLabel(element, index)}</span>
        </button>
        <button
          aria-label={`Move ${builderElementLabel(element, index)} up`}
          disabled={index === 0}
          onClick={() => onMove(element.id, -1)}
          type="button"
        >
          <ArrowUp size={13} />
        </button>
        <button
          aria-label={`Move ${builderElementLabel(element, index)} down`}
          disabled={index === elements.length - 1}
          onClick={() => onMove(element.id, 1)}
          type="button"
        >
          <ArrowDown size={13} />
        </button>
      </div>
      {element.children.length > 0 && (
        <BuilderLayerTree
          depth={depth + 1}
          elements={element.children}
          onMove={onMove}
          onSelect={onSelect}
          selectedElementId={selectedElementId}
        />
      )}
    </div>
  ));
}

function pagePath(slug: string) {
  return slug === "home" ? "/" : `/${slug}`;
}

function splitKeywords(value: string) {
  return [...new Set(value.split(",").map((keyword) => keyword.trim()).filter(Boolean))]
    .slice(0, 20);
}

function verifiedPagePath(page: WebsitePage) {
  const path = page.path ?? pagePath(page.slug);
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return null;

  try {
    const parsed = new URL(path, "https://1vanto.invalid");
    return parsed.origin === "https://1vanto.invalid"
      ? `${parsed.pathname}${parsed.search}${parsed.hash}`
      : null;
  } catch {
    return null;
  }
}

function getSectionCssValue(css: string, property: SectionCssProperty) {
  const declaration = css
    .split(";")
    .map((part) => part.trim())
    .find((part) => {
      const separator = part.indexOf(":");
      return separator > 0 && part.slice(0, separator).trim().toLowerCase() === property;
    });

  if (!declaration) return "";
  return declaration.slice(declaration.indexOf(":") + 1).trim();
}

function updateSectionCssValue(
  css: string,
  property: SectionCssProperty,
  value: string,
) {
  const declarations = css.split(";").map((part) => part.trim()).filter(Boolean);
  const nextDeclarations: string[] = [];
  let hasUpdatedProperty = false;

  for (const declaration of declarations) {
    const separator = declaration.indexOf(":");
    const isTargetProperty = separator > 0 &&
      declaration.slice(0, separator).trim().toLowerCase() === property;

    if (!isTargetProperty) {
      nextDeclarations.push(declaration);
    } else if (!hasUpdatedProperty && value.trim()) {
      nextDeclarations.push(`${property}: ${value.trim()}`);
      hasUpdatedProperty = true;
    }
  }

  if (!hasUpdatedProperty && value.trim()) {
    nextDeclarations.push(`${property}: ${value.trim()}`);
  }

  return nextDeclarations.join(";\n");
}

function mergeSectionCss(baseCss: string, overrideCss: string) {
  const declarations = new Map<string, string>();
  for (const css of [baseCss, overrideCss]) {
    for (const declaration of css.split(";").map((part) => part.trim()).filter(Boolean)) {
      const separator = declaration.indexOf(":");
      if (separator <= 0) continue;
      declarations.set(
        declaration.slice(0, separator).trim().toLowerCase(),
        declaration,
      );
    }
  }
  return [...declarations.values()].join(";\n");
}

function getTransformFunctionValue(css: string, name: string) {
  const transform = getSectionCssValue(css, "transform");
  const match = new RegExp(
    `(?:^|\\s)${name}\\((-?(?:\\d+(?:\\.\\d+)?|\\.\\d+))deg\\)`,
    "i",
  )
    .exec(transform);
  return match ? Number(match[1]) : 0;
}

function setTransformFunctionValue(css: string, name: string, degrees: number) {
  const current = getSectionCssValue(css, "transform");
  const functions = current.match(
    /perspective\([1-9]\d{0,3}(?:\.\d+)?px\)|(?:rotate|rotateX|rotateY|rotateZ|skewX|skewY)\(-?(?:\d+(?:\.\d+)?|\.\d+)deg\)|translateZ\(-?(?:\d+(?:\.\d+)?|\.\d+)px\)|scale\((?:0\.98|1\.05)\)|translateY\(-4px\)/gi,
  ) ?? [];
  const next = functions.filter((fn) => !fn.toLowerCase().startsWith(`${name.toLowerCase()}(`));
  if (degrees !== 0) next.push(`${name}(${Math.round(degrees * 10) / 10}deg)`);
  const order = ["perspective(", "scale(", "translatez(", "translatey(", "rotate(", "rotatex(", "rotatey(", "rotatez(", "skewx(", "skewy("];
  const orderIndex = (fn: string) =>
    order.indexOf(`${fn.slice(0, fn.indexOf("(")).toLowerCase()}(`);
  next.sort((left, right) => orderIndex(left) - orderIndex(right));
  const updated = updateSectionCssValue(css, "transform", next.join(" "));
  const perspective = getSectionCssValue(css, "perspective");
  return perspective
    ? setPerspectiveFunctionValue(updated, perspective)
    : updated;
}

function setPerspectiveFunctionValue(css: string, depth: string) {
  const current = getSectionCssValue(css, "transform");
  const functions = current.match(
    /perspective\([1-9]\d{0,3}(?:\.\d+)?px\)|(?:rotate|rotateX|rotateY|rotateZ|skewX|skewY)\(-?(?:\d+(?:\.\d+)?|\.\d+)deg\)|translateZ\(-?(?:\d+(?:\.\d+)?|\.\d+)px\)|scale\((?:0\.98|1\.05)\)|translateY\(-4px\)/gi,
  ) ?? [];
  const withoutPerspective = functions.filter(
    (fn) => !fn.toLowerCase().startsWith("perspective("),
  );
  const next = depth ? [`perspective(${depth})`, ...withoutPerspective] : withoutPerspective;
  return updateSectionCssValue(css, "transform", next.join(" "));
}

function getTranslateZValue(css: string) {
  const match = /translateZ\((-?(?:\d+(?:\.\d+)?|\.\d+))px\)/i.exec(
    getSectionCssValue(css, "transform"),
  );
  return match ? Number(match[1]) : 0;
}

function setTranslateZValue(css: string, pixels: number) {
  const current = getSectionCssValue(css, "transform");
  const functions = current.match(
    /perspective\([1-9]\d{0,3}(?:\.\d+)?px\)|(?:rotate|rotateX|rotateY|rotateZ|skewX|skewY)\(-?(?:\d+(?:\.\d+)?|\.\d+)deg\)|translateZ\(-?(?:\d+(?:\.\d+)?|\.\d+)px\)|scale\((?:0\.98|1\.05)\)|translateY\(-4px\)/gi,
  ) ?? [];
  const next = functions.filter((fn) => !fn.toLowerCase().startsWith("translatez("));
  if (pixels !== 0) next.push(`translateZ(${Math.round(pixels)}px)`);
  const order = ["perspective(", "scale(", "translatez(", "translatey(", "rotate(", "rotatex(", "rotatey(", "rotatez(", "skewx(", "skewy("];
  const orderIndex = (fn: string) =>
    order.indexOf(`${fn.slice(0, fn.indexOf("(")).toLowerCase()}(`);
  next.sort((left, right) => orderIndex(left) - orderIndex(right));
  const updated = updateSectionCssValue(css, "transform", next.join(" "));
  if (pixels === 0) return updated;
  const depth = getSectionCssValue(css, "perspective") || "1000px";
  return setPerspectiveFunctionValue(
    updateSectionCssValue(updated, "perspective", depth),
    depth,
  );
}

function setTransformTilt(css: string, rotateX: number, rotateY: number) {
  const depth = getSectionCssValue(css, "perspective") || "1000px";
  const withPerspective = updateSectionCssValue(css, "perspective", depth);
  const withX = setTransformFunctionValue(withPerspective, "rotateX", rotateX);
  const withY = setTransformFunctionValue(withX, "rotateY", rotateY);
  return setPerspectiveFunctionValue(withY, depth);
}

function getDimensionParts(value: string) {
  const match = /^(auto|fit-content|max-content|min-content|-?\d+(?:\.\d+)?)(px|rem|em|%|vw|vh)?$/i.exec(
    value.trim(),
  );
  if (!match) return { amount: "", unit: "px" };
  if (/^(?:auto|fit-content|max-content|min-content)$/i.test(match[1])) {
    return { amount: "", unit: match[1] };
  }
  return { amount: match[1], unit: match[2] || "px" };
}

function DimensionControl({
  css,
  property,
  label,
  onChange,
  allowAuto = true,
}: {
  css: string;
  property: SectionCssProperty;
  label: string;
  onChange: (property: SectionCssProperty, value: string) => void;
  allowAuto?: boolean;
}) {
  const value = getDimensionParts(getSectionCssValue(css, property));
  const keywords = ["auto", "fit-content", "max-content", "min-content"];
  const units = [
    "px",
    "%",
    "rem",
    "em",
    "vw",
    "vh",
    ...(allowAuto ? keywords : []),
  ];
  const isAuto = keywords.includes(value.unit);

  return (
    <label className="website-builder-dimension-control">
      {label}
      <span>
        <input
          aria-label={`${label} value`}
          disabled={isAuto}
          min={0}
          onChange={(event) => onChange(
            property,
            event.target.value ? `${event.target.value}${value.unit}` : "",
          )}
          step="any"
          type="number"
          value={isAuto ? "" : value.amount}
        />
        <select
          aria-label={`${label} unit`}
          onChange={(event) => onChange(
            property,
            keywords.includes(event.target.value)
              ? event.target.value
              : `${value.amount || "0"}${event.target.value}`,
          )}
          value={value.unit}
        >
          {units.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
        </select>
      </span>
    </label>
  );
}

function colorPickerValue(value: string) {
  const hex = /^#([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.exec(value.trim())?.[1];
  if (!hex) return "#ffffff";
  if (hex.length === 3) return `#${hex.split("").map((part) => `${part}${part}`).join("")}`;
  return `#${hex.slice(0, 6)}`;
}

function ColorControl({
  css,
  property,
  label,
  onChange,
}: {
  css: string;
  property: "background-color" | "color";
  label: string;
  onChange: (property: SectionCssProperty, value: string) => void;
}) {
  const value = getSectionCssValue(css, property);
  const [lastSolidColor, setLastSolidColor] = useState(
    value && value !== "transparent" ? colorPickerValue(value) : "#ffffff",
  );
  useEffect(() => {
    if (value && value !== "transparent") {
      setLastSolidColor(colorPickerValue(value));
    }
  }, [value]);

  return (
    <label className="website-builder-color-control">
      <span>{label}</span>
      <span className="website-builder-color-input">
        {property === "background-color" && (
          <select
            aria-label={`${label} fill`}
            onChange={(event) => {
              if (event.target.value === "transparent") {
                if (value && value !== "transparent") {
                  setLastSolidColor(colorPickerValue(value));
                }
                onChange(property, "transparent");
              } else {
                onChange(property, lastSolidColor);
              }
            }}
            value={value === "transparent" ? "transparent" : "solid"}
          >
            <option value="solid">Solid</option>
            <option value="transparent">Transparent</option>
          </select>
        )}
        {!(property === "background-color" && value === "transparent") && (
          <input
            aria-label={label}
            onChange={(event) => {
              setLastSolidColor(event.target.value);
              onChange(property, event.target.value);
            }}
            type="color"
            value={colorPickerValue(value)}
          />
        )}
        <small>{value || "Default color"}</small>
      </span>
    </label>
  );
}

type CarouselColorProperty =
  | "headingColor"
  | "captionColor"
  | "navIconColor"
  | "navBackgroundColor"
  | "dotColor"
  | "activeDotColor";
type CarouselNumberProperty =
  | "headingFontSize"
  | "captionFontSize"
  | "navIconSize"
  | "navButtonSize"
  | "dotSize";
function CarouselTextBoxControls({
  label,
  box,
  onChange,
}: {
  label: string;
  box: WebsitePageCarouselTextBoxDesign;
  onChange: (box: WebsitePageCarouselTextBoxDesign) => void;
}) {
  function update<Key extends keyof WebsitePageCarouselTextBoxDesign>(
    property: Key,
    value: WebsitePageCarouselTextBoxDesign[Key],
  ) {
    onChange({ ...box, [property]: value });
  }

  const colorControl = (
    colorLabel: string,
    property: "backgroundColor" | "borderColor",
    value: string,
  ) => (
    <label className="website-builder-color-control" key={property}>
      <span>{colorLabel}</span>
      <span className="website-builder-color-input">
        <input
          aria-label={colorLabel}
          onChange={(event) => update(property, event.target.value)}
          type="color"
          value={colorPickerValue(value)}
        />
        <small>{value}</small>
      </span>
    </label>
  );
  const rangeControl = (
    controlLabel: string,
    property: "width" | "height" | "borderWidth" | "borderRadius",
    min: number,
    max: number,
    unit: "%" | "px",
    auto = false,
  ) => (
    <label className="website-builder-carousel-range-control" key={property}>
      <span>
        {controlLabel}
        <output>
          {auto && box[property] === 0 ? "Auto" : `${box[property]}${unit}`}
        </output>
      </span>
      <input
        max={max}
        min={min}
        onChange={(event) => update(property, Number(event.target.value))}
        type="range"
        value={box[property]}
      />
    </label>
  );
  const spacingControl = (
    controlLabel: string,
    property: "margin" | "padding",
  ) => (
    <div className={`website-builder-carousel-box-spacing is-${property}`}>
      <strong>{controlLabel} (px)</strong>
      <div className="website-builder-carousel-box-spacing-grid">
        {boxSides.map((side) => (
          <label key={side}>
            <span>{side[0].toUpperCase()}{side.slice(1)}</span>
            <input
              aria-label={`${controlLabel} ${side}`}
              max={60}
              min={0}
              onChange={(event) => {
                const nextValue = Number(event.target.value);
                if (!Number.isFinite(nextValue)) return;
                onChange({
                  ...box,
                  [property]: {
                    ...box[property],
                    [side]: Math.min(60, Math.max(0, Math.round(nextValue))),
                  },
                });
              }}
              step={1}
              type="number"
              value={box[property][side]}
            />
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <fieldset className="website-builder-visual-group website-builder-carousel-box-controls">
      <legend>{label} box</legend>
      {rangeControl("Width", "width", 20, 100, "%")}
      {rangeControl("Height", "height", 0, 240, "px", true)}
      <label>
        Box position
        <select
          onChange={(event) => {
            if (event.target.value === "left" || event.target.value === "center" || event.target.value === "right") {
              update("alignment", event.target.value);
            }
          }}
          value={box.alignment}
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </label>
      {spacingControl("Margin", "margin")}
      {spacingControl("Padding", "padding")}
      <label>
        Background
        <select
          onChange={(event) => update(
            "backgroundColor",
            event.target.value === "transparent" ? "transparent" : "#17241f",
          )}
          value={box.backgroundColor === "transparent" ? "transparent" : "solid"}
        >
          <option value="transparent">Transparent</option>
          <option value="solid">Solid color</option>
        </select>
      </label>
      {box.backgroundColor !== "transparent" && (
        <div className="website-builder-color-grid">
          {colorControl("Background color", "backgroundColor", box.backgroundColor)}
        </div>
      )}
      <div className="website-builder-color-grid">
        {colorControl("Border color", "borderColor", box.borderColor)}
      </div>
      {rangeControl("Border width", "borderWidth", 0, 8, "px")}
      {rangeControl("Border radius", "borderRadius", 0, 40, "px")}
      <label>
        Box shadow
        <select
          onChange={(event) => {
            if (
              event.target.value === "none" ||
              event.target.value === "soft" ||
              event.target.value === "medium" ||
              event.target.value === "strong"
            ) {
              update("boxShadow", event.target.value);
            }
          }}
          value={box.boxShadow}
        >
          <option value="none">None</option>
          <option value="soft">Soft</option>
          <option value="medium">Medium</option>
          <option value="strong">Strong</option>
        </select>
      </label>
    </fieldset>
  );
}

function CarouselPlaybackControls({
  enabled,
  intervalMs,
  onChange,
}: {
  enabled: boolean;
  intervalMs: number;
  onChange: (value: Partial<Pick<
    WebsitePageBuilderElement,
    "autoplayEnabled" | "autoplayIntervalMs"
  >>) => void;
}) {
  return (
    <fieldset className="website-builder-carousel-playback">
      <legend>Automatic rotation</legend>
      <label className="website-builder-carousel-playback-toggle">
        <input
          aria-label="Enable auto-play"
          checked={enabled}
          onChange={(event) => onChange({ autoplayEnabled: event.target.checked })}
          type="checkbox"
        />
        <span>Auto-play slides</span>
      </label>
      <label>
        Slide interval
        <select
          aria-label="Slide interval"
          disabled={!enabled}
          onChange={(event) => onChange({ autoplayIntervalMs: Number(event.target.value) })}
          value={intervalMs}
        >
          <option value={4000}>4 seconds</option>
          <option value={6000}>6 seconds</option>
          <option value={8000}>8 seconds (slow)</option>
          <option value={10000}>10 seconds</option>
          <option value={12000}>12 seconds</option>
        </select>
      </label>
      <p className="website-builder-field-hint">
        Pauses while hovered or focused and respects reduced-motion settings.
      </p>
    </fieldset>
  );
}

function CarouselStyleControls({
  design,
  onChange,
  selectedTarget,
  onTargetChange,
}: {
  design: WebsitePageCarouselDesign;
  onChange: (design: WebsitePageCarouselDesign) => void;
  selectedTarget: WebsitePageCarouselDesignTarget;
  onTargetChange: (target: WebsitePageCarouselDesignTarget) => void;
}) {
  function update<Key extends keyof WebsitePageCarouselDesign>(
    property: Key,
    value: WebsitePageCarouselDesign[Key],
  ) {
    onChange({ ...design, [property]: value });
  }

  const colorControl = (label: string, property: CarouselColorProperty) => (
    <label className="website-builder-color-control" key={property}>
      <span>{label}</span>
      <span className="website-builder-color-input">
        <input
          aria-label={label}
          onChange={(event) => update(property, event.target.value)}
          type="color"
          value={colorPickerValue(design[property])}
        />
        <small>{design[property]}</small>
      </span>
    </label>
  );
  const rangeControl = (
    label: string,
    property: CarouselNumberProperty,
    min: number,
    max: number,
  ) => (
    <label className="website-builder-carousel-range-control" key={property}>
      <span>{label}<output>{design[property]} px</output></span>
      <input
        max={max}
        min={min}
        onChange={(event) => update(property, Number(event.target.value))}
        type="range"
        value={design[property]}
      />
    </label>
  );

  return (
    <div className="website-builder-carousel-design">
      <div aria-label="Select carousel design target" className="website-builder-carousel-design-target" role="group">
        {([
          ["carousel", "Carousel"],
          ["heading", "Heading"],
          ["caption", "Caption"],
          ["textBox", "Heading & caption box"],
          ["navigation", "Navigation"],
          ["indicators", "Indicators"],
        ] as const).map(([target, label]) => (
          <button
            aria-pressed={selectedTarget === target}
            className={selectedTarget === target ? "is-active" : ""}
            key={target}
            onClick={() => onTargetChange(target)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      {selectedTarget === "carousel" && (
        <p className="website-builder-field-hint">
          These controls style the entire carousel. Select a carousel part to edit it separately.
        </p>
      )}
      {selectedTarget === "heading" && (
        <fieldset className="website-builder-visual-group">
          <legend>Slide heading</legend>
          <div className="website-builder-color-grid">
            {colorControl("Heading color", "headingColor")}
          </div>
          {rangeControl("Font size", "headingFontSize", 12, 64)}
          <label>
            Font weight
            <select
              onChange={(event) => update("headingFontWeight", Number(event.target.value))}
              value={design.headingFontWeight}
            >
              {[300, 400, 500, 600, 700, 800, 900].map((weight) => (
                <option key={weight} value={weight}>{weight}</option>
              ))}
            </select>
          </label>
          <label>
            Heading alignment
            <select
              onChange={(event) => {
                if (event.target.value === "left" || event.target.value === "center" || event.target.value === "right") {
                  update("headingAlign", event.target.value);
                }
              }}
              value={design.headingAlign}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </fieldset>
      )}
      {selectedTarget === "caption" && (
        <fieldset className="website-builder-visual-group">
          <legend>Slide caption</legend>
          <div className="website-builder-color-grid">
            {colorControl("Text color", "captionColor")}
          </div>
          {rangeControl("Font size", "captionFontSize", 10, 28)}
          <label>
            Font weight
            <select
              onChange={(event) => update("captionFontWeight", Number(event.target.value))}
              value={design.captionFontWeight}
            >
              {[300, 400, 500, 600, 700, 800, 900].map((weight) => (
                <option key={weight} value={weight}>{weight}</option>
              ))}
            </select>
          </label>
          <label>
            Caption alignment
            <select
              onChange={(event) => {
                if (event.target.value === "left" || event.target.value === "center" || event.target.value === "right") {
                  update("captionAlign", event.target.value);
                }
              }}
              value={design.captionAlign}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </fieldset>
      )}
      {selectedTarget === "textBox" && (
        <CarouselTextBoxControls
          box={design.textBox}
          label="Heading and caption"
          onChange={(textBox) => update("textBox", textBox)}
        />
      )}
      {selectedTarget === "navigation" && (
        <fieldset className="website-builder-visual-group">
          <legend>Navigation arrows</legend>
          <div className="website-builder-color-grid">
            {colorControl("Icon color", "navIconColor")}
            {colorControl("Button color", "navBackgroundColor")}
          </div>
          {rangeControl("Icon size", "navIconSize", 12, 30)}
          {rangeControl("Button size", "navButtonSize", 30, 58)}
        </fieldset>
      )}
      {selectedTarget === "indicators" && (
        <fieldset className="website-builder-visual-group">
          <legend>Slide indicators</legend>
          <div className="website-builder-color-grid">
            {colorControl("Dot color", "dotColor")}
            {colorControl("Active dot color", "activeDotColor")}
          </div>
          {rangeControl("Dot size", "dotSize", 6, 14)}
        </fieldset>
      )}
      <button
        className="secondary-button"
        onClick={() => onChange({
          ...defaultWebsitePageCarouselDesign,
          textBox: {
            ...defaultWebsitePageCarouselDesign.textBox,
            margin: { ...defaultWebsitePageCarouselDesign.textBox.margin },
            padding: { ...defaultWebsitePageCarouselDesign.textBox.padding },
          },
        })}
        type="button"
      >
        Reset carousel styles
      </button>
    </div>
  );
}

const boxSides = ["top", "right", "bottom", "left"] as const;
type BoxSide = typeof boxSides[number];
const boxSideProperties: Record<
  "padding" | "margin",
  Record<BoxSide, SectionCssProperty>
> = {
  padding: {
    top: "padding-top",
    right: "padding-right",
    bottom: "padding-bottom",
    left: "padding-left",
  },
  margin: {
    top: "margin-top",
    right: "margin-right",
    bottom: "margin-bottom",
    left: "margin-left",
  },
};

function boxSideValue(css: string, box: "padding" | "margin", side: BoxSide) {
  const explicit = getSectionCssValue(css, boxSideProperties[box][side]);
  if (explicit) return explicit;
  const values = getSectionCssValue(css, box).split(/\s+/).filter(Boolean);
  if (!values.length) return "0px";
  const [top, right = top, bottom = top, left = right] = values;
  return { top, right, bottom, left }[side];
}

function BoxModelControl({
  css,
  onChange,
}: {
  css: string;
  onChange: (property: SectionCssProperty, value: string) => void;
}) {
  const renderBox = (box: "margin" | "padding", children?: ReactNode) => (
    <div className={`website-builder-box-model-${box}`}>
      <span>{box === "margin" ? "Margin" : "Padding"}</span>
      <div className="website-builder-box-model-sides">
        {boxSides.map((side) => (
          <label key={side}>
            <span>{side.charAt(0).toUpperCase()}</span>
            <input
              aria-label={`${box} ${side}`}
              min={0}
              onChange={(event) => onChange(
                boxSideProperties[box][side],
                event.target.value ? `${event.target.value}px` : "",
              )}
              type="number"
              value={Number.parseFloat(boxSideValue(css, box, side)) || 0}
            />
          </label>
        ))}
      </div>
      {box === "padding" && <div className="website-builder-box-model-content">Element</div>}
      {children}
    </div>
  );

  return (
    <fieldset className="website-builder-box-model">
      <legend>Spacing</legend>
      {renderBox("margin", renderBox("padding"))}
    </fieldset>
  );
}

function VisualStyleControls({
  css,
  onChange,
  inheritedCss = "",
  hoverCss = "",
  onHoverCssChange,
  styleTarget,
  supportsText,
  supportsLayout,
  canDragResize = true,
  onGridColumnsChange,
  gridColumnCounts = sectionColumnCounts,
}: {
  css: string;
  onChange: (css: string) => void;
  inheritedCss?: string;
  hoverCss?: string;
  onHoverCssChange?: (css: string) => void;
  styleTarget: string;
  supportsText: boolean;
  supportsLayout: boolean;
  canDragResize?: boolean;
  onGridColumnsChange?: (count: number) => void;
  gridColumnCounts?: number[];
}) {
  const [styleState, setStyleState] = useState<"normal" | "hover">("normal");
  const isHoverState = styleState === "hover";
  const activeCss = isHoverState ? hoverCss : css;
  const resolvedCss = mergeSectionCss(
    isHoverState ? "" : inheritedCss,
    activeCss,
  );
  const applyStyleChange = isHoverState ? onHoverCssChange ?? onChange : onChange;
  const supportsBackground = !["image", "video", "divider", "spacer"].includes(styleTarget);
  const supportsSpacing = !["divider", "spacer"].includes(styleTarget);
  const supportsEffects = styleTarget !== "spacer";
  const set = (property: SectionCssProperty, value: string) => {
    let updated = updateSectionCssValue(activeCss, property, value);
    if (
      value &&
      ["top", "right", "bottom", "left"].includes(property) &&
      ["", "static"].includes(getSectionCssValue(resolvedCss, "position"))
    ) {
      updated = updateSectionCssValue(updated, "position", "relative");
    }
    if (
      value &&
      property === "z-index" &&
      ["", "static"].includes(getSectionCssValue(resolvedCss, "position"))
    ) {
      updated = updateSectionCssValue(updated, "position", "relative");
    }
    if (value && (property === "padding" || property === "margin")) {
      for (const side of boxSides) {
        updated = updateSectionCssValue(updated, boxSideProperties[property][side], "");
      }
    }
    applyStyleChange(updated);
  };
  const value = (property: SectionCssProperty) => getSectionCssValue(resolvedCss, property);
  const borderParts = /^(\d+(?:\.\d+)?px)\s+(solid|dashed|dotted)\s+(.+)$/i.exec(value("border"));
  const borderWidth = borderParts ? Number.parseFloat(borderParts[1]) : 0;
  const borderStyle = borderParts?.[2] ?? "solid";
  const borderColor = borderParts?.[3] ?? "#e6ede9";
  const widthMatch = /^(\d+(?:\.\d+)?)%$/.exec(value("width"));
  const widthPercent = widthMatch ? Number(widthMatch[1]) : 100;
  const showWidthPercentageControl = styleTarget === "text" || !value("width") || Boolean(widthMatch);
  const opacity = value("opacity") ? Number(value("opacity")) : 1;
  const spacing = Number.parseFloat(boxSideValue(resolvedCss, "padding", "top")) || 0;

  const choiceButtons = (
    property: SectionCssProperty,
    choices: Array<{ value: string; label: string }>,
  ) => (
    <div className="website-builder-visual-options">
      {choices.map((choice) => (
        <button
          aria-pressed={value(property) === choice.value}
          className={value(property) === choice.value ? "is-selected" : ""}
          key={choice.value}
          onClick={() => set(property, choice.value)}
          type="button"
        >
          {choice.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="website-builder-visual-style">
      {onHoverCssChange && (
        <div className="website-builder-style-state" role="group" aria-label="Style state">
          <button
            aria-pressed={!isHoverState}
            className={!isHoverState ? "is-active" : ""}
            onClick={() => setStyleState("normal")}
            type="button"
          >
            Normal
          </button>
          <button
            aria-pressed={isHoverState}
            className={isHoverState ? "is-active" : ""}
            onClick={() => setStyleState("hover")}
            type="button"
          >
            Hover
          </button>
        </div>
      )}
      {isHoverState && (
        <p className="website-builder-field-hint">
          These styles apply while a visitor hovers over this element.
        </p>
      )}
      <fieldset className="website-builder-visual-group">
        <legend>Dimensions</legend>
        {canDragResize && (
          <p className="website-builder-field-hint">
            Drag the selected element&apos;s bottom-right handle to resize it on the canvas.
          </p>
        )}
        <div className="website-builder-dimension-grid">
          {([
            ["width", "Width", true],
            ["height", "Height", true],
            ...(supportsLayout
              ? [
                  ["min-width", "Minimum width", true],
                  ["max-width", "Maximum width", true],
                  ["min-height", "Minimum height", true],
                  ["max-height", "Maximum height", true],
                ] as const
              : []),
          ] as const).map(([property, label, allowAuto]) => (
            <DimensionControl
              allowAuto={allowAuto}
              css={resolvedCss}
              key={property}
              label={label}
              onChange={set}
              property={property}
            />
          ))}
        </div>
        {showWidthPercentageControl && (
          <label className="website-builder-range-control">
            <span>Width <output>{widthMatch ? `${Math.round(widthPercent)}%` : value("width") ? "Set %" : "100%"}</output></span>
            <input
              aria-label="Width percentage"
              max={100}
              min={0}
              onChange={(event) => set("width", `${event.target.value}%`)}
              type="range"
              value={widthPercent}
            />
          </label>
        )}
        {styleTarget === "text" && value("width") && !widthMatch && (
          <p className="website-builder-field-hint">
            Changing this slider replaces the current width setting with a percentage.
          </p>
        )}
      </fieldset>

      {(supportsBackground || supportsText) && (
        <div className="website-builder-color-grid">
          {supportsBackground && (
            <ColorControl css={resolvedCss} label="Background" onChange={set} property="background-color" />
          )}
          {supportsText && (
            <ColorControl css={resolvedCss} label="Text color" onChange={set} property="color" />
          )}
        </div>
      )}

      {supportsText && (
        <fieldset className="website-builder-visual-group">
          <legend>Typography</legend>
          <label className="website-builder-select-control">
            Font family
            <select
              onChange={(event) => set("font-family", event.target.value)}
              value={value("font-family") || ""}
            >
              <option value="">Theme default</option>
              <option value="Arial, sans-serif">Arial</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="system-ui, sans-serif">System UI</option>
              <option value="Tahoma, sans-serif">Tahoma</option>
              <option value="Verdana, sans-serif">Verdana</option>
            </select>
          </label>
          <div className="website-builder-dimension-grid">
            <DimensionControl css={resolvedCss} label="Font size" onChange={set} property="font-size" allowAuto={false} />
            <label className="website-builder-select-control">
              Font weight
              <select
                onChange={(event) => set("font-weight", event.target.value)}
                value={value("font-weight") || "400"}
              >
                {["300", "400", "500", "600", "700", "800"].map((weight) => (
                  <option key={weight} value={weight}>{weight}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="website-builder-range-control">
            Line height
            <input
              min={0.5}
              max={3}
              onChange={(event) => set(
                "line-height",
                event.target.value ? String(Number(event.target.value)) : "",
              )}
              step="0.1"
              type="number"
              value={value("line-height") || "1.5"}
            />
          </label>
          <div className="website-builder-control-row">
            <span>Text alignment</span>
            {choiceButtons("text-align", [
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "right", label: "Right" },
              { value: "justify", label: "Justify" },
            ])}
          </div>
          <div className="website-builder-control-row">
            <span>Text decoration</span>
            {choiceButtons("text-decoration", [
              { value: "none", label: "None" },
              { value: "underline", label: "Underline" },
              { value: "line-through", label: "Strike" },
              { value: "overline", label: "Overline" },
            ])}
          </div>
        </fieldset>
      )}

      {supportsSpacing && (
        <>
          <BoxModelControl css={resolvedCss} onChange={set} />
          <label className="website-builder-range-control">
            <span>Padding <output>{Math.round(spacing)}px</output></span>
            <input
              max={64}
              min={0}
              onChange={(event) => set("padding", `${event.target.value}px`)}
              type="range"
              value={spacing}
            />
          </label>
        </>
      )}

      {supportsEffects && <fieldset className="website-builder-visual-group">
        <legend>Border &amp; effects</legend>
        <div className="website-builder-border-control">
          <label>
            Border width
            <input
              max={12}
              min={0}
              onChange={(event) => set(
                "border",
                Number(event.target.value) === 0
                  ? "none"
                  : `${event.target.value}px ${borderStyle} ${borderColor}`,
              )}
              type="number"
              value={borderWidth}
            />
          </label>
          <label>
            Style
            <select
              onChange={(event) => set("border", `${borderWidth || 1}px ${event.target.value} ${borderColor}`)}
              value={borderStyle}
            >
              {["solid", "dashed", "dotted"].map((style) => <option key={style}>{style}</option>)}
            </select>
          </label>
          <label>
            Color
            <input
              aria-label="Border color"
              onChange={(event) => set("border", `${borderWidth || 1}px ${borderStyle} ${event.target.value}`)}
              type="color"
              value={colorPickerValue(borderColor)}
            />
          </label>
        </div>
        <DimensionControl
          allowAuto={false}
          css={resolvedCss}
          label="Corner radius"
          onChange={set}
          property="border-radius"
        />
        <div className="website-builder-control-row">
          <span>Shadow</span>
          <div className="website-builder-visual-options">
            {[
              { value: "none", label: "None" },
              { value: "0px 2px 8px #00000020", label: "Soft" },
              { value: "0px 5px 16px #00000030", label: "Strong" },
            ].map((choice) => (
              <button
                aria-pressed={value("box-shadow") === choice.value}
                className={value("box-shadow") === choice.value ? "is-selected" : ""}
                key={choice.value}
                onClick={() => set("box-shadow", choice.value)}
                type="button"
              >
                {choice.label}
              </button>
            ))}
          </div>
        </div>
        <div className="website-builder-control-row">
          <span>Transform</span>
          {choiceButtons("transform", [
            { value: "none", label: "None" },
            { value: "scale(1.05)", label: "Grow" },
            { value: "translateY(-4px)", label: "Lift" },
            { value: "scale(0.98)", label: "Shrink" },
          ])}
        </div>
      </fieldset>}

      {supportsLayout && <fieldset className="website-builder-visual-group">
        <legend>Layout &amp; display</legend>
        <div className="website-builder-control-row">
          <span>Display</span>
          {choiceButtons("display", [
            { value: "block", label: "Block" },
            { value: "flex", label: "Flex" },
            { value: "grid", label: "Grid" },
            { value: "none", label: "Hidden" },
          ])}
        </div>
        {supportsLayout && (
          <>
            <div className="website-builder-control-row">
              <span>Direction</span>
              {choiceButtons("flex-direction", [
                { value: "row", label: "Horizontal" },
                { value: "column", label: "Vertical" },
              ])}
            </div>
            <div className="website-builder-control-row">
              <span>Children vertical alignment</span>
              {choiceButtons("align-items", [
                { value: "start", label: "Start" },
                { value: "center", label: "Center" },
                { value: "end", label: "End" },
                { value: "stretch", label: "Stretch" },
              ])}
            </div>
            <label className="website-builder-range-control">
              <span>Gap <output>{Number.parseFloat(value("gap")) || 0}px</output></span>
              <input
                max={64}
                min={0}
                onChange={(event) => set("gap", `${event.target.value}px`)}
                type="range"
                value={Number.parseFloat(value("gap")) || 0}
              />
            </label>
            {gridColumnCounts.length > 0 && (
              <div className="website-builder-grid-picker" aria-label="Grid columns">
                {gridColumnCounts.map((count) => (
                  <button
                    aria-label={`${count} grid columns`}
                    aria-pressed={value("grid-template-columns") === `repeat(${count}, minmax(0, 1fr))`}
                    className={value("grid-template-columns") === `repeat(${count}, minmax(0, 1fr))` ? "is-selected" : ""}
                    key={count}
                    onClick={() => {
                      set("grid-template-columns", `repeat(${count}, minmax(0, 1fr))`);
                      onGridColumnsChange?.(count);
                    }}
                    type="button"
                  >
                    <span style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
                      {gridColumnCounts.slice(0, count).map((cell) => <i key={cell} />)}
                    </span>
                    {count}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <div className="website-builder-control-row">
          <span>Horizontal alignment</span>
          {choiceButtons("justify-self", [
            { value: "auto", label: "Auto" },
            { value: "start", label: "Left" },
            { value: "center", label: "Center" },
            { value: "end", label: "Right" },
            { value: "stretch", label: "Stretch" },
          ])}
        </div>
        <div className="website-builder-control-row">
          <span>This element vertical alignment</span>
          {choiceButtons("align-self", [
            { value: "auto", label: "Auto" },
            { value: "start", label: "Start" },
            { value: "center", label: "Center" },
            { value: "end", label: "End" },
            { value: "stretch", label: "Stretch" },
            { value: "baseline", label: "Baseline" },
          ])}
        </div>
        <div className="website-builder-dimension-grid">
          <label className="website-builder-select-control">
            Overflow
            <select
              onChange={(event) => set("overflow", event.target.value)}
              value={value("overflow") || "visible"}
            >
              {["visible", "hidden", "clip", "scroll", "auto"].map((overflow) => (
                <option key={overflow}>{overflow}</option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>}

      <fieldset className="website-builder-visual-group">
        <legend>Position</legend>
        <label>
          Stacking order (z-index)
          <input
            max={10000}
            min={-10000}
            onChange={(event) => set("z-index", event.target.value)}
            type="number"
            value={value("z-index") || "0"}
          />
          <span className="website-builder-field-hint">
            Higher values appear above overlapping elements.
          </span>
        </label>
        <label className="website-builder-select-control">
          Position mode
          <select
            onChange={(event) => set("position", event.target.value)}
            value={value("position") || "static"}
          >
            {["static", "relative", "absolute", "sticky"].map((position) => (
              <option key={position}>{position}</option>
            ))}
          </select>
        </label>
        <div className="website-builder-dimension-grid">
          {([
            ["top", "Top"],
            ["right", "Right"],
            ["bottom", "Bottom"],
            ["left", "Left"],
          ] as const).map(([property, label]) => (
            <DimensionControl
              allowAuto={false}
              css={resolvedCss}
              key={property}
              label={label}
              onChange={set}
              property={property}
            />
          ))}
        </div>
        <span className="website-builder-field-hint">
          Offsets position this element from its normal place. Adding an offset to a static element switches it to relative positioning.
        </span>
      </fieldset>

      {supportsEffects && <label className="website-builder-range-control">
        <span>Opacity <output>{Math.round(opacity * 100)}%</output></span>
        <input
          max={1}
          min={0}
          onChange={(event) => set("opacity", event.target.value)}
          step="0.01"
          type="range"
          value={opacity}
        />
      </label>}
    </div>
  );
}

function TransformStepper({
  label,
  min,
  max,
  step,
  value,
  unit,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  const update = (next: number) => {
    if (Number.isFinite(next)) onChange(Math.max(min, Math.min(max, next)));
  };
  return (
    <label className="website-builder-transform-control">
      <span>{label}</span>
      <span className="website-builder-transform-stepper">
        <button
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => update(value - step)}
          type="button"
        >
          <Minus size={13} />
        </button>
        <input
          aria-label={label}
          max={max}
          min={min}
          onChange={(event) => update(Number(event.target.value))}
          step={unit === "°" ? "0.1" : step}
          type="number"
          value={value}
        />
        <span aria-hidden="true">{unit}</span>
        <button
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => update(value + step)}
          type="button"
        >
          <Plus size={13} />
        </button>
      </span>
    </label>
  );
}

function TiltBallControl({
  rotateX,
  rotateY,
  onChange,
}: {
  rotateX: number;
  rotateY: number;
  onChange: (rotateX: number, rotateY: number) => void;
}) {
  const pointerId = useRef<number | null>(null);
  const updateTilt = (clientX: number, clientY: number, rect: DOMRect) => {
    const radius = Math.max(1, Math.min(rect.width, rect.height) * 0.44);
    let x = (clientX - (rect.left + rect.width / 2)) / radius;
    let y = (clientY - (rect.top + rect.height / 2)) / radius;
    const distance = Math.hypot(x, y);
    if (distance > 1) {
      x /= distance;
      y /= distance;
    }
    onChange(
      Math.round(y * 45 * 10) / 10,
      Math.round(x * 45 * 10) / 10,
    );
  };
  const dotLeft = 50 + Math.max(-1, Math.min(1, rotateY / 45)) * 44;
  const dotTop = 50 + Math.max(-1, Math.min(1, rotateX / 45)) * 44;

  return (
    <div className="website-builder-tilt-control">
      <span className="website-builder-tilt-control-label">3D tilt</span>
      <div
        aria-label="3D tilt ball"
        className="website-builder-tilt-ball"
        onPointerCancel={() => { pointerId.current = null; }}
        onPointerDown={(event) => {
          event.preventDefault();
          pointerId.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          updateTilt(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
        }}
        onPointerMove={(event) => {
          if (pointerId.current !== event.pointerId) return;
          updateTilt(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
        }}
        onPointerUp={() => { pointerId.current = null; }}
      >
        <span aria-hidden="true" className="website-builder-tilt-ball-axis is-horizontal" />
        <span aria-hidden="true" className="website-builder-tilt-ball-axis is-vertical" />
        <button
          aria-label={`3D tilt ball position: ${rotateX} degrees X, ${rotateY} degrees Y. Use arrow keys to adjust.`}
          className="website-builder-tilt-ball-dot"
          onKeyDown={(event) => {
            if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            const step = event.shiftKey ? 10 : 1;
            onChange(
              Math.max(-45, Math.min(45, rotateX + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0))),
              Math.max(-45, Math.min(45, rotateY + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0))),
            );
          }}
          style={{ left: `${dotLeft}%`, top: `${dotTop}%` }}
          type="button"
        />
      </div>
      <span className="website-builder-field-hint">
        Drag the dot around the ball to tilt the element on both axes. Shift + arrow keys make larger adjustments.
      </span>
    </div>
  );
}

function AdvancedTransformControls({
  css,
  activeCss,
  onChange,
  allowRotation,
}: {
  css: string;
  activeCss: string;
  onChange: (css: string) => void;
  allowRotation: boolean;
}) {
  const setPerspectiveDepth = (value: number) => {
    const depth = value === 0 ? "" : `${value}px`;
    const nextEffectiveCss = setPerspectiveFunctionValue(
      updateSectionCssValue(css, "perspective", depth),
      depth,
    );
    const nextActiveCss = updateSectionCssValue(activeCss, "perspective", depth);
    onChange(updateSectionCssValue(
      nextActiveCss,
      "transform",
      getSectionCssValue(nextEffectiveCss, "transform"),
    ));
  };
  const setAngle = (name: string, value: number) => {
    const updated = setTransformFunctionValue(css, name, value);
    onChange(updateSectionCssValue(
      activeCss,
      "transform",
      getSectionCssValue(updated, "transform"),
    ));
  };
  const setTilt = (rotateX: number, rotateY: number) => {
    const updated = setTransformTilt(css, rotateX, rotateY);
    let nextActiveCss = updateSectionCssValue(
      activeCss,
      "perspective",
      getSectionCssValue(updated, "perspective"),
    );
    nextActiveCss = updateSectionCssValue(
      nextActiveCss,
      "transform",
      getSectionCssValue(updated, "transform"),
    );
    onChange(nextActiveCss);
  };
  const polygon = getSectionCssValue(css, "clip-path");
  const points = polygon.match(/\d+(?:\.\d+)?% \d+(?:\.\d+)?%/g)?.map((point) =>
    point.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [0, 0],
  ) ?? [[0, 0], [100, 0], [100, 100], [0, 100]];
  const setCorner = (index: number, axis: 0 | 1, value: number) => {
    const updatedPoints = points.map((point) => [...point]);
    updatedPoints[index][axis] = Math.max(0, Math.min(100, value));
    const valueString = `polygon(${updatedPoints.map(([x, y]) =>
      `${x}% ${y}%`,
    ).join(", ")})`;
    onChange(updateSectionCssValue(activeCss, "clip-path", valueString));
  };
  const resetCorners = () => onChange(updateSectionCssValue(activeCss, "clip-path", ""));
  const depthValue = Number.parseFloat(getSectionCssValue(css, "perspective")) || 0;

  return (
    <fieldset className="website-builder-visual-group">
      <legend>Transform</legend>
      <p className="website-builder-field-hint">
        Use the buttons for incremental adjustments or enter precise values.
      </p>
      {allowRotation ? (
        <TiltBallControl
          onChange={setTilt}
          rotateX={getTransformFunctionValue(css, "rotateX")}
          rotateY={getTransformFunctionValue(css, "rotateY")}
        />
      ) : (
        <p className="website-builder-field-hint">
          Rotation is disabled on the main section. Select a nested element to rotate it.
        </p>
      )}
      {([
        ["rotate", "Rotation", -360, 360],
        ["rotateX", "Tilt X", -80, 80],
        ["rotateY", "Tilt Y", -80, 80],
        ["rotateZ", "Z-axis rotation", -360, 360],
        ["skewX", "Skew X", -80, 80],
        ["skewY", "Skew Y", -80, 80],
      ] as const)
        .filter(([name]) => allowRotation ||
          !["rotate", "rotateX", "rotateY", "rotateZ"].includes(name))
        .map(([name, label, min, max]) => {
        const value = getTransformFunctionValue(css, name);
        return (
          <TransformStepper
            key={name}
            label={label}
            max={max}
            min={min}
            onChange={(next) => setAngle(name, next)}
            step={1}
            value={value}
            unit="°"
          />
        );
      })}
      <TransformStepper
        label="Z-axis depth"
        max={500}
        min={-500}
        onChange={(next) => {
          const effectiveCss = setTranslateZValue(css, next);
          const nextActiveCss = setTranslateZValue(activeCss, next);
          onChange(updateSectionCssValue(
            nextActiveCss,
            "transform",
            getSectionCssValue(effectiveCss, "transform"),
          ));
        }}
        step={10}
        value={getTranslateZValue(css)}
        unit="px"
      />
      <TransformStepper
        label="Perspective depth"
        max={3000}
        min={0}
        onChange={setPerspectiveDepth}
        step={100}
        value={depthValue}
        unit="px"
      />
      <fieldset className="website-builder-transform-corners">
        <legend>Corner perspective</legend>
        {["Top left", "Top right", "Bottom right", "Bottom left"].map((label, index) => (
          <div className="website-builder-transform-corner" key={label}>
            <strong>{label}</strong>
            {(["X", "Y"] as const).map((axisLabel, axisIndex) => (
              <label key={axisLabel}>
                {axisLabel}
                <input
                  aria-label={`${label} ${axisLabel} position`}
                  max={100}
                  min={0}
                  onChange={(event) => setCorner(
                    index,
                    axisIndex as 0 | 1,
                    Number(event.target.value),
                  )}
                  type="number"
                  value={points[index]?.[axisIndex] ?? (axisIndex === 0
                    ? index === 1 || index === 2 ? 100 : 0
                    : index >= 2 ? 100 : 0)}
                />
              </label>
            ))}
          </div>
        ))}
        <button className="secondary-button" onClick={resetCorners} type="button">
          Reset corners
        </button>
      </fieldset>
    </fieldset>
  );
}

function backgroundImageUrlError(value: string) {
  return value.trim() && !safeWebsitePageImageUrl(value)
    ? "Use a site-relative path or an HTTP(S) image URL."
    : null;
}

function MediaPickerDialog({
  websiteId,
  selectedUrl,
  onSelect,
  onClose,
}: {
  websiteId: string;
  selectedUrl: string;
  onSelect: (image: WebsiteMedia) => void;
  onClose: () => void;
}) {
  const [media, setMedia] = useState<WebsiteMedia[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getWebsiteMedia(websiteId)
      .then((response) => {
        if (active) setMedia(response.media);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this website's media.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [websiteId]);

  return (
    <div className="website-builder-media-overlay">
      <section
        aria-labelledby="website-builder-media-picker-title"
        aria-modal="true"
        className="website-builder-media-dialog"
        role="dialog"
      >
        <header className="website-builder-media-dialog-header">
          <div>
            <span className="card-kicker">WEBSITE MEDIA</span>
            <h2 id="website-builder-media-picker-title">Choose a background image</h2>
          </div>
          <button
            aria-label="Close media library"
            className="website-builder-remove-section"
            onClick={onClose}
            type="button"
          >
            <X size={15} />
          </button>
        </header>
        {isLoading ? (
          <div className="website-media-state" role="status">
            <LoaderCircle className="website-creation-spinner" size={17} />
            Loading media...
          </div>
        ) : error ? (
          <p className="website-page-action-error" role="alert">{error}</p>
        ) : media.length ? (
          <div className="website-builder-media-grid">
            {media.map((item) => (
              <button
                aria-pressed={selectedUrl === item.url}
                className={`website-builder-media-option${selectedUrl === item.url ? " is-selected" : ""}`}
                key={item.id}
                onClick={() => onSelect(item)}
                type="button"
              >
                <span className="website-builder-media-thumbnail">
                  <NextImage alt={item.altText || item.title} fill src={item.url} unoptimized />
                </span>
                <span className="website-builder-media-title">{item.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="website-media-empty">
            <span className="website-media-empty-icon"><Images size={20} /></span>
            <strong>No images in this media library</strong>
            <p>Upload an image to the website media library, then choose it here.</p>
            <Link className="secondary-button" href={`/websites/${encodeURIComponent(websiteId)}/media`}>
              Open media library
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default function WebsitePageBuilderPage({
  websiteId,
  pageId,
}: {
  websiteId: string;
  pageId: string;
}) {
  const [website, setWebsite] = useState<Website | null>(null);
  const [page, setPage] = useState<WebsitePage | null>(null);
  const [websitePages, setWebsitePages] = useState<WebsitePage[]>([]);
  const [themePrimaryColor, setThemePrimaryColor] = useState("#157e70");
  const [elements, setElements] = useState<WebsitePageBuilderElement[]>([]);
  const [customCode, setCustomCode] = useState<WebsitePageBuilderCustomCode>({
    html: "",
    css: "",
    javascript: "",
  });
  const [showPageTitle, setShowPageTitle] = useState(true);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [carouselPreviewSlideIndex, setCarouselPreviewSlideIndex] = useState(0);
  const [carouselDesignTarget, setCarouselDesignTarget] =
    useState<WebsitePageCarouselDesignTarget>("textBox");
  const [addingToContainerId, setAddingToContainerId] = useState<string | null>(null);
  const [libraryPreviewElements] = useState(() => ({
    hero: createLibraryPreview("hero"),
    text: createLibraryPreview("text"),
    image: createLibraryPreview("image"),
    features: createLibraryPreview("features"),
    callToAction: createLibraryPreview("callToAction"),
  }));
  const [activeTab, setActiveTab] = useState<BuilderTab>("library");
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>("settings");
  const [canvasView, setCanvasView] = useState<"preview" | "code">("preview");
  const [canvasViewport, setCanvasViewport] = useState<CanvasViewport>("desktop");
  const [codePanelTab, setCodePanelTab] = useState<CodePanelTab>("html");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("content");
  const [mediaPickerTarget, setMediaPickerTarget] = useState<BackgroundImageTarget | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isValidatingSeo, setIsValidatingSeo] = useState(false);
  const [isSeoReviewOpen, setIsSeoReviewOpen] = useState(false);
  const [isGenerationOpen, setIsGenerationOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingField, setIsGeneratingField] = useState(false);
  const [fieldGenerationError, setFieldGenerationError] = useState<string | null>(null);
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [primaryKeyword, setPrimaryKeyword] = useState("");
  const [secondaryKeywords, setSecondaryKeywords] = useState("");
  const [seoReport, setSeoReport] = useState<WebsiteSeoReport | null>(null);
  const [generationKeyword, setGenerationKeyword] = useState("");
  const [generationBrief, setGenerationBrief] = useState("");
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [generatedDraft, setGeneratedDraft] = useState<WebsitePageGenerationDraft | null>(null);
  const [generatedReport, setGeneratedReport] = useState<WebsiteSeoReport | null>(null);
  const [selectedGeneratedLinkIds, setSelectedGeneratedLinkIds] = useState<string[]>([]);
  const [generatedLinkAnchors, setGeneratedLinkAnchors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function selectBuilderElement(elementId: string | null) {
    setSelectedElementId(elementId);
    setCarouselPreviewSlideIndex(0);
    const element = elementId
      ? findWebsitePageBuilderElement(elements, elementId)
      : undefined;
    setCarouselDesignTarget(element?.type === "carousel" ? "carousel" : "textBox");
  }

  function selectCarouselDesignTarget(target: WebsitePageCarouselDesignTarget) {
    setCarouselDesignTarget(target);
    setInspectorMode("settings");
    setInspectorTab("style");
  }

  useEffect(() => {
    let active = true;

    Promise.all([
      getWebsiteById(websiteId),
      getWebsitePages(websiteId),
      getWebsiteDesign(websiteId),
    ])
      .then(([loadedWebsite, loadedPages, design]) => {
        if (!active) return;
        const loadedPage = loadedPages.find((item) => item.id === pageId);
        if (!loadedPage) {
          setError("This page could not be found in the selected website.");
          return;
        }
        const loadedElements = parseWebsitePageBuilderElementsForEditor(loadedPage.content);
        setWebsite(loadedWebsite);
        setWebsitePages(loadedPages);
        setThemePrimaryColor(getSelectedWebsitePrimaryColor(design));
        setPage(loadedPage);
        setElements(loadedElements);
        setCustomCode(parseWebsitePageBuilderCustomCode(loadedPage.content));
        setShowPageTitle(parseWebsitePageBuilderShowTitle(loadedPage.content));
        setSelectedElementId(loadedElements[0]?.id ?? null);
        setCarouselPreviewSlideIndex(0);
        setSeoTitle(loadedPage.seoTitle ?? "");
        setMetaDescription(loadedPage.metaDescription ?? "");
        setPrimaryKeyword(loadedPage.primaryKeyword ?? "");
        setSecondaryKeywords(loadedPage.secondaryKeywords?.join(", ") ?? "");
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this page.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageId, websiteId]);

  const selectedElement = selectedElementId
    ? findWebsitePageBuilderElement(elements, selectedElementId)
    : undefined;
  const selectedColumnId = selectedElement?.type === "container" &&
    isBuilderColumn(elements, selectedElement.id)
    ? selectedElement.id
    : null;
  const selectedElementIsMainSection = Boolean(
    selectedElement &&
    findBuilderElementParentId(elements, selectedElement.id) === null,
  );
  const selectedElementParentId = selectedElement
    ? findBuilderElementParentId(elements, selectedElement.id)
    : undefined;
  const selectedElementParent = selectedElementParentId
    ? findWebsitePageBuilderElement(elements, selectedElementParentId)
    : null;
  const selectedElementIsSectionContainer = Boolean(
    selectedElement?.type === "container" &&
    selectedElementParent?.customClass.split(/\s+/).includes(websitePageSectionRootClass),
  );
  const selectedElementIsSectionRow = Boolean(
    selectedElement?.customClass.split(/\s+/).includes(websitePageSectionRowClass),
  );
  const selectedElementIsSectionGridColumn = Boolean(
    selectedElementParent?.customClass.split(/\s+/).includes(websitePageSectionRowClass),
  );
  const selectedElementColumnSpan = Number(
    /\bcol-span-(\d{1,2})\b/.exec(selectedElement?.customClass ?? "")?.[1] ?? 12,
  );
  const activeCarouselSlideEditorIndex =
    selectedElement?.type === "carousel" && selectedElement.carouselSlides.length > 0
      ? Math.min(carouselPreviewSlideIndex, selectedElement.carouselSlides.length - 1)
      : 0;
  const activeTestimonialEditorIndex =
    selectedElement?.type === "testimonialCarousel" && selectedElement.testimonials.length > 0
      ? Math.min(carouselPreviewSlideIndex, selectedElement.testimonials.length - 1)
      : 0;
  const selectedSection = selectedElement?.legacySection ?? null;
  const selectedSectionCss = selectedSection
    ? parseWebsitePageSectionCss(selectedElement ? getResponsiveCss(selectedElement) : selectedSection.customCss)
    : null;
  const selectedElementCss = selectedElement
    ? parseWebsitePageSectionCss(getResponsiveCss(selectedElement))
    : null;
  const selectedElementResponsiveCss = selectedElement
    ? getResponsiveCss(selectedElement)
    : "";
  const selectedElementInheritedCss = selectedElement
    ? getInheritedResponsiveCss(selectedElement)
    : "";
  const selectedElementResolvedCss = mergeSectionCss(
    selectedElementInheritedCss,
    selectedElementResponsiveCss,
  );
  const selectedContainerGridTemplate = selectedElement
    ? getSectionCssValue(selectedElementResolvedCss, "grid-template-columns")
    : "";
  const selectedContainerRepeat = /repeat\(\s*((?:[1-9]|1[0-2]))\s*,/i.exec(selectedContainerGridTemplate);
  const selectedContainerPercentages = selectedContainerGridTemplate
    .split(/\s+/)
    .filter((value) => /^\d+(?:\.\d+)?%$/.test(value))
    .map((value) => Number.parseFloat(value));
  const selectedContainerColumns = selectedElement?.type === "container"
    ? selectedContainerRepeat
      ? Number(selectedContainerRepeat[1])
      : selectedContainerPercentages.length > 0
        ? selectedContainerPercentages.length
        : (selectedContainerGridTemplate.match(/minmax\(0,\s*1fr\)/gi)?.length ??
          selectedElement.columns)
    : 1;
  const selectedContainerDirection = selectedElementIsSectionRow
    ? selectedElement?.direction ?? "row"
    : selectedElement?.type === "container" && selectedContainerGridTemplate
      ? selectedContainerColumns > 1 ? "row" : "column"
      : selectedElement?.direction ?? "column";
  const selectedContainerWidths = selectedElement?.type === "container"
    ? selectedContainerPercentages.length === selectedContainerColumns
      ? selectedContainerPercentages
      : selectedElement.columnWidths.length === selectedContainerColumns
        ? selectedElement.columnWidths
        : Array.from({ length: selectedContainerColumns }, () => 100 / selectedContainerColumns)
    : [];
  const selectedElementTabletCss = selectedElement
    ? parseWebsitePageSectionCss(selectedElement.tabletCss)
    : null;
  const selectedElementMobileCss = selectedElement
    ? parseWebsitePageSectionCss(selectedElement.mobileCss)
    : null;
  const elementCount = flattenBuilderElements(elements).length;
  const appliedLinkPageIds = websitePages.flatMap((candidate) => {
    const targetPath = verifiedPagePath(candidate);
    return targetPath && flattenBuilderElements(elements).some(
      (element) => element.type === "button" && element.buttonUrl === targetPath,
    )
      ? [candidate.id]
      : [];
  });
  const generatedCode = codePanelTab === "html"
    ? selectedElement
      ? generatedElementMarkup(selectedElement)
      : elements.map((element) => generatedElementMarkup(element)).join("\n")
    : codePanelTab === "css"
      ? selectedElement
        ? generatedElementCss(selectedElement)
        : selectedSection?.customCss || "/* No element styles yet */"
      : customCode.javascript || "// No custom JavaScript";
  const generatedPageHtml = elements
    .map((element) => generatedElementMarkup(element))
    .join("\n");
  const generatedPageCss = flattenBuilderElements(elements)
    .map((element) => generatedElementCss(element))
    .filter((css) => css && css !== "/* No element styles yet */")
    .join("\n\n");

  function markChanged() {
    setNotice(null);
    setError(null);
    setFieldGenerationError(null);
    setSeoReport(null);
  }

  async function handleGenerateField(
    field: WebsitePageGenerationField,
    currentValue: string,
    fieldContext: string,
    applyValue: (value: string) => void,
  ) {
    if (!page || isGeneratingField) return;

    setIsGeneratingField(true);
    setFieldGenerationError(null);
    try {
      const generated = await generateWebsitePageFieldDraft(websiteId, page.id, {
        field,
        current_value: currentValue,
        content: serializeWebsitePageBuilderElements(elements, customCode, showPageTitle),
        field_context: fieldContext,
      });
      applyValue(generated.value);
      markChanged();
    } catch (generationError: unknown) {
      setFieldGenerationError(
        generationError instanceof Error
          ? generationError.message
          : "Could not generate this field.",
      );
    } finally {
      setIsGeneratingField(false);
    }
  }

  async function generateColumnDesign(
    elementId: string,
  ): Promise<WebsitePageColumnDesignSuggestion> {
    if (!page || !website) throw new Error("The page is not ready for AI suggestions.");
    const column = findWebsitePageBuilderElement(elements, elementId);
    if (!column || column.type !== "container" || column.children.length > 0) {
      throw new Error("AI suggestions are available only for empty columns.");
    }

    const isFirstSection = Boolean(
      elements[0] && containsBuilderElement(elements[0], elementId),
    );
    const existingSections = flattenBuilderElements(elements)
      .map((element) => {
        const content = [
          element.heading,
          element.body,
          element.buttonText && `Button: ${element.buttonText}`,
          ...element.items,
        ].filter(Boolean).join(" | ");
        return `- ${element.type}${element.tag ? ` (${element.tag})` : ""}: ${content || "(no text content)"}`;
      })
      .slice(0, 40)
      .join("\n")
      .slice(0, 300);
    const context = [
      `Site: ${website.name.slice(0, 80)}${website.category ? ` (${website.category.slice(0, 40)})` : ""}`,
      website.url && `URL: ${website.url.slice(0, 100)}`,
      website.description && `About: ${website.description.slice(0, 100)}`,
      `Page: ${page.title.slice(0, 60)} (${(page.path ?? pagePath(page.slug)).slice(0, 60)})`,
      (primaryKeyword || secondaryKeywords) &&
        `Topics: ${[primaryKeyword, ...splitKeywords(secondaryKeywords)].filter(Boolean).join(", ").slice(0, 100)}`,
      "Existing page content, in document order:",
      existingSections || "(The page is currently empty.)",
    ].filter(Boolean).join("\n");
    const generationBrief = [
      isFirstSection
        ? "Create exactly one hero section for the first section of this page. Include a clear H1 and concise paragraph. Use a relevant background image URL only if one is available in the context; otherwise use a dark, theme-appropriate background. Do not generate a whole page, nested columns, raw HTML, scripts, or placeholders."
        : "Create exactly one compact, visually complete section for this empty column. Use the site/page context and existing content to make it complementary, not repetitive. Do not generate a whole page, nested columns, raw HTML, scripts, or placeholders. Return a standard structured page section.",
      context,
    ].join("\n\n").slice(0, 1200);
    const { draft } = await generateWebsitePageDraft(websiteId, page.id, {
      brief: generationBrief,
      primary_keyword: primaryKeyword.trim(),
      secondary_keywords: splitKeywords(secondaryKeywords),
    });

    const generatedSections = Array.isArray(draft.sections)
      ? draft.sections.flatMap((candidate) => {
        const serialized = serializeWebsitePageSections([candidate]);
        const [normalized] = parseWebsitePageSections(serialized);
        return normalized && normalized.id !== "legacy-text" ? [normalized] : [];
      })
      : [];
    const preferredSection = isFirstSection
      ? generatedSections.find((section) => section.type === "hero") ??
        generatedSections.find((section) => section.type !== "columns")
      : [
        generatedSections.find((section) => section.type === "features" && section.items.length > 0),
        generatedSections.find((section) => section.type === "callToAction"),
        generatedSections.find((section) => section.type === "hero" && Boolean(section.buttonText)),
        generatedSections.find((section) => section.type === "image" && Boolean(section.imageUrl)),
        generatedSections.find((section) => section.type !== "columns"),
      ].find((section) => section !== undefined);
    if (!preferredSection || preferredSection.type === "columns") {
      throw new Error("The AI did not return a usable single-column section design.");
    }

    const sectionForBuilder = isFirstSection
      ? {
        ...preferredSection,
        type: "hero" as const,
        backgroundImageUrl: preferredSection.backgroundImageUrl || preferredSection.imageUrl,
      }
      : preferredSection;
    const sectionForBuilderWithId = {
      ...sectionForBuilder,
      id: createWebsitePageSection(sectionForBuilder.type).id,
    };
    const generatedElement = createWebsitePageBuilderElementFromSection(
      sectionForBuilderWithId,
    );
    if (isFirstSection) {
      const headingIndex = generatedElement.children.findIndex(
        (child) => child.type === "heading",
      );
      if (headingIndex < 0 || !generatedElement.children[headingIndex].heading.trim() ||
          !sectionForBuilder.body.trim()) {
        throw new Error("The AI did not return the H1 and paragraph required for the hero section.");
      }

      const heading = generatedElement.children[headingIndex];
      const heroHeading: WebsitePageBuilderElement = {
        ...heading,
        type: "htmlElement",
        tag: "h1",
        body: heading.heading,
        heading: "",
        customCss: "margin: 0;\ncolor: #ffffff;\nfont-size: clamp(32px, 5vw, 56px);\nfont-weight: 700;\nline-height: 1.08;\ntext-align: center",
      };
      const heroParagraph = generatedElement.children.find(
        (child) => child.id === `${sectionForBuilderWithId.id}-text`,
      );
      if (!heroParagraph) {
        throw new Error("The AI did not return the paragraph required for the hero section.");
      }
      const heroContent = createWebsitePageBuilderElement("container");
      heroContent.customClass = "website-page-hero-content";
      heroContent.customCss = "padding: 36px;\ntext-align: center;\njustify-items: center";
      heroContent.children = [heroHeading, heroParagraph];
      return {
        element: heroContent,
        sectionBackground: "themePrimary",
      };
    } else {
      generatedElement.customCss = generatedElement.customCss.replace(
        "padding: 40px",
        "padding: 16px",
      );
    }

    return { element: generatedElement };
  }

  function acceptColumnDesign(
    elementId: string,
    suggestion: WebsitePageColumnDesignSuggestion,
  ) {
    const column = findWebsitePageBuilderElement(elements, elementId);
    if (!column || column.type !== "container" || column.children.length > 0) {
      throw new Error("This column is no longer empty. The suggestion was not applied.");
    }
    const sectionRoot = suggestion.sectionBackground
      ? elements.find((element) => containsBuilderElement(element, elementId))
      : undefined;
    if (
      suggestion.sectionBackground &&
      (!sectionRoot || sectionRoot.type !== "container" || sectionRoot.id === column.id)
    ) {
      throw new Error("The hero background could not be applied to its section.");
    }
    if (elementCount + getBuilderElementCount(suggestion.element) > 500) {
      throw new Error("This page cannot contain more than 500 elements.");
    }

    if (sectionRoot && suggestion.sectionBackground) {
      updateElement(sectionRoot.id, {
        backgroundImageUrl: "",
        customCss: [
          sectionRoot.customCss,
          "padding: 36px",
        ].filter(Boolean).join(";\n"),
        customClass: [
          sectionRoot.customClass,
          "website-page-hero",
        ]
          .filter(Boolean)
          .join(" "),
      });
    }
    updateElement(elementId, { children: [suggestion.element] });
  }

  function updateSeoTitle(value: string) {
    setSeoTitle(value);
    markChanged();
  }

  function updatePageTitle(value: string) {
    setPage((current) => current ? { ...current, title: value } : current);
    markChanged();
  }

  function updateMetaDescription(value: string) {
    setMetaDescription(value);
    markChanged();
  }

  function updatePrimaryKeyword(value: string) {
    setPrimaryKeyword(value);
    markChanged();
  }

  function updateSecondaryKeywords(value: string) {
    setSecondaryKeywords(value);
    markChanged();
  }

  async function handleValidateSeo() {
    if (!page) return;

    setIsValidatingSeo(true);
    setError(null);
    try {
      const report = await validateWebsitePageSeo(websiteId, page.id, {
        title: page.title,
        seo_title: seoTitle,
        meta_description: metaDescription,
        primary_keyword: primaryKeyword,
        secondary_keywords: splitKeywords(secondaryKeywords),
        content: serializeWebsitePageBuilderElements(elements, customCode, showPageTitle),
      });
      setSeoReport(report);
    } catch (validationError: unknown) {
      setError(
        validationError instanceof Error
          ? validationError.message
          : "Could not validate this page's SEO.",
      );
    } finally {
      setIsValidatingSeo(false);
    }
  }


  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!page) return;
    setGenerationError(null);
    setIsGenerating(true);

    try {
      const result = await generateWebsitePageDraft(websiteId, page.id, {
        brief: generationBrief.trim(),
        primary_keyword: generationKeyword.trim(),
        secondary_keywords: splitKeywords(secondaryKeywords),
      });
      setGeneratedDraft(result.draft);
      setGeneratedReport(result.report);
      setGeneratedLinkAnchors(Object.fromEntries(
        result.draft.link_suggestions.map((suggestion) => [
          String(suggestion.target_page_id),
          suggestion.anchor_text,
        ]),
      ));
    } catch (generationFailure: unknown) {
      setGenerationError(
        generationFailure instanceof Error
          ? generationFailure.message
          : "Could not generate a page draft.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function applyGeneratedDraft() {
    if (!page || !generatedDraft) return;
    const generatedElements = parseWebsitePageBuilderElementsForEditor(generatedDraft.content);
    if (generatedElements.length === 0) {
      setGenerationError("The generated page draft did not contain usable sections.");
      return;
    }

    const approvedLinks = generatedDraft.link_suggestions.filter((suggestion) =>
      selectedGeneratedLinkIds.includes(String(suggestion.target_page_id)),
    );
    let hasInvalidApprovedLink = false;
    const linkElements = approvedLinks.flatMap((suggestion) => {
      const target = websitePages.find((candidate) =>
        candidate.id === String(suggestion.target_page_id) &&
        candidate.status === "published" &&
        candidate.id !== page.id,
      );
      const targetPath = target ? verifiedPagePath(target) : null;
      const reportedPathMatches = target && targetPath === suggestion.target_path;
      const anchorText = (
        generatedLinkAnchors[String(suggestion.target_page_id)] ?? suggestion.anchor_text
      ).trim();

      if (!target || !reportedPathMatches || !targetPath || !anchorText) {
        hasInvalidApprovedLink = true;
        return [];
      }

      const link = createWebsitePageBuilderElement("button");
      link.buttonText = anchorText;
      link.buttonUrl = targetPath;
      return [link];
    });
    if (hasInvalidApprovedLink) {
      setGenerationError("Review each selected link and its anchor text before applying the draft.");
      return;
    }

    setElements([...generatedElements, ...linkElements]);
    selectBuilderElement(generatedElements[0]?.id ?? linkElements[0]?.id ?? null);
    setPage({ ...page, title: generatedDraft.page_title });
    setSeoTitle(generatedDraft.seo.seo_title);
    setMetaDescription(generatedDraft.seo.meta_description);
    setPrimaryKeyword(generatedDraft.seo.primary_keyword);
    setSecondaryKeywords(generatedDraft.seo.secondary_keywords.join(", "));
    setSeoReport(generatedReport);
    setGenerationError(null);
    setIsGenerationOpen(false);
    setNotice("Draft applied to the builder. Save changes to keep it.");
    setError(null);
  }

  function addReviewedInternalLink(target: WebsitePage, anchorText: string) {
    if (!page || target.websiteId !== websiteId || target.id === page.id || target.status !== "published") {
      setError("Only a different published page from this website can be linked.");
      return;
    }

    const targetPath = verifiedPagePath(target);
    if (!targetPath) {
      setError("The selected page does not have a safe, valid URL path.");
      return;
    }

    const alreadyLinked = flattenBuilderElements(elements).some(
      (element) => element.type === "button" && element.buttonUrl === targetPath,
    );
    if (alreadyLinked) {
      setError("This page already links to that destination.");
      return;
    }

    const link = createWebsitePageBuilderElement("button");
    link.buttonText = anchorText;
    link.buttonUrl = targetPath;
    setElements((current) => [...current, link]);
    selectBuilderElement(link.id);
    setError(null);
    setNotice(`Link to ${target.title} added. Save changes to keep it.`);
    setSeoReport(null);
  }

  function addSection(
    type: WebsitePageSectionType,
    columnCount = 1,
    insertIndex?: number,
    parentId: string | null = null,
  ) {
    const section = createWebsitePageSection(type, columnCount);
    const element = createWebsitePageBuilderElementFromSection(
      section,
      { emptyColumns: type === "columns" },
    );
    if (elementCount + getBuilderElementCount(element) > 500) {
      setError("This page cannot contain more than 500 elements.");
      return;
    }
    if (parentId) {
      const parent = findWebsitePageBuilderElement(elements, parentId);
      const parentDepth = getBuilderElementDepth(elements, parentId);
      if (!parent || (parent.type !== "container" && parent.type !== "htmlElement")) return;
      if (parent.children.length >= 100) {
        setError("A container cannot contain more than 100 elements.");
        return;
      }
      if (
        parentDepth === null ||
        parentDepth + 1 + getBuilderElementHeight(element) > 16
      ) {
        setError("Elements can be nested no more than 16 levels deep.");
        return;
      }
    }
    setElements((current) =>
      insertWebsitePageBuilderElement(
        current,
        parentId,
        element,
        insertIndex ?? (parentId
          ? findWebsitePageBuilderElement(current, parentId)?.children.length ?? 0
          : current.length),
      ),
    );
    const firstColumnId = element.children[0]?.children[0]?.id;
    selectBuilderElement(type === "columns" ? firstColumnId ?? element.id : element.id);
    markChanged();
  }

  function addBlankSection() {
    const section = createWebsitePageBuilderElement("container");
    const content = createWebsitePageBuilderElement("container");
    const row = createBuilderSectionRow();

    section.customClass = `section ${websitePageSectionRootClass}`;
    section.customCss = "width: 100%;\nmargin: 0px;\npadding: 10px;\nbackground-color: transparent";
    content.customClass = `container ${websitePageSectionContainerClass}`;
    content.customCss = "gap: 16px";
    content.children = [row];
    section.children = [content];

    if (elementCount + 4 > 500) {
      setError("This page cannot contain more than 500 elements.");
      return;
    }

    setElements((current) => [...current, section]);
    selectBuilderElement(content.id);
    markChanged();
  }

  function addBuilderSectionRow(containerId: string) {
    const parent = findWebsitePageBuilderElement(elements, containerId);
    if (
      !parent ||
      parent.type !== "container" ||
      !parent.customClass.split(/\s+/).includes(websitePageSectionContainerClass)
    ) {
      setError("Select a section container before adding a row.");
      return;
    }
    if (parent.children.length >= 100) {
      setError("A section container cannot contain more than 100 elements.");
      return;
    }
    const row = createBuilderSectionRow();
    const parentDepth = getBuilderElementDepth(elements, parent.id);
    if (
      parentDepth === null ||
      parentDepth + 1 + getBuilderElementHeight(row) > 16
    ) {
      setError("Elements can be nested no more than 16 levels deep.");
      return;
    }
    if (elementCount + 2 > 500) {
      setError("This page cannot contain more than 500 elements.");
      return;
    }

    setElements((current) =>
      insertWebsitePageBuilderElement(current, parent.id, row, parent.children.length),
    );
    selectBuilderElement(row.id);
    markChanged();
  }

  function addBuilderSectionColumn(rowId: string) {
    const row = findWebsitePageBuilderElement(elements, rowId);
    if (
      !row ||
      row.type !== "container" ||
      !row.customClass.split(/\s+/).includes(websitePageSectionRowClass)
    ) {
      setError("Select a section row before adding a column.");
      return;
    }
    if (row.children.length >= 100) {
      setError("A row cannot contain more than 100 elements.");
      return;
    }
    const parentDepth = getBuilderElementDepth(elements, row.id);
    if (parentDepth === null || parentDepth + 1 > 16) {
      setError("Elements can be nested no more than 16 levels deep.");
      return;
    }
    if (elementCount >= 500) {
      setError("This page cannot contain more than 500 elements.");
      return;
    }
    const column = createWebsitePageBuilderElement("container");
    column.customClass = "col-span-12";
    column.customCss = "padding: 0px";

    setElements((current) =>
      insertWebsitePageBuilderElement(current, row.id, column, row.children.length),
    );
    selectBuilderElement(column.id);
    markChanged();
  }

  function addWidget(
    type: Exclude<WebsitePageBuilderElementType, "legacySection">,
    parentId: string | null = null,
    tag?: WebsitePageHtmlElementTag,
    insertIndex?: number,
  ) {
    const element = createWebsitePageBuilderElement(type);
    if (tag) element.tag = tag;
    if (type === "spacer") element.customCss = "height: 32px";
    if (elementCount >= 500) {
      setError("This page cannot contain more than 500 elements.");
      return;
    }
    if (parentId) {
      const parent = findWebsitePageBuilderElement(elements, parentId);
      const parentDepth = getBuilderElementDepth(elements, parentId);
      if (!parent || (parent.type !== "container" && parent.type !== "htmlElement")) return;
      if (parent.children.length >= 100) {
        setError("A container cannot contain more than 100 elements.");
        return;
      }
      if (parentDepth === null || parentDepth + 1 > 16) {
        setError("Elements can be nested no more than 16 levels deep.");
        return;
      }
    }
    setElements((current) =>
      insertWebsitePageBuilderElement(
        current,
        parentId,
        element,
        insertIndex ?? (parentId
          ? findWebsitePageBuilderElement(current, parentId)?.children.length ?? 0
          : current.length),
      ),
    );
    selectBuilderElement(element.id);
    setAddingToContainerId(null);
    markChanged();
  }

  function updateSection(sectionId: string, updates: Partial<WebsitePageSection>) {
    setElements((current) => {
      const element = findWebsitePageBuilderElement(current, sectionId);
      if (!element?.legacySection) return current;
      return updateWebsitePageBuilderElement(current, sectionId, {
        heading: updates.heading ?? element.heading,
        backgroundImageUrl: updates.backgroundImageUrl ?? element.backgroundImageUrl,
        legacySection: { ...element.legacySection, ...updates },
      });
    });
    markChanged();
  }

  function updateElement(
    elementId: string,
    updates: Partial<WebsitePageBuilderElement>,
  ) {
    setElements((current) =>
      updateWebsitePageBuilderElement(current, elementId, updates),
    );
    markChanged();
  }

  function getResponsiveCss(element: WebsitePageBuilderElement) {
    if (canvasViewport === "tablet") return element.tabletCss;
    if (canvasViewport === "mobile") return element.mobileCss;
    return element.legacySection?.customCss ?? element.customCss;
  }

  function getInheritedResponsiveCss(element: WebsitePageBuilderElement) {
    if (canvasViewport === "tablet") {
      return element.legacySection?.customCss ?? element.customCss;
    }
    if (canvasViewport === "mobile") {
      return mergeSectionCss(
        element.legacySection?.customCss ?? element.customCss,
        element.tabletCss,
      );
    }
    return "";
  }

  function updateResponsiveCss(elementId: string, css: string) {
    const element = findWebsitePageBuilderElement(elements, elementId);
    if (!element) return;
    if (canvasViewport === "desktop" && element.legacySection) {
      updateSection(elementId, { customCss: css });
      return;
    }
    const cssProperty = canvasViewport === "tablet"
      ? "tabletCss"
      : canvasViewport === "mobile"
        ? "mobileCss"
        : "customCss";
    updateElement(elementId, { [cssProperty]: css });
  }

  function updateResponsiveCssProperty(
    elementId: string,
    property: SectionCssProperty,
    value: string,
  ) {
    const element = findWebsitePageBuilderElement(elements, elementId);
    if (!element) return;
    updateResponsiveCss(
      elementId,
      updateSectionCssValue(getResponsiveCss(element), property, value),
    );
  }

  function resizeCanvasElement(elementId: string, width: number, height: number) {
    const element = findWebsitePageBuilderElement(elements, elementId);
    if (!element || element.type === "legacySection") return;
    const cssProperty = canvasViewport === "tablet"
      ? "tabletCss"
      : canvasViewport === "mobile"
        ? "mobileCss"
        : "customCss";
    let css = element[cssProperty];
    if (["", "static"].includes(getSectionCssValue(css, "position"))) {
      css = updateSectionCssValue(css, "position", "relative");
    }
    css = updateSectionCssValue(css, "width", `${width}px`);
    css = updateSectionCssValue(css, "height", `${height}px`);
    updateElement(elementId, { [cssProperty]: css });
  }

  function moveCanvasElement(
    elementId: string,
    left: number,
    top: number,
  ) {
    const element = findWebsitePageBuilderElement(elements, elementId);
    if (!element || element.type === "legacySection") return;
    const cssProperty = canvasViewport === "tablet"
      ? "tabletCss"
      : canvasViewport === "mobile"
        ? "mobileCss"
        : "customCss";
    let css = element[cssProperty];
    if (["", "static"].includes(getSectionCssValue(css, "position"))) {
      css = updateSectionCssValue(css, "position", "relative");
    }
    css = updateSectionCssValue(css, "right", "");
    css = updateSectionCssValue(css, "bottom", "");
    css = updateSectionCssValue(css, "left", `${left}px`);
    css = updateSectionCssValue(css, "top", `${top}px`);
    updateElement(elementId, { [cssProperty]: css });
  }

  function updateColumn(
    sectionId: string,
    columnId: string,
    updates: Partial<WebsitePageColumn>,
  ) {
    setElements((current) => {
      const element = findWebsitePageBuilderElement(current, sectionId);
      if (!element?.legacySection) return current;
      return updateWebsitePageBuilderElement(current, sectionId, {
        legacySection: {
          ...element.legacySection,
          columns: element.legacySection.columns.map((column) =>
            column.id === columnId ? { ...column, ...updates } : column,
          ),
        },
      });
    });
    markChanged();
  }

  function selectBackgroundImage(image: WebsiteMedia) {
    if (!mediaPickerTarget) return;

    if (mediaPickerTarget.type === "builder-image") {
      updateElement(mediaPickerTarget.elementId, { imageUrl: image.url });
    } else if (mediaPickerTarget.type === "carousel-slide") {
      const element = findWebsitePageBuilderElement(elements, mediaPickerTarget.elementId);
      if (element) {
        const carouselSlides = element.carouselSlides.map((slide, index) =>
          index === mediaPickerTarget.slideIndex
            ? { ...slide, imageUrl: image.url }
            : slide,
        );
        updateElement(element.id, { carouselSlides });
      }
    } else if (mediaPickerTarget.type === "builder-background") {
      updateElement(mediaPickerTarget.elementId, { backgroundImageUrl: image.url });
    } else if (mediaPickerTarget.type === "builder-feature") {
      const element = findWebsitePageBuilderElement(elements, mediaPickerTarget.elementId);
      if (element) {
        const itemBackgroundImageUrls = [...element.itemBackgroundImageUrls];
        itemBackgroundImageUrls[mediaPickerTarget.itemIndex] = image.url;
        updateElement(element.id, { itemBackgroundImageUrls });
      }
    } else if (mediaPickerTarget.type === "section") {
      updateSection(mediaPickerTarget.sectionId, { backgroundImageUrl: image.url });
    } else if (mediaPickerTarget.type === "image") {
      updateSection(mediaPickerTarget.sectionId, { imageUrl: image.url });
    } else if (mediaPickerTarget.type === "column") {
      updateColumn(mediaPickerTarget.sectionId, mediaPickerTarget.columnId, {
        backgroundImageUrl: image.url,
      });
    } else {
      const section = findWebsitePageBuilderElement(elements, mediaPickerTarget.sectionId)?.legacySection;
      if (section) {
        const itemBackgroundImageUrls = [...section.itemBackgroundImageUrls];
        itemBackgroundImageUrls[mediaPickerTarget.itemIndex] = image.url;
        updateSection(section.id, { itemBackgroundImageUrls });
      }
    }

    setMediaPickerTarget(null);
  }

  function moveSection(sectionId: string, direction: -1 | 1) {
    setElements((current) =>
      moveWebsitePageBuilderElement(current, sectionId, direction),
    );
    markChanged();
  }

  function deleteSection(sectionId: string) {
    if (!findWebsitePageBuilderElement(elements, sectionId)) return;
    setElements((current) =>
      removeWebsitePageBuilderElement(current, sectionId),
    );
    selectBuilderElement(null);
    markChanged();
  }

  function duplicateElement(elementId: string) {
    const siblings = findBuilderElementSiblings(elements, elementId);
    if (siblings && siblings.length >= 100 && siblings !== elements) {
      setError("A container cannot contain more than 100 elements.");
      return;
    }
    const existingIds = new Set(flattenBuilderElements(elements).map((element) => element.id));
    const duplicated = duplicateWebsitePageBuilderElement(elements, elementId);
    const duplicate = flattenBuilderElements(duplicated).find(
      (element) => !existingIds.has(element.id),
    );
    if (!duplicate) return;
    if (elementCount + getBuilderElementCount(duplicate) > 500) {
      setError("This page cannot contain more than 500 elements.");
      return;
    }
    setElements(duplicated);
    selectBuilderElement(duplicate.id);
    markChanged();
  }

  function startWidgetDrag(
    event: DragEvent<HTMLElement>,
    type: string,
    tag?: WebsitePageHtmlElementTag,
  ) {
    event.dataTransfer.setData("application/x-website-page-widget", type);
    if (tag) event.dataTransfer.setData("application/x-website-page-tag", tag);
    event.dataTransfer.effectAllowed = "copy";
  }

  function startSectionDrag(event: DragEvent<HTMLElement>, type: SectionLibraryType) {
    event.dataTransfer.setData("application/x-website-page-section", type);
    event.dataTransfer.effectAllowed = "copy";
  }

  function startElementDrag(event: DragEvent<HTMLElement>, elementId: string) {
    event.stopPropagation();
    event.dataTransfer.setData("application/x-website-page-element", elementId);
    event.dataTransfer.effectAllowed = "move";
  }

  function handleCanvasDrop(event: DragEvent<HTMLElement>, parentId: string | null) {
    event.preventDefault();
    event.stopPropagation();

    if (parentId) {
      const parent = findWebsitePageBuilderElement(elements, parentId);
      if (!parent || (parent.type !== "container" && parent.type !== "htmlElement")) return;
    }

    const sectionType = event.dataTransfer.getData("application/x-website-page-section");
    const sectionOption = sectionOptions.find((option) => option.type === sectionType);
    if (sectionOption) {
      const columnId = parentId && isBuilderColumn(elements, parentId)
        ? parentId
        : selectedColumnId;
      if (columnId) {
        addSection(sectionOption.type, 1, undefined, columnId);
        return;
      }
      const rootId = parentId ? findBuilderElementRootId(elements, parentId) : null;
      const rootIndex = rootId
        ? elements.findIndex((element) => element.id === rootId)
        : -1;
      addSection(
        sectionOption.type,
        1,
        rootIndex >= 0 ? rootIndex + 1 : undefined,
      );
      return;
    }

    const widgetType = event.dataTransfer.getData("application/x-website-page-widget");
    const widgetOption = widgetOptions.find((option) => option.type === widgetType);
    if (widgetOption) {
      const draggedTag = event.dataTransfer.getData("application/x-website-page-tag");
      const tag = websitePageHtmlElementTags.find((candidate) => candidate === draggedTag);
      addWidget(widgetOption.type, parentId, tag);
      return;
    }

    const draggedElementId = event.dataTransfer.getData(
      "application/x-website-page-element",
    );
    const draggedElement = findWebsitePageBuilderElement(elements, draggedElementId);
    if (
      !draggedElement ||
      draggedElement.id === parentId ||
      (parentId && containsBuilderElement(draggedElement, parentId))
    ) {
      return;
    }
    if (parentId) {
      const parent = findWebsitePageBuilderElement(elements, parentId);
      const parentDepth = getBuilderElementDepth(elements, parentId);
      const isExistingChild = parent?.children.some((child) =>
        child.id === draggedElementId,
      );
      if (
        !parent ||
        (parent.type !== "container" && parent.type !== "htmlElement") ||
        (parent.children.length >= 100 && !isExistingChild) ||
        parentDepth === null ||
        parentDepth + 1 + getBuilderElementHeight(draggedElement) > 16
      ) {
        setError(
          parent && parent.children.length >= 100
            ? "A container cannot contain more than 100 elements."
            : "Elements can be nested no more than 16 levels deep.",
        );
        return;
      }
    } else if (getBuilderElementHeight(draggedElement) > 16) {
      setError("Elements can be nested no more than 16 levels deep.");
      return;
    }

    const siblings = parentId
      ? findWebsitePageBuilderElement(elements, parentId)?.children ?? []
      : elements;
    setElements(moveWebsitePageBuilderElementTo(
      elements,
      draggedElementId,
      parentId,
      siblings.length,
    ));
    selectBuilderElement(draggedElementId);
    markChanged();
  }

  function handleDropOnElement(
    event: DragEvent<HTMLElement>,
    targetId: string,
    dropPosition?: string,
  ) {
    event.preventDefault();
    event.stopPropagation();
    const sectionType = event.dataTransfer.getData("application/x-website-page-section");
    const sectionOption = sectionOptions.find((option) => option.type === sectionType);
    if (sectionOption) {
      if (selectedColumnId) {
        addSection(sectionOption.type, 1, undefined, selectedColumnId);
        return;
      }
      const rootId = findBuilderElementRootId(elements, targetId);
      const rootIndex = rootId
        ? elements.findIndex((element) => element.id === rootId)
        : -1;
      if (rootIndex >= 0) {
        addSection(
          sectionOption.type,
          1,
          rootIndex + (dropPosition === "after" ? 1 : 0),
        );
      }
      return;
    }

    const widgetType = event.dataTransfer.getData("application/x-website-page-widget");
    const target = findWebsitePageBuilderElement(elements, targetId);
    const parentId = findBuilderElementParentId(elements, targetId);
    const siblings = findBuilderElementSiblings(elements, targetId);
    const targetIndex = siblings?.findIndex((item) => item.id === targetId) ?? -1;
    const insertIndex = targetIndex + (dropPosition === "after" ? 1 : 0);
    if (widgetType) {
      const option = widgetOptions.find((candidate) => candidate.type === widgetType);
      if (!option || !target || !siblings || parentId === undefined) return;
      const draggedTag = event.dataTransfer.getData("application/x-website-page-tag");
      const tag = websitePageHtmlElementTags.find((candidate) => candidate === draggedTag);
      addWidget(option.type, parentId, tag, insertIndex);
      return;
    }

    const draggedId = event.dataTransfer.getData("application/x-website-page-element");
    const dragged = findWebsitePageBuilderElement(elements, draggedId);
    if (
      !target ||
      !dragged ||
      !siblings ||
      parentId === undefined ||
      draggedId === targetId ||
      containsBuilderElement(dragged, targetId)
    ) return;

    const destinationParent = parentId
      ? findWebsitePageBuilderElement(elements, parentId)
      : undefined;
    const depth = parentId ? getBuilderElementDepth(elements, parentId) : -1;
    const currentSiblings = findBuilderElementSiblings(elements, draggedId);
    const sourceIndex = currentSiblings?.findIndex((item) => item.id === draggedId) ?? -1;
    let adjustedIndex = insertIndex;
    if (currentSiblings === siblings && sourceIndex >= 0 && sourceIndex < insertIndex) {
      adjustedIndex -= 1;
    }

    if (
      (destinationParent && destinationParent.children.length >= 100 &&
        parentId !== findBuilderElementParentId(elements, draggedId)) ||
      (parentId && (depth === null ||
        depth + 1 + getBuilderElementHeight(dragged) > 16))
    ) {
      setError(destinationParent?.children.length === 100
        ? "A container cannot contain more than 100 elements."
        : "Elements can be nested no more than 16 levels deep.");
      return;
    }
    setElements(moveWebsitePageBuilderElementTo(elements, draggedId, parentId, adjustedIndex));
    selectBuilderElement(draggedId);
    markChanged();
  }

  function handlePreview() {
    if (!website || !page) return;
    const previewWindow = window.open("about:blank", "_blank");
    if (!previewWindow) {
      setError("The preview tab was blocked. Allow pop-ups and try again.");
      return;
    }

    try {
      const content = serializeWebsitePageBuilderElements(elements, customCode, showPageTitle);
      if (content.length > 100000) {
        previewWindow.close();
        setError("This page is too large to preview. Remove some content and try again.");
        return;
      }

      const token = createPreviewToken();
      const storageKey = `website-page-preview:${token}`;
      window.localStorage.setItem(storageKey, JSON.stringify({
        website: {
          id: website.id,
          name: website.name,
          url: website.url,
          description: website.description,
        },
        page: {
          id: page.id,
          websiteId: page.websiteId,
          title: page.title,
          slug: page.slug,
          path: page.path ?? `/${page.slug}`,
          content,
        },
      }));
      previewWindow.opener = null;
      previewWindow.location.replace(
        `/page-preview?token=${encodeURIComponent(token)}`,
      );
      setError(null);
    } catch (previewError: unknown) {
      previewWindow.close();
      setError(
        previewError instanceof Error
          ? `Could not prepare the page preview: ${previewError.message}`
          : "Could not prepare the page preview.",
      );
    }
  }

  async function handleSave() {
    if (!page) return;

    const pageElements = flattenBuilderElements(elements);
    const hasInvalidImageUrl = pageElements.some((element) => {
      const section = element.legacySection;
      const imageUrls = [
        element.backgroundImageUrl,
        element.imageUrl,
        element.videoUrl,
        ...element.itemBackgroundImageUrls,
        ...(element.type === "carousel"
          ? element.carouselSlides.map((slide) => slide.imageUrl)
          : []),
        ...(section
          ? [
              section.backgroundImageUrl,
              section.imageUrl,
              ...section.itemBackgroundImageUrls,
              ...section.columns.map((column) => column.backgroundImageUrl),
            ]
          : []),
      ];
      return imageUrls.some((url) =>
        Boolean(url.trim() && !safeWebsitePageImageUrl(url)),
      );
    });
    if (hasInvalidImageUrl) {
      setError("Fix the invalid image URLs before saving.");
      return;
    }

    const content = serializeWebsitePageBuilderElements(elements, customCode, showPageTitle);
    if (content.length > 100000) {
      setError("This page is too large to save. Remove some content or sections and try again.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setNotice(null);
    const status: WebsitePage["status"] = page.status ?? "draft";
    const input = {
      title: page.title,
      slug: page.slug,
      path: page.path ?? pagePath(page.slug),
      content,
      status,
      seo_title: seoTitle.trim() || null,
      meta_description: metaDescription.trim() || null,
      primary_keyword: primaryKeyword.trim() || null,
      secondary_keywords: splitKeywords(secondaryKeywords),
      featured_image: page.featuredImage ?? null,
      canonical_url: page.canonicalUrl ?? null,
      indexable: page.indexable ?? true,
      open_graph_title: page.openGraphTitle ?? null,
      open_graph_description: page.openGraphDescription ?? null,
      open_graph_image: page.openGraphImage ?? null,
      twitter_title: page.twitterTitle ?? null,
      twitter_description: page.twitterDescription ?? null,
      twitter_image: page.twitterImage ?? null,
      schema_markup: page.schemaMarkup ?? null,
    };

    try {
      const report = await validateWebsitePageSeo(websiteId, page.id, {
        title: input.title,
        seo_title: input.seo_title ?? "",
        meta_description: input.meta_description ?? "",
        primary_keyword: input.primary_keyword ?? "",
        secondary_keywords: input.secondary_keywords,
        content,
      });
      setSeoReport(report);
      await updateWebsitePage(websiteId, page.id, input);
      const updatedAt = new Date().toISOString();
      setPage({
        ...page,
        title: input.title,
        slug: input.slug,
        path: input.path,
        content,
        status: input.status,
        seoTitle: input.seo_title,
        metaDescription: input.meta_description,
        primaryKeyword: input.primary_keyword,
        secondaryKeywords: input.secondary_keywords,
        updatedAt,
      });
      setWebsitePages((current) => current.map((item) =>
        item.id === page.id
          ? {
              ...item,
              title: input.title,
              content,
              seoTitle: input.seo_title,
              metaDescription: input.meta_description,
              primaryKeyword: input.primary_keyword,
              secondaryKeywords: input.secondary_keywords,
              updatedAt,
            }
          : item,
      ));
      setNotice(
        report.overall_status === "passed"
          ? "Changes saved."
          : `Changes saved · SEO ${report.overall_status.replaceAll("_", " ")}.`,
      );
    } catch (saveError: unknown) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save this page.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="website-pages-state" role="status">
        <LoaderCircle className="website-creation-spinner" size={18} />
        Loading page builder...
      </div>
    );
  }

  if (error && !page) {
    return (
      <div className="website-pages-state website-pages-load-error" role="alert">
        <p>{error}</p>
        <Link className="secondary-button" href={`/websites/${encodeURIComponent(websiteId)}/pages`}>
          <ArrowLeft size={15} /> Back to pages
        </Link>
      </div>
    );
  }

  if (!website || !page) return null;

  return (
    <div className="dashboard-page website-page-builder padding-left-lg padding-right-lg">
      <div className="page-heading-row website-builder-heading ">
        <div>
          <Link
            className="website-builder-back"
            href={`/websites/${encodeURIComponent(websiteId)}/pages`}
          >
            <ArrowLeft size={14} /> Back to pages
          </Link>
        </div>
        <div className="website-builder-heading-actions">
          <span className={`website-page-status website-page-status-${page.status ?? "draft"}`}>
            {page.status ?? "Draft"}
          </span>
          <label className="website-builder-page-title-toggle">
            <input
              checked={showPageTitle}
              onChange={(event) => {
                setShowPageTitle(event.target.checked);
                markChanged();
              }}
              type="checkbox"
            />
            Show page title (H1)
          </label>
          <button
            className="secondary-button heading-action"
            disabled={isSaving}
            onClick={handlePreview}
            type="button"
          >
            <Eye size={15} /> Preview page
          </button>
          <button
            className="primary-button heading-action"
            disabled={isSaving}
            onClick={() => void handleSave()}
            type="button"
          >
            {isSaving ? (
              <><LoaderCircle className="website-creation-spinner" size={15} /> Saving</>
            ) : notice?.startsWith("Changes saved") ? (
              <><Check size={15} /> Saved</>
            ) : (
              <><Save size={15} /> Save changes</>
            )}
          </button>
        </div>
      </div>

      {error && <p className="website-page-action-error" role="alert">{error}</p>}
      {fieldGenerationError && !isSeoReviewOpen && (
        <p className="website-page-action-error" role="alert">{fieldGenerationError}</p>
      )}

      <div className="website-builder-workspace">
        <aside className="website-builder-tools" aria-label="Page builder tools">
          <div className="website-builder-tabs" role="tablist" aria-label="Builder panels">
            
            <button
              aria-selected={activeTab === "library"}
              className={activeTab === "library" ? "is-active" : ""}
              onClick={() => setActiveTab("library")}
              role="tab"
              type="button"
            >
              <LayoutTemplate size={14} /> Library
            </button>
            <button
              aria-selected={activeTab === "widgets"}
              className={activeTab === "widgets" ? "is-active" : ""}
              onClick={() => setActiveTab("widgets")}
              role="tab"
              type="button"
            >
              <Plus size={14} /> Elements
            </button>
            <button
              aria-selected={activeTab === "elements"}
              className={activeTab === "elements" ? "is-active" : ""}
              onClick={() => setActiveTab("elements")}
              role="tab"
              type="button"
            >
              <Layers size={14} /> Structure
            </button>
          </div>

          {activeTab === "widgets" ? (
            <section className="website-builder-tool-panel" aria-label="Add widgets">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">WIDGETS</span>
                <p>
                  {addingToContainerId
                    ? "Choose an element to add inside the selected column."
                    : "Choose an element to add to your page."}
                </p>
              </div>
              <div className="website-builder-widget-grid">
                {widgetOptions.map(({ type, label, icon: Icon, tag }) => (
                  <button
                    aria-label={`Add ${label}`}
                    className="website-builder-widget"
                    draggable
                    key={`${type}-${label}`}
                    onClick={() => addWidget(type, addingToContainerId, tag)}
                    onDragStart={(event) => startWidgetDrag(event, type, tag)}
                    type="button"
                  >
                    <Icon aria-hidden="true" size={19} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : activeTab === "library" ? (
            <section className="website-builder-tool-panel" aria-label="Design library">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">SECTION LIBRARY</span>
                <p>Drag a section preview onto the canvas or selected column.</p>
              </div>
              <div className="website-builder-element-list">
                {sectionOptions.map(({ type, label }) => (
                  <article
                    className="website-builder-library-card"
                    data-section-type={type}
                    draggable
                    key={type}
                    onDragStart={(event) => startSectionDrag(event, type)}
                    title={`Drag ${label} section onto the canvas or selected column`}
                  >
                    <div
                      aria-hidden="true"
                      className="website-builder-library-card-preview"
                      inert
                    >
                      <div className="website-builder-library-card-preview-stage">
                        <WebsitePageBuilderElementView
                          element={libraryPreviewElements[type]}
                          isMainSection
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="website-builder-library-preview">
                <span className="card-kicker">COLUMN LAYOUTS</span>
                <SectionLayoutPicker onSelect={(count) => addSection("columns", count)} />
              </div>
            </section>
          ) : (
            <section className="website-builder-tool-panel" aria-label="Elements and page layers">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">SECTION TEMPLATES</span>
                <p>Choose a ready-made section to add to your page.</p>
              </div>
              <div className="website-builder-element-list">
                {sectionOptions.map(({ type, label, description, icon: Icon }) => (
                  <button
                    aria-label={`Add ${label} section`}
                    className="website-builder-element"
                    key={type}
                    onClick={() => addSection(type)}
                    type="button"
                  >
                    <span className="website-builder-element-icon"><Icon size={17} /></span>
                    <span><strong>{label}</strong><small>{description}</small></span>
                    <Plus size={15} />
                  </button>
                ))}
              </div>
              <div className="website-builder-tool-heading website-builder-layer-heading">
                <span className="card-kicker">PAGE STRUCTURE</span>
                <p>Select, nest, or reorder elements.</p>
              </div>
              {elements.length > 0 ? (
                <div className="website-builder-layer-list">
                  <BuilderLayerTree
                    elements={elements}
                    onMove={moveSection}
                    onSelect={selectBuilderElement}
                    selectedElementId={selectedElementId}
                  />
                </div>
              ) : (
                <p className="website-builder-empty-layers">Your page has no elements yet.</p>
              )}
            </section>
          )}
        </aside>

        <aside className="website-builder-inspector" aria-label="Element settings">
          <div className="website-builder-inspector-mode" role="tablist" aria-label="Inspector panel">
            <button
              aria-selected={inspectorMode === "settings"}
              className={inspectorMode === "settings" ? "is-active" : ""}
              onClick={() => setInspectorMode("settings")}
              role="tab"
              type="button"
            >
              Settings
            </button>
            <button
              aria-selected={inspectorMode === "code"}
              className={inspectorMode === "code" ? "is-active" : ""}
              onClick={() => setInspectorMode("code")}
              role="tab"
              type="button"
            >
              <Code2 size={13} /> Code
            </button>
          </div>
          {inspectorMode === "code" ? (
            <section className="website-builder-section-settings" aria-label="Generated page code">
              <header><span className="card-kicker">LIVE CODE</span></header>
              <div className="website-builder-code-tabs" role="tablist" aria-label="Generated code">
                {([
                  { id: "html", label: "HTML" },
                  { id: "css", label: "CSS" },
                  { id: "javascript", label: "JS" },
                ] as const).map(({ id, label }) => (
                  <button
                    aria-selected={codePanelTab === id}
                    className={codePanelTab === id ? "is-active" : ""}
                    key={id}
                    onClick={() => setCodePanelTab(id)}
                    role="tab"
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="website-builder-generated-code">
                <span className="website-builder-field-hint">
                  Generated from {selectedElement ? builderElementLabel(selectedElement, 0) : "the current page"}.
                </span>
                <pre>
                  <SyntaxHighlightedCode code={generatedCode} language={codePanelTab} />
                </pre>
              </div>
              <label className="website-builder-code-field">
                {codePanelTab === "html" ? "Custom HTML snippet" : codePanelTab === "css" ? "Custom page CSS snippet" : "Custom JavaScript snippet"}
                <textarea
                  onChange={(event) => {
                    setCustomCode((current) => ({ ...current, [codePanelTab]: event.target.value }));
                    markChanged();
                  }}
                  rows={9}
                  spellCheck={false}
                  value={customCode[codePanelTab]}
                />
              </label>
              <p className="website-builder-field-hint">
                {codePanelTab === "css"
                  ? "Page CSS applies to the custom HTML snippet only. Use Settings > Advanced for selected-element CSS declarations."
                  : null}
                {codePanelTab === "css" ? " " : null}
                The preview is sandboxed and cannot access or modify the surrounding page.
              </p>
            </section>
          ) : selectedSection && selectedElement ? (
            <section className="website-builder-section-settings" aria-label="Selected section settings">
              <header>
                <span className="card-kicker">SECTION SETTINGS</span>
                <button
                  aria-label="Duplicate section"
                  className="website-builder-duplicate-element"
                  onClick={() => duplicateElement(selectedSection.id)}
                  type="button"
                >
                  <Copy size={14} />
                </button>
                <button
                  aria-label={`Remove ${sectionLabel(selectedSection.type)} section`}
                  className="website-builder-remove-section"
                  onClick={() => deleteSection(selectedSection.id)}
                  type="button"
                >
                  <Trash2 size={14} />
                </button>
              </header>
              <h2>{sectionLabel(selectedSection.type)}</h2>
              <div className="website-builder-inspector-tabs" role="tablist" aria-label="Section settings">
                {inspectorTabs.map(({ id, label }) => (
                  <button
                    aria-controls={`website-builder-inspector-panel-${id}`}
                    aria-selected={inspectorTab === id}
                    className={inspectorTab === id ? "is-active" : ""}
                    id={`website-builder-inspector-tab-${id}`}
                    key={id}
                    onClick={() => setInspectorTab(id)}
                    role="tab"
                    tabIndex={inspectorTab === id ? 0 : -1}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              {inspectorTab === "content" ? (
                <div
                  aria-labelledby="website-builder-inspector-tab-content"
                  className="website-builder-inspector-panel"
                  id="website-builder-inspector-panel-content"
                  role="tabpanel"
                >
              <p className="website-seo-provider-note">
                AI field suggestions send website and page context to Google Gemini.
              </p>
              <label>
                Heading
                <input
                  onChange={(event) => updateSection(selectedSection.id, { heading: event.target.value })}
                  placeholder="Add a heading"
                  value={selectedSection.heading}
                />
                <WebsiteAiFieldAction
                  disabled={isSaving}
                  isGenerating={isGeneratingField}
                  label="section heading"
                  onClick={() => void handleGenerateField(
                    "section_heading",
                    selectedSection.heading,
                    `Section type: ${selectedSection.type}.`,
                    (value) => updateSection(selectedSection.id, { heading: value }),
                  )}
                />
              </label>
              {selectedSection.type === "image" && (
                <>
                  <label>
                    Image URL
                    <input
                      onChange={(event) => updateSection(selectedSection.id, { imageUrl: event.target.value })}
                      placeholder="https://example.com/image.jpg"
                      type="url"
                      value={selectedSection.imageUrl}
                    />
                  </label>
                  <button
                    className="website-builder-media-pick"
                    onClick={() =>
                      setMediaPickerTarget({
                        sectionId: selectedSection.id,
                        type: "image",
                        selectedUrl: selectedSection.imageUrl,
                      })
                    }
                    type="button"
                  >
                    <Images size={13} /> Choose from media
                  </button>
                  <label>
                    Image description
                    <input
                      onChange={(event) => updateSection(selectedSection.id, { imageAlt: event.target.value })}
                      placeholder="Describe the image"
                      value={selectedSection.imageAlt}
                    />
                    <WebsiteAiFieldAction
                      disabled={isSaving}
                      isGenerating={isGeneratingField}
                      label="image description"
                      onClick={() => void handleGenerateField(
                        "image_alt",
                        selectedSection.imageAlt,
                        `Image URL: ${selectedSection.imageUrl}. Section heading: ${selectedSection.heading}.`,
                        (value) => updateSection(selectedSection.id, { imageAlt: value }),
                      )}
                    />
                  </label>
                </>
              )}
              {selectedSection.type !== "features" && (
                <label>
                  Text
                  <textarea
                    onChange={(event) => updateSection(selectedSection.id, { body: event.target.value })}
                    placeholder="Write the text for this section"
                    rows={5}
                    value={selectedSection.body}
                  />
                  <WebsiteAiFieldAction
                    disabled={isSaving}
                    isGenerating={isGeneratingField}
                    label="section text"
                    onClick={() => void handleGenerateField(
                      "section_body",
                      selectedSection.body,
                      `Section type: ${selectedSection.type}. Heading: ${selectedSection.heading}.`,
                      (value) => updateSection(selectedSection.id, { body: value }),
                    )}
                  />
                </label>
              )}
              {selectedSection.type === "features" && (
                <>
                  <label>
                    Intro text
                    <textarea
                      onChange={(event) => updateSection(selectedSection.id, { body: event.target.value })}
                      placeholder="Add a short introduction"
                      rows={3}
                      value={selectedSection.body}
                    />
                    <WebsiteAiFieldAction
                      disabled={isSaving}
                      isGenerating={isGeneratingField}
                      label="feature introduction"
                      onClick={() => void handleGenerateField(
                        "section_body",
                        selectedSection.body,
                        `This is the introduction for a features section headed "${selectedSection.heading}".`,
                        (value) => updateSection(selectedSection.id, { body: value }),
                      )}
                    />
                  </label>
                  <label>
                    Feature items
                    <textarea
                      onChange={(event) => {
                        const items = event.target.value
                          .split("\n")
                          .filter((item) => item.trim());
                        updateSection(selectedSection.id, {
                          items,
                          itemBackgroundImageUrls: items.map((_, index) =>
                            selectedSection.itemBackgroundImageUrls[index] ?? "",
                          ),
                        });
                      }}
                      placeholder={"First feature\nSecond feature"}
                      rows={5}
                      value={selectedSection.items.join("\n")}
                    />
                    <WebsiteAiFieldAction
                      disabled={isSaving}
                      isGenerating={isGeneratingField}
                      label="feature items"
                      onClick={() => void handleGenerateField(
                        "feature_items",
                        selectedSection.items.join("\n"),
                        `Create feature items for this section: ${selectedSection.heading}.`,
                        (value) => updateSection(selectedSection.id, {
                          items: value.split("\n").map((item) => item.trim()).filter(Boolean),
                        }),
                      )}
                    />
                  </label>
                  {selectedSection.items.map((item, index) => {
                    const imageUrl = selectedSection.itemBackgroundImageUrls[index] ?? "";
                    const imageUrlError = backgroundImageUrlError(imageUrl);
                    return (
                      <label key={`${index}-${item}`}>
                        Feature {index + 1} box background image URL
                        <input
                          aria-invalid={Boolean(imageUrlError)}
                          onChange={(event) => {
                            const itemBackgroundImageUrls = [
                              ...selectedSection.itemBackgroundImageUrls,
                            ];
                            itemBackgroundImageUrls[index] = event.target.value;
                            updateSection(selectedSection.id, { itemBackgroundImageUrls });
                          }}
                          placeholder="https://example.com/feature.jpg"
                          value={imageUrl}
                        />
                        <button
                          className="website-builder-media-pick"
                          onClick={() =>
                            setMediaPickerTarget({
                              sectionId: selectedSection.id,
                              type: "feature",
                              itemIndex: index,
                              selectedUrl: imageUrl,
                            })
                          }
                          type="button"
                        >
                          <Images size={13} /> Choose from media
                        </button>
                        {imageUrlError && (
                          <span className="website-builder-css-error" role="alert">
                            {imageUrlError}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </>
              )}
              {selectedSection.type === "columns" && (
                <div className="website-builder-column-settings">
                  {selectedSection.columns.map((column, index) => (
                    <fieldset key={column.id}>
                      <legend>Column {index + 1}</legend>
                      <label>
                        Column {index + 1} heading
                        <input
                          onChange={(event) =>
                            updateColumn(selectedSection.id, column.id, {
                              heading: event.target.value,
                            })
                          }
                          placeholder="Add a heading"
                          value={column.heading}
                        />
                        <WebsiteAiFieldAction
                          disabled={isSaving}
                          isGenerating={isGeneratingField}
                          label={`column ${index + 1} heading`}
                          onClick={() => void handleGenerateField(
                            "section_heading",
                            column.heading,
                            `Column ${index + 1} in section "${selectedSection.heading}".`,
                            (value) => updateColumn(selectedSection.id, column.id, { heading: value }),
                          )}
                        />
                      </label>
                      <label>
                        Column {index + 1} text
                        <textarea
                          onChange={(event) =>
                            updateColumn(selectedSection.id, column.id, {
                              body: event.target.value,
                            })
                          }
                          placeholder="Add content to this column"
                          rows={3}
                          value={column.body}
                        />
                        <WebsiteAiFieldAction
                          disabled={isSaving}
                          isGenerating={isGeneratingField}
                          label={`column ${index + 1} text`}
                          onClick={() => void handleGenerateField(
                            "section_body",
                            column.body,
                            `Text for column ${index + 1} in section "${selectedSection.heading}".`,
                            (value) => updateColumn(selectedSection.id, column.id, { body: value }),
                          )}
                        />
                      </label>
                      <label>
                        Column {index + 1} box background image URL
                        <input
                          aria-invalid={Boolean(backgroundImageUrlError(column.backgroundImageUrl))}
                          onChange={(event) =>
                            updateColumn(selectedSection.id, column.id, {
                              backgroundImageUrl: event.target.value,
                            })
                          }
                          placeholder="https://example.com/column.jpg"
                          value={column.backgroundImageUrl}
                        />
                        <button
                          className="website-builder-media-pick"
                          onClick={() =>
                            setMediaPickerTarget({
                              sectionId: selectedSection.id,
                              type: "column",
                              columnId: column.id,
                              selectedUrl: column.backgroundImageUrl,
                            })
                          }
                          type="button"
                        >
                          <Images size={13} /> Choose from media
                        </button>
                        {backgroundImageUrlError(column.backgroundImageUrl) && (
                          <span className="website-builder-css-error" role="alert">
                            {backgroundImageUrlError(column.backgroundImageUrl)}
                          </span>
                        )}
                      </label>
                    </fieldset>
                  ))}
                </div>
              )}
              {(selectedSection.type === "hero" || selectedSection.type === "callToAction") && (
                <>
                  <label>
                    Button text
                    <input
                      onChange={(event) => updateSection(selectedSection.id, { buttonText: event.target.value })}
                      placeholder="Learn more"
                      value={selectedSection.buttonText}
                    />
                    <WebsiteAiFieldAction
                      disabled={isSaving}
                      isGenerating={isGeneratingField}
                      label="button text"
                      onClick={() => void handleGenerateField(
                        "button_text",
                        selectedSection.buttonText,
                        `Call-to-action button in section "${selectedSection.heading}".`,
                        (value) => updateSection(selectedSection.id, { buttonText: value }),
                      )}
                    />
                  </label>
                  <label>
                    Button link
                    <input
                      onChange={(event) => updateSection(selectedSection.id, { buttonUrl: event.target.value })}
                      placeholder="https://example.com"
                      value={selectedSection.buttonUrl}
                    />
                  </label>
                </>
              )}
                </div>
              ) : inspectorTab === "style" ? (
                <div
                  aria-labelledby="website-builder-inspector-tab-style"
                  className="website-builder-inspector-panel"
                  id="website-builder-inspector-panel-style"
                  role="tabpanel"
                >
                  <VisualStyleControls
                    key={selectedElement.id}
                    css={selectedElementResponsiveCss}
                    inheritedCss={selectedElementInheritedCss}
                    onChange={(customCss) => updateResponsiveCss(selectedElement.id, customCss)}
                    hoverCss={selectedElement.hoverCss}
                    onHoverCssChange={(hoverCss) =>
                      updateElement(selectedElement.id, { hoverCss })
                    }
                    styleTarget={selectedSection.type}
                    supportsLayout={false}
                    supportsText
                    canDragResize={false}
                  />
                  <label>
                    Section background image URL
                    <input
                      aria-invalid={Boolean(backgroundImageUrlError(selectedSection.backgroundImageUrl))}
                      onChange={(event) =>
                        updateSection(selectedSection.id, {
                          backgroundImageUrl: event.target.value,
                        })
                      }
                      placeholder="https://example.com/section.jpg"
                      value={selectedSection.backgroundImageUrl}
                    />
                    <button
                      className="website-builder-media-pick"
                      onClick={() =>
                        setMediaPickerTarget({
                          sectionId: selectedSection.id,
                          type: "section",
                          selectedUrl: selectedSection.backgroundImageUrl,
                        })
                      }
                      type="button"
                    >
                      <Images size={13} /> Choose from media
                    </button>
                    <span className="website-builder-field-hint">
                      Use a site-relative path or an HTTP(S) image URL.
                    </span>
                    {backgroundImageUrlError(selectedSection.backgroundImageUrl) && (
                      <span className="website-builder-css-error" role="alert">
                        {backgroundImageUrlError(selectedSection.backgroundImageUrl)}
                      </span>
                    )}
                  </label>
                  <span className="website-builder-field-hint">
                    Colors accept CSS colors; spacing accepts px, rem, em, or percent values.
                  </span>
                  {selectedSectionCss?.error && (
                    <p className="website-builder-css-error" role="alert">
                      Fix the unsupported CSS in Advanced to apply these styles.
                    </p>
                  )}
                </div>
              ) : (
                <div
                  aria-labelledby="website-builder-inspector-tab-advanced"
                  className="website-builder-inspector-panel"
                  id="website-builder-inspector-panel-advanced"
                  role="tabpanel"
                >
              <AdvancedTransformControls
                css={selectedElementResolvedCss}
                activeCss={selectedElementResponsiveCss}
                allowRotation={!selectedElementIsMainSection}
                onChange={(css) => updateResponsiveCss(selectedElement.id, css)}
              />
              <label>
                Interaction
                <select
                  onChange={(event) => {
                    const interaction = event.currentTarget.value;
                    if (interaction === "none" || interaction === "revealOnScroll") {
                      updateSection(selectedSection.id, { interaction });
                    }
                  }}
                  value={selectedSection.interaction}
                >
                  <option value="none">None</option>
                  <option value="revealOnScroll">Reveal on scroll</option>
                </select>
                <span className="website-builder-field-hint">
                  Reveal this section when visitors scroll it into view.
                </span>
              </label>
              <label>
                Custom CSS declarations
                <textarea
                  maxLength={1600}
                  onChange={(event) =>
                    updateSection(selectedSection.id, { customCss: event.target.value })
                  }
                  placeholder={"background-color: #f5f7f5;\npadding: 24px;"}
                  rows={5}
                  spellCheck={false}
                  value={selectedSection.customCss}
                />
                <span className="website-builder-field-hint">
                  Safe declarations only; no selectors or scripts.
                </span>
              </label>
              <label>
                Hover CSS declarations
                <textarea
                  maxLength={1600}
                  onChange={(event) =>
                    updateElement(selectedElement.id, { hoverCss: event.target.value })
                  }
                  placeholder={"background-color: #e8f4ee;\ntransform: scale(1.05);"}
                  rows={5}
                  spellCheck={false}
                  value={selectedElement.hoverCss}
                />
                <span className="website-builder-field-hint">
                  Safe declarations applied while this element is hovered.
                </span>
              </label>
              {parseWebsitePageSectionCss(selectedElement.hoverCss).error && (
                <p className="website-builder-css-error" role="alert">
                  {parseWebsitePageSectionCss(selectedElement.hoverCss).error}
                </p>
              )}
              {selectedSectionCss?.error && (
                <p className="website-builder-css-error" role="alert">
                  {selectedSectionCss.error}
                </p>
              )}
                </div>
              )}
            </section>
          ) : selectedElement ? (
            <section className="website-builder-section-settings" aria-label="Selected element settings">
              <header>
                <span className="card-kicker">ELEMENT SETTINGS</span>
                <button
                  aria-label={`Duplicate ${builderElementLabel(selectedElement, 0)}`}
                  className="website-builder-duplicate-element"
                  onClick={() => duplicateElement(selectedElement.id)}
                  type="button"
                >
                  <Copy size={14} />
                </button>
                <button
                  aria-label={`Remove ${builderElementLabel(selectedElement, 0)}`}
                  className="website-builder-remove-section"
                  onClick={() => deleteSection(selectedElement.id)}
                  type="button"
                >
                  <Trash2 size={14} />
                </button>
              </header>
              <h2>{builderElementLabel(selectedElement, 0)}</h2>
              <div className="website-builder-inspector-tabs" role="tablist" aria-label="Element settings">
                {inspectorTabs.map(({ id, label }) => (
                  <button
                    aria-controls={`website-builder-inspector-panel-${id}`}
                    aria-selected={inspectorTab === id}
                    className={inspectorTab === id ? "is-active" : ""}
                    id={`website-builder-inspector-tab-${id}`}
                    key={id}
                    onClick={() => setInspectorTab(id)}
                    role="tab"
                    tabIndex={inspectorTab === id ? 0 : -1}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              {inspectorTab === "content" ? (
                <div
                  aria-labelledby="website-builder-inspector-tab-content"
                  className="website-builder-inspector-panel"
                  id="website-builder-inspector-panel-content"
                  role="tabpanel"
                >
                  <p className="website-seo-provider-note">
                    AI field suggestions send website and page context to Google Gemini.
                  </p>
                  {selectedElementIsSectionGridColumn && (
                    <label>
                      Column span
                      <select
                        onChange={(event) => {
                          const classes = selectedElement.customClass
                            .split(/\s+/)
                            .filter((name) => name && !/^col-span-\d{1,2}$/.test(name));
                          classes.push(`col-span-${event.target.value}`);
                          updateElement(selectedElement.id, { customClass: classes.join(" ") });
                        }}
                        value={sectionColumnSpans.includes(selectedElementColumnSpan)
                          ? selectedElementColumnSpan
                          : 12}
                      >
                        {sectionColumnSpans.map((span) => (
                          <option key={span} value={span}>
                            {span === 12 ? "Full width (12)" : `Span ${span}`}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {(selectedElement.type === "heading" || selectedElement.type === "features") && (
                    <label>
                      Heading
                      <input
                        onChange={(event) => updateElement(selectedElement.id, { heading: event.target.value })}
                        placeholder="Add a heading"
                        value={selectedElement.heading}
                      />
                      <WebsiteAiFieldAction
                        disabled={isSaving}
                        isGenerating={isGeneratingField}
                        label="heading"
                        onClick={() => void handleGenerateField(
                          "section_heading",
                          selectedElement.heading,
                          `Builder element type: ${selectedElement.type}.`,
                          (value) => updateElement(selectedElement.id, { heading: value }),
                        )}
                      />
                    </label>
                  )}
                  {(selectedElement.type === "text" || selectedElement.type === "features") && (
                    <label>
                      {selectedElement.type === "features" ? "Intro text" : "Text"}
                      <textarea
                        onChange={(event) => updateElement(selectedElement.id, { body: event.target.value })}
                        placeholder="Write your content"
                        rows={5}
                        value={selectedElement.body}
                      />
                      <WebsiteAiFieldAction
                        disabled={isSaving}
                        isGenerating={isGeneratingField}
                        label="text"
                        onClick={() => void handleGenerateField(
                          "section_body",
                          selectedElement.body,
                          `Builder element type: ${selectedElement.type}. Heading: ${selectedElement.heading ?? ""}.`,
                          (value) => updateElement(selectedElement.id, { body: value }),
                        )}
                      />
                    </label>
                  )}
                  {selectedElement.type === "image" && (
                    <>
                      <label>
                        Image URL
                        <input
                          aria-invalid={Boolean(selectedElement.imageUrl.trim() && !safeWebsitePageImageUrl(selectedElement.imageUrl))}
                          onChange={(event) => updateElement(selectedElement.id, { imageUrl: event.target.value })}
                          placeholder="https://example.com/image.jpg"
                          value={selectedElement.imageUrl}
                        />
                      </label>
                      <button
                        className="website-builder-media-pick"
                        onClick={() => setMediaPickerTarget({
                          elementId: selectedElement.id,
                          type: "builder-image",
                          selectedUrl: selectedElement.imageUrl,
                        })}
                        type="button"
                      >
                        <Images size={13} /> Choose from media
                      </button>
                      <label>
                        Image description
                        <input
                          onChange={(event) => updateElement(selectedElement.id, { imageAlt: event.target.value })}
                          placeholder="Describe the image"
                          value={selectedElement.imageAlt}
                        />
                        <WebsiteAiFieldAction
                          disabled={isSaving}
                          isGenerating={isGeneratingField}
                          label="image description"
                          onClick={() => void handleGenerateField(
                            "image_alt",
                            selectedElement.imageAlt,
                            `Image URL: ${selectedElement.imageUrl}.`,
                            (value) => updateElement(selectedElement.id, { imageAlt: value }),
                          )}
                        />
                      </label>
                    </>
                  )}
                  {selectedElement.type === "carousel" && (
                    <>
                      <label>
                        Carousel style
                        <select
                          onChange={(event) => {
                            if (event.target.value === "2d" || event.target.value === "3d") {
                              updateElement(selectedElement.id, { carouselStyle: event.target.value });
                            }
                          }}
                          value={selectedElement.carouselStyle}
                        >
                          <option value="2d">2D slider</option>
                          <option value="3d">3D coverflow</option>
                        </select>
                      </label>
                      <CarouselPlaybackControls
                        enabled={selectedElement.autoplayEnabled}
                        intervalMs={selectedElement.autoplayIntervalMs}
                        onChange={(changes) => updateElement(selectedElement.id, changes)}
                      />
                      <div className="website-builder-carousel-settings">
                        <div className="website-builder-carousel-preview-heading">
                          <span>Slide previews</span>
                          {selectedElement.carouselSlides.length > 0 && (
                            <span>
                              {activeCarouselSlideEditorIndex + 1} of {selectedElement.carouselSlides.length} selected
                            </span>
                          )}
                        </div>
                        <div aria-label="Select a carousel slide" className="website-builder-carousel-thumbnails" role="group">
                          {selectedElement.carouselSlides.map((slide, slideIndex) => {
                            const previewUrl = safeWebsitePageImageUrl(slide.imageUrl);
                            return (
                              <button
                                aria-label={`Select slide ${slideIndex + 1}${slide.heading ? `: ${slide.heading}` : ""}`}
                                aria-pressed={slideIndex === activeCarouselSlideEditorIndex}
                                className={`website-builder-carousel-thumbnail${slideIndex === activeCarouselSlideEditorIndex ? " is-selected" : ""}`}
                                key={slideIndex}
                                onClick={() => setCarouselPreviewSlideIndex(slideIndex)}
                                type="button"
                              >
                                <span
                                  className="website-builder-carousel-thumbnail-image"
                                  style={previewUrl
                                    ? { backgroundImage: `linear-gradient(180deg, transparent 30%, #101a18c9), url(${JSON.stringify(previewUrl)})` }
                                    : undefined}
                                >
                                  <span>{slide.heading || `Slide ${slideIndex + 1}`}</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {selectedElement.carouselSlides.length > 0 && (
                          <fieldset className="website-builder-carousel-slide-editor">
                            <legend>Slide {activeCarouselSlideEditorIndex + 1} content</legend>
                            <label>
                              Image URL
                              <input
                                aria-invalid={Boolean(
                                  selectedElement.carouselSlides[activeCarouselSlideEditorIndex].imageUrl.trim() &&
                                    !safeWebsitePageImageUrl(selectedElement.carouselSlides[activeCarouselSlideEditorIndex].imageUrl),
                                )}
                                onChange={(event) => updateElement(selectedElement.id, {
                                  carouselSlides: selectedElement.carouselSlides.map((current, index) =>
                                    index === activeCarouselSlideEditorIndex
                                      ? { ...current, imageUrl: event.target.value }
                                      : current,
                                  ),
                                })}
                                placeholder="https://example.com/slide.jpg"
                                value={selectedElement.carouselSlides[activeCarouselSlideEditorIndex].imageUrl}
                              />
                              {selectedElement.carouselSlides[activeCarouselSlideEditorIndex].imageUrl.trim() &&
                                !safeWebsitePageImageUrl(selectedElement.carouselSlides[activeCarouselSlideEditorIndex].imageUrl) && (
                                  <span className="website-builder-css-error" role="alert">
                                    Use a site-relative path or HTTP(S) image URL.
                                  </span>
                                )}
                            </label>
                            <button
                              className="website-builder-media-pick"
                              onClick={() => setMediaPickerTarget({
                                elementId: selectedElement.id,
                                type: "carousel-slide",
                                slideIndex: activeCarouselSlideEditorIndex,
                                selectedUrl: selectedElement.carouselSlides[activeCarouselSlideEditorIndex].imageUrl,
                              })}
                              type="button"
                            >
                              <Images size={13} /> Choose from media
                            </button>
                            <label>
                              Heading
                              <input
                                onChange={(event) => updateElement(selectedElement.id, {
                                  carouselSlides: selectedElement.carouselSlides.map((current, index) =>
                                    index === activeCarouselSlideEditorIndex
                                      ? { ...current, heading: event.target.value }
                                      : current,
                                  ),
                                })}
                                placeholder="A short slide heading"
                                value={selectedElement.carouselSlides[activeCarouselSlideEditorIndex].heading}
                              />
                            </label>
                            <label>
                              Caption
                              <textarea
                                onChange={(event) => updateElement(selectedElement.id, {
                                  carouselSlides: selectedElement.carouselSlides.map((current, index) =>
                                    index === activeCarouselSlideEditorIndex
                                      ? { ...current, caption: event.target.value }
                                      : current,
                                  ),
                                })}
                                placeholder="Supporting caption"
                                rows={3}
                                value={selectedElement.carouselSlides[activeCarouselSlideEditorIndex].caption}
                              />
                            </label>
                            <button
                              aria-label={`Remove slide ${activeCarouselSlideEditorIndex + 1}`}
                              className="website-builder-remove-section"
                              disabled={selectedElement.carouselSlides.length <= 1}
                              onClick={() => {
                                const nextSlides = selectedElement.carouselSlides.filter(
                                  (_, index) => index !== activeCarouselSlideEditorIndex,
                                );
                                updateElement(selectedElement.id, { carouselSlides: nextSlides });
                                setCarouselPreviewSlideIndex(
                                  Math.max(0, activeCarouselSlideEditorIndex - 1),
                                );
                              }}
                              type="button"
                            >
                              <Trash2 size={13} />
                            </button>
                          </fieldset>
                        )}
                        {selectedElement.carouselSlides.length === 0 && (
                          <p className="website-builder-field-hint">
                            Add a slide to see its preview and edit its content.
                          </p>
                        )}
                        <button
                          className="secondary-button"
                          onClick={() => {
                            const newSlideIndex = selectedElement.carouselSlides.length;
                            updateElement(selectedElement.id, {
                              carouselSlides: [
                                ...selectedElement.carouselSlides,
                                { imageUrl: "", heading: "", caption: "" },
                              ],
                            });
                            setCarouselPreviewSlideIndex(newSlideIndex);
                          }}
                          type="button"
                        >
                          <Plus size={14} /> Add slide
                        </button>
                      </div>
                    </>
                  )}
                  {selectedElement.type === "testimonialCarousel" && (
                    <div className="website-builder-testimonial-settings">
                      <label>
                        Section heading
                        <input
                          onChange={(event) => updateElement(selectedElement.id, {
                            heading: event.target.value,
                          })}
                          placeholder="What customers say"
                          value={selectedElement.heading}
                        />
                      </label>
                      <CarouselPlaybackControls
                        enabled={selectedElement.autoplayEnabled}
                        intervalMs={selectedElement.autoplayIntervalMs}
                        onChange={(changes) => updateElement(selectedElement.id, changes)}
                      />
                      {selectedElement.testimonials.length > 0 && (
                        <>
                          <div className="website-builder-carousel-preview-heading">
                            <span>Testimonials</span>
                            <span>
                              {activeTestimonialEditorIndex + 1} of {selectedElement.testimonials.length} selected
                            </span>
                          </div>
                          <div
                            aria-label="Select a testimonial"
                            className="website-builder-testimonial-thumbnails"
                            role="group"
                          >
                            {selectedElement.testimonials.map((testimonial, index) => (
                              <button
                                aria-label={`Select testimonial ${index + 1}${testimonial.name ? `: ${testimonial.name}` : ""}`}
                                aria-pressed={index === activeTestimonialEditorIndex}
                                className={index === activeTestimonialEditorIndex ? "is-selected" : ""}
                                key={index}
                                onClick={() => setCarouselPreviewSlideIndex(index)}
                                type="button"
                              >
                                {testimonial.name || `Testimonial ${index + 1}`}
                              </button>
                            ))}
                          </div>
                          <fieldset className="website-builder-testimonial-item-editor">
                            <legend>Testimonial {activeTestimonialEditorIndex + 1}</legend>
                            <label>
                              Quote
                              <textarea
                                onChange={(event) => updateElement(selectedElement.id, {
                                  testimonials: selectedElement.testimonials.map((current, index) =>
                                    index === activeTestimonialEditorIndex
                                      ? { ...current, quote: event.target.value }
                                      : current,
                                  ),
                                })}
                                placeholder="Write the customer's feedback"
                                rows={4}
                                value={selectedElement.testimonials[activeTestimonialEditorIndex].quote}
                              />
                            </label>
                            <label>
                              Name
                              <input
                                onChange={(event) => updateElement(selectedElement.id, {
                                  testimonials: selectedElement.testimonials.map((current, index) =>
                                    index === activeTestimonialEditorIndex
                                      ? { ...current, name: event.target.value }
                                      : current,
                                  ),
                                })}
                                placeholder="Customer name"
                                value={selectedElement.testimonials[activeTestimonialEditorIndex].name}
                              />
                            </label>
                            <label>
                              Role or company
                              <input
                                onChange={(event) => updateElement(selectedElement.id, {
                                  testimonials: selectedElement.testimonials.map((current, index) =>
                                    index === activeTestimonialEditorIndex
                                      ? { ...current, role: event.target.value }
                                      : current,
                                  ),
                                })}
                                placeholder="Role or company"
                                value={selectedElement.testimonials[activeTestimonialEditorIndex].role}
                              />
                            </label>
                            <button
                              aria-label={`Remove testimonial ${activeTestimonialEditorIndex + 1}`}
                              className="website-builder-remove-section"
                              disabled={selectedElement.testimonials.length <= 1}
                              onClick={() => {
                                const nextTestimonials = selectedElement.testimonials.filter(
                                  (_, index) => index !== activeTestimonialEditorIndex,
                                );
                                updateElement(selectedElement.id, { testimonials: nextTestimonials });
                                setCarouselPreviewSlideIndex(
                                  Math.max(0, activeTestimonialEditorIndex - 1),
                                );
                              }}
                              type="button"
                            >
                              <Trash2 size={13} />
                            </button>
                          </fieldset>
                        </>
                      )}
                      {selectedElement.testimonials.length === 0 && (
                        <p className="website-builder-field-hint">
                          Add a testimonial to start the carousel.
                        </p>
                      )}
                      <button
                        className="secondary-button"
                        onClick={() => {
                          const newIndex = selectedElement.testimonials.length;
                          updateElement(selectedElement.id, {
                            testimonials: [
                              ...selectedElement.testimonials,
                              { quote: "", name: "", role: "" },
                            ],
                          });
                          setCarouselPreviewSlideIndex(newIndex);
                        }}
                        type="button"
                      >
                        <Plus size={14} /> Add testimonial
                      </button>
                    </div>
                  )}
                  {selectedElement.type === "accordion" && (
                    <div className="website-builder-accordion-settings">
                      <p className="website-builder-field-hint">
                        Add questions or headings and the content visitors see when they expand each item.
                      </p>
                      {selectedElement.accordionItems.map((item, index) => (
                        <fieldset className="website-builder-accordion-item-editor" key={index}>
                          <legend>Item {index + 1}</legend>
                          <label>
                            Title
                            <input
                              onChange={(event) => updateElement(selectedElement.id, {
                                accordionItems: selectedElement.accordionItems.map((current, itemIndex) =>
                                  itemIndex === index
                                    ? { ...current, title: event.target.value }
                                    : current,
                                ),
                              })}
                              placeholder={`Accordion item ${index + 1}`}
                              value={item.title}
                            />
                          </label>
                          <label>
                            Content
                            <textarea
                              onChange={(event) => updateElement(selectedElement.id, {
                                accordionItems: selectedElement.accordionItems.map((current, itemIndex) =>
                                  itemIndex === index
                                    ? { ...current, content: event.target.value }
                                    : current,
                                ),
                              })}
                              placeholder="Add the expanded content"
                              rows={3}
                              value={item.content}
                            />
                          </label>
                          <button
                            aria-label={`Remove accordion item ${index + 1}`}
                            className="secondary-button"
                            onClick={() => updateElement(selectedElement.id, {
                              accordionItems: selectedElement.accordionItems.filter(
                                (_, itemIndex) => itemIndex !== index,
                              ),
                            })}
                            type="button"
                          >
                            <Trash2 size={13} /> Remove item
                          </button>
                        </fieldset>
                      ))}
                      {selectedElement.accordionItems.length === 0 && (
                        <p className="website-builder-field-hint">
                          Add an item to start building the accordion.
                        </p>
                      )}
                      <button
                        className="secondary-button"
                        onClick={() => updateElement(selectedElement.id, {
                          accordionItems: [
                            ...selectedElement.accordionItems,
                            {
                              title: `Accordion item ${selectedElement.accordionItems.length + 1}`,
                              content: "",
                            },
                          ],
                        })}
                        type="button"
                      >
                        <Plus size={14} /> Add accordion item
                      </button>
                    </div>
                  )}
                  {selectedElement.type === "button" && (
                    <>
                      <label>
                        Button text
                        <input
                          onChange={(event) => updateElement(selectedElement.id, { buttonText: event.target.value })}
                          value={selectedElement.buttonText}
                        />
                        <WebsiteAiFieldAction
                          disabled={isSaving}
                          isGenerating={isGeneratingField}
                          label="button text"
                          onClick={() => void handleGenerateField(
                            "button_text",
                            selectedElement.buttonText,
                            "Call-to-action button text for the current page.",
                            (value) => updateElement(selectedElement.id, { buttonText: value }),
                          )}
                        />
                      </label>
                      <label>
                        Button link
                        <input
                          onChange={(event) => updateElement(selectedElement.id, { buttonUrl: event.target.value })}
                          placeholder="https://example.com"
                          value={selectedElement.buttonUrl}
                        />
                      </label>
                    </>
                  )}
                  {selectedElement.type === "anchor" && (
                    <>
                      <label>
                        Link text
                        <input
                          onChange={(event) => updateElement(selectedElement.id, { buttonText: event.target.value })}
                          value={selectedElement.buttonText}
                        />
                      </label>
                      <label>
                        Link URL
                        <input
                          onChange={(event) => updateElement(selectedElement.id, { buttonUrl: event.target.value })}
                          placeholder="https://example.com or /page"
                          value={selectedElement.buttonUrl}
                        />
                      </label>
                    </>
                  )}
                  {selectedElement.type === "video" && (
                    <label>
                      Video URL
                      <input
                        aria-invalid={Boolean(selectedElement.videoUrl.trim() && !safeWebsitePageImageUrl(selectedElement.videoUrl))}
                        onChange={(event) => updateElement(selectedElement.id, { videoUrl: event.target.value })}
                        placeholder="https://example.com/video.mp4"
                        value={selectedElement.videoUrl}
                      />
                    </label>
                  )}
                  {selectedElement.type === "htmlElement" && (
                    <>
                      <label>
                        HTML tag
                        <select
                          onChange={(event) => {
                            const tag = event.target.value;
                            if (websitePageHtmlElementTags.includes(tag as WebsitePageHtmlElementTag)) {
                              updateElement(selectedElement.id, { tag: tag as WebsitePageHtmlElementTag });
                            }
                          }}
                          value={selectedElement.tag}
                        >
                          {websitePageHtmlElementTags.map((tag) => (
                            <option key={tag} value={tag}>{`<${tag}>`}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Element text
                        <textarea
                          onChange={(event) => updateElement(selectedElement.id, { body: event.target.value })}
                          rows={4}
                          value={selectedElement.body}
                        />
                      </label>
                    </>
                  )}
                  {selectedElement.type === "icon" && (
                    <>
                      <label>
                        Icon character or symbol
                        <input
                          onChange={(event) => updateElement(selectedElement.id, { body: event.target.value })}
                          value={selectedElement.body}
                        />
                      </label>
                      <label>
                        Accessible description
                        <input
                          onChange={(event) => updateElement(selectedElement.id, { imageAlt: event.target.value })}
                          value={selectedElement.imageAlt}
                        />
                      </label>
                    </>
                  )}
                  {selectedElement.type === "features" && (
                    <>
                      <label>
                        Feature items
                        <textarea
                          onChange={(event) => {
                            const items = event.target.value.split("\n").filter((item) => item.trim());
                            updateElement(selectedElement.id, {
                              items,
                              itemBackgroundImageUrls: items.map((_, index) =>
                                selectedElement.itemBackgroundImageUrls[index] ?? "",
                              ),
                            });
                          }}
                          placeholder={"First feature\nSecond feature"}
                          rows={5}
                          value={selectedElement.items.join("\n")}
                        />
                        <WebsiteAiFieldAction
                          disabled={isSaving}
                          isGenerating={isGeneratingField}
                          label="feature items"
                          onClick={() => void handleGenerateField(
                            "feature_items",
                            selectedElement.items.join("\n"),
                            `Feature list for heading "${selectedElement.heading ?? ""}".`,
                            (value) => updateElement(selectedElement.id, {
                              items: value.split("\n").map((item) => item.trim()).filter(Boolean),
                            }),
                          )}
                        />
                      </label>
                      {selectedElement.items.map((item, index) => {
                        const imageUrl = selectedElement.itemBackgroundImageUrls[index] ?? "";
                        return (
                          <label key={`${index}-${item}`}>
                            Feature {index + 1} box background image URL
                            <input
                              aria-invalid={Boolean(backgroundImageUrlError(imageUrl))}
                              onChange={(event) => {
                                const itemBackgroundImageUrls = [
                                  ...selectedElement.itemBackgroundImageUrls,
                                ];
                                itemBackgroundImageUrls[index] = event.target.value;
                                updateElement(selectedElement.id, { itemBackgroundImageUrls });
                              }}
                              placeholder="https://example.com/feature.jpg"
                              value={imageUrl}
                            />
                            <button
                              className="website-builder-media-pick"
                              onClick={() => setMediaPickerTarget({
                                elementId: selectedElement.id,
                                type: "builder-feature",
                                itemIndex: index,
                                selectedUrl: imageUrl,
                              })}
                              type="button"
                            >
                              <Images size={13} /> Choose from media
                            </button>
                            {backgroundImageUrlError(imageUrl) && (
                              <span className="website-builder-css-error" role="alert">
                                {backgroundImageUrlError(imageUrl)}
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </>
                  )}
                  {selectedElement.type === "container" && (
                    <>
                      {selectedElementIsSectionContainer && (
                        <>
                          <label>
                            Section width
                            <select
                              onChange={(event) => {
                                const classes = selectedElement.customClass
                                  .split(/\s+/)
                                  .filter((name) => name && name !== websitePageFluidContainerClass);
                                if (event.target.value === "container-fluid") {
                                  classes.push(websitePageFluidContainerClass);
                                }
                                updateElement(selectedElement.id, { customClass: classes.join(" ") });
                              }}
                              value={selectedElement.customClass
                                .split(/\s+/)
                                .includes(websitePageFluidContainerClass)
                                ? "container-fluid"
                                : "container"}
                            >
                              <option value="container">Container</option>
                              <option value="container-fluid">Container fluid</option>
                            </select>
                          </label>
                          <button
                            className="secondary-button"
                            onClick={() => addBuilderSectionRow(selectedElement.id)}
                            type="button"
                          >
                            <Plus size={14} /> Add row
                          </button>
                        </>
                      )}
                      {!selectedElementIsSectionRow && (
                        <label>
                          Direction
                          <select
                            onChange={(event) => {
                              if (event.target.value === "row" || event.target.value === "column") {
                                if (canvasViewport === "desktop") {
                                  updateElement(selectedElement.id, { direction: event.target.value });
                                } else {
                                  updateResponsiveCssProperty(
                                    selectedElement.id,
                                    "grid-template-columns",
                                    event.target.value === "row"
                                      ? `repeat(${selectedContainerColumns}, minmax(0, 1fr))`
                                      : "minmax(0, 1fr)",
                                  );
                                }
                              }
                            }}
                            value={selectedContainerDirection}
                          >
                            <option value="column">Vertical</option>
                            <option value="row">Horizontal</option>
                          </select>
                        </label>
                      )}
                      {selectedElementIsSectionRow && (
                        <>
                          <p className="website-builder-field-hint">
                            Fixed 12-column grid. Select a child column to choose its span.
                          </p>
                          <button
                            className="secondary-button"
                            onClick={() => addBuilderSectionColumn(selectedElement.id)}
                            type="button"
                          >
                            <Plus size={14} /> Add column
                          </button>
                        </>
                      )}
                      {selectedContainerDirection === "row" && !selectedElementIsSectionRow && (
                        <>
                          <label>
                            Columns
                            <select
                              onChange={(event) => {
                                const columns = Number(event.target.value);
                                if (canvasViewport === "desktop") {
                                  updateElement(selectedElement.id, {
                                    columns,
                                    columnWidths: Array.from({ length: columns }, () => 100 / columns),
                                  });
                                } else {
                                  updateResponsiveCssProperty(
                                    selectedElement.id,
                                    "grid-template-columns",
                                    `repeat(${columns}, minmax(0, 1fr))`,
                                  );
                                }
                              }}
                              value={selectedContainerColumns}
                            >
                              {sectionColumnCounts.map((count) => (
                                <option key={count} value={count}>{count}</option>
                              ))}
                            </select>
                          </label>
                          <fieldset className="website-builder-column-widths">
                            <legend>Column widths</legend>
                            {Array.from({ length: selectedContainerColumns }, (_, index) => {
                              const widths = selectedContainerWidths;
                              const maxWidth = selectedContainerColumns === 1
                                ? 100
                                : Math.min(
                                    70,
                                    100 - (selectedContainerColumns - 1) * 5,
                                  );
                              return (
                                <label key={index}>
                                  Column {index + 1} ({Math.round(widths[index])}%)
                                  <input
                                    max={maxWidth}
                                    min={5}
                                    onChange={(event) => {
                                      const nextWidths = resizedColumnWidths(
                                        widths,
                                        selectedContainerColumns,
                                        index,
                                        Number(event.target.value),
                                      );
                                      if (canvasViewport === "desktop") {
                                        updateElement(selectedElement.id, { columnWidths: nextWidths });
                                      } else {
                                        updateResponsiveCssProperty(
                                          selectedElement.id,
                                          "grid-template-columns",
                                          nextWidths.map((width) => `${width}%`).join(" "),
                                        );
                                      }
                                    }}
                                    type="range"
                                    value={widths[index]}
                                  />
                                </label>
                              );
                            })}
                          </fieldset>
                        </>
                      )}
                    </>
                  )}
                </div>
              ) : inspectorTab === "style" ? (
                <div
                  aria-labelledby="website-builder-inspector-tab-style"
                  className="website-builder-inspector-panel"
                  id="website-builder-inspector-panel-style"
                  role="tabpanel"
                >
                  {(selectedElement.type !== "carousel" ||
                    carouselDesignTarget === "carousel") && (
                    <VisualStyleControls
                      key={selectedElement.id}
                      css={selectedElementResponsiveCss}
                      inheritedCss={selectedElementInheritedCss}
                      onChange={(customCss) => updateResponsiveCss(selectedElement.id, customCss)}
                      hoverCss={selectedElement.hoverCss}
                      onHoverCssChange={(hoverCss) =>
                        updateElement(selectedElement.id, { hoverCss })
                      }
                      styleTarget={selectedElement.type}
                      onGridColumnsChange={(columns) => {
                        if (canvasViewport === "desktop") {
                          updateElement(selectedElement.id, { columns, columnWidths: [] });
                        }
                      }}
                      gridColumnCounts={selectedElementIsSectionRow ? [] : sectionColumnCounts}
                      supportsLayout={
                        selectedElement.type === "container" ||
                        selectedElement.type === "htmlElement"
                      }
                      supportsText={[
                        "heading",
                        "text",
                        "button",
                        "anchor",
                        "features",
                        "icon",
                        "testimonialCarousel",
                        "htmlElement",
                        "accordion",
                        "container",
                      ].includes(selectedElement.type)}
                    />
                  )}
                  {selectedElement.type === "carousel" && (
                    <CarouselStyleControls
                      design={selectedElement.carouselDesign}
                      selectedTarget={carouselDesignTarget}
                      onTargetChange={selectCarouselDesignTarget}
                      onChange={(carouselDesign) =>
                        updateElement(selectedElement.id, { carouselDesign })
                      }
                    />
                  )}
                  {(selectedElement.type !== "carousel" ||
                    carouselDesignTarget === "carousel") && (
                    <label>
                      Background image URL
                      <input
                        aria-invalid={Boolean(backgroundImageUrlError(selectedElement.backgroundImageUrl))}
                        onChange={(event) => updateElement(selectedElement.id, { backgroundImageUrl: event.target.value })}
                        placeholder="https://example.com/background.jpg"
                        value={selectedElement.backgroundImageUrl}
                      />
                      <button
                        className="website-builder-media-pick"
                        onClick={() => setMediaPickerTarget({
                          elementId: selectedElement.id,
                          type: "builder-background",
                          selectedUrl: selectedElement.backgroundImageUrl,
                        })}
                        type="button"
                      >
                        <Images size={13} /> Choose from media
                      </button>
                      {backgroundImageUrlError(selectedElement.backgroundImageUrl) && (
                        <span className="website-builder-css-error" role="alert">
                          {backgroundImageUrlError(selectedElement.backgroundImageUrl)}
                        </span>
                      )}
                    </label>
                  )}
                  {selectedElementCss?.error &&
                    (selectedElement.type !== "carousel" ||
                      carouselDesignTarget === "carousel") && (
                    <p className="website-builder-css-error" role="alert">
                      Fix the unsupported CSS in Advanced to apply these styles.
                    </p>
                  )}
                </div>
              ) : (
                <div
                  aria-labelledby="website-builder-inspector-tab-advanced"
                  className="website-builder-inspector-panel"
                  id="website-builder-inspector-panel-advanced"
                  role="tabpanel"
                >
                  <AdvancedTransformControls
                    css={selectedElementResolvedCss}
                    activeCss={selectedElementResponsiveCss}
                    allowRotation={!selectedElementIsMainSection}
                    onChange={(css) => updateResponsiveCss(selectedElement.id, css)}
                  />
                  <label>
                    Custom CSS declarations
                    <textarea
                      maxLength={1600}
                      onChange={(event) => updateElement(selectedElement.id, { customCss: event.target.value })}
                      placeholder={"background-color: #f5f7f5;\npadding: 24px;"}
                      rows={5}
                      spellCheck={false}
                      value={selectedElement.customCss}
                    />
                    <span className="website-builder-field-hint">
                      Safe declarations only; no selectors or scripts.
                    </span>
                  </label>
                  <label>
                    Hover CSS declarations
                    <textarea
                      maxLength={1600}
                      onChange={(event) => updateElement(selectedElement.id, { hoverCss: event.target.value })}
                      placeholder={"background-color: #e8f4ee;\ntransform: scale(1.05);"}
                      rows={5}
                      spellCheck={false}
                      value={selectedElement.hoverCss}
                    />
                    <span className="website-builder-field-hint">
                      Safe declarations applied while this element is hovered.
                    </span>
                  </label>
                  {parseWebsitePageSectionCss(selectedElement.hoverCss).error && (
                    <p className="website-builder-css-error" role="alert">
                      {parseWebsitePageSectionCss(selectedElement.hoverCss).error}
                    </p>
                  )}
                  <label>
                    Custom CSS class
                    <input
                      onChange={(event) => updateElement(selectedElement.id, { customClass: event.target.value })}
                      value={selectedElement.customClass}
                    />
                  </label>
                  <label>
                    Custom HTML ID
                    <input
                      onChange={(event) => updateElement(selectedElement.id, { customId: event.target.value })}
                      value={selectedElement.customId}
                    />
                  </label>
                  <label>
                    Tablet styles
                    <textarea
                      maxLength={1600}
                      onChange={(event) => updateElement(selectedElement.id, { tabletCss: event.target.value })}
                      placeholder={"width: 100%;\ngap: 12px;"}
                      rows={4}
                      spellCheck={false}
                      value={selectedElement.tabletCss}
                    />
                  </label>
                  {selectedElementTabletCss?.error && (
                    <p className="website-builder-css-error" role="alert">{selectedElementTabletCss.error}</p>
                  )}
                  <label>
                    Mobile styles
                    <textarea
                      maxLength={1600}
                      onChange={(event) => updateElement(selectedElement.id, { mobileCss: event.target.value })}
                      placeholder={"width: 100%;\ngap: 8px;"}
                      rows={4}
                      spellCheck={false}
                      value={selectedElement.mobileCss}
                    />
                  </label>
                  {selectedElementMobileCss?.error && (
                    <p className="website-builder-css-error" role="alert">{selectedElementMobileCss.error}</p>
                  )}
                  {selectedElementCss?.error && (
                    <p className="website-builder-css-error" role="alert">{selectedElementCss.error}</p>
                  )}
                </div>
              )}
            </section>
          ) : (
            <p className="website-builder-inspector-empty">Select an element on the canvas to edit its settings.</p>
          )}
        </aside>

        {mediaPickerTarget && (
          <MediaPickerDialog
            onClose={() => setMediaPickerTarget(null)}
            onSelect={selectBackgroundImage}
            selectedUrl={mediaPickerTarget.selectedUrl}
            websiteId={websiteId}
          />
        )}

        <section className="website-builder-canvas-area" aria-label="Page canvas">
          <div className="website-builder-canvas-toolbar">
            <span><span className="website-builder-canvas-dot" /> CANVAS</span>
            <div className="website-builder-viewport-switcher website-builder-view-switcher" role="tablist" aria-label="Page view">
              <button
                aria-selected={canvasView === "preview"}
                className={canvasView === "preview" ? "is-active" : ""}
                onClick={() => setCanvasView("preview")}
                role="tab"
                type="button"
              >
                Preview
              </button>
              <button
                aria-selected={canvasView === "code"}
                className={canvasView === "code" ? "is-active" : ""}
                onClick={() => setCanvasView("code")}
                role="tab"
                type="button"
              >
                Code
              </button>
            </div>
            {canvasView === "preview" ? (
              <div className="website-builder-viewport-switcher" role="group" aria-label="Preview device">
                {([
                  { mode: "desktop", label: "Desktop", icon: Monitor },
                  { mode: "tablet", label: "Tablet", icon: Tablet },
                  { mode: "mobile", label: "Mobile", icon: Smartphone },
                ] as const).map(({ mode, label, icon: Icon }) => (
                  <button
                    aria-label={`${label} preview`}
                    aria-pressed={canvasViewport === mode}
                    className={canvasViewport === mode ? "is-active" : ""}
                    key={mode}
                    onClick={() => setCanvasViewport(mode)}
                    title={`${label} preview`}
                    type="button"
                  >
                    <Icon size={13} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            ) : <span>PAGE CODE</span>}
            <span>{elementCount} {elementCount === 1 ? "element" : "elements"}</span>
          </div>
          {canvasView === "code" ? (
            <section className="website-builder-page-code" aria-label="Custom page code">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">PAGE CODE</span>
                <p>Generated section code and custom code appear in one editable page-level editor.</p>
              </div>
              {([
                { key: "html", label: "HTML" },
                { key: "css", label: "CSS" },
                { key: "javascript", label: "JavaScript" },
              ] as const).map(({ key, label }) => (
                <div className="website-builder-code-section" key={key}>
                  <label className="website-builder-code-field">
                    {label}
                    <textarea
                      onChange={(event) => {
                        const value = event.target.value;
                        if (key === "html") {
                          const marker = "\n<!-- CUSTOM PAGE HTML -->\n";
                          const [generatedValue, customValue = ""] = value.split(marker);
                          const representedIds = Array.from(
                            generatedValue.matchAll(/data-builder-element-id="([^"]+)"/g),
                            (match) => match[1],
                          );
                          if (generatedValue.includes("data-builder-element-id=")) {
                            setElements((current) =>
                              removeBuilderElementsWithoutIds(current, representedIds),
                            );
                          } else if (
                            generatedValue.trim() === "" ||
                            generatedValue.trim() === "<!-- No elements yet -->"
                          ) {
                            setElements([]);
                          }
                          setCustomCode((current) => ({
                            ...current,
                            html: customValue,
                          }));
                        } else if (key === "css") {
                          const marker = "\n/* CUSTOM PAGE CSS */\n";
                          const [, customValue = ""] = value.split(marker);
                          setCustomCode((current) => ({
                            ...current,
                            css: customValue,
                          }));
                        } else {
                          setCustomCode((current) => ({ ...current, javascript: value }));
                        }
                        markChanged();
                      }}
                      rows={key === "javascript" ? 7 : 6}
                      spellCheck={false}
                      value={key === "html"
                        ? `${generatedPageHtml || "<!-- No elements yet -->"}\n<!-- CUSTOM PAGE HTML -->\n${customCode.html}`
                        : key === "css"
                          ? `${generatedPageCss || "/* No element styles yet */"}\n/* CUSTOM PAGE CSS */\n${customCode.css}`
                          : customCode.javascript}
                    />
                  </label>
                </div>
              ))}
            </section>
          ) : (
          <article
            className="website-builder-canvas"
            data-builder-viewport={canvasViewport}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => handleCanvasDrop(event, null)}
            style={{
              width: canvasViewport === "desktop"
                ? "calc(100% - 28px)"
                : `${canvasViewport === "tablet" ? 768 : 390}px`,
              "--public-primary": themePrimaryColor,
            } as CSSProperties}
          >
            <div className="website-builder-alignment-guides" aria-hidden="true">
              <span className="website-builder-guide-vertical" />
              <span className="website-builder-guide-horizontal" />
            </div>
            {elements.length === 0 ? (
              <div className="website-builder-empty-canvas">
                <span><Plus size={20} /></span>
                <h3>Your page is blank</h3>
                <p>Add an element or drag one onto the canvas to start building.</p>
                <div className="website-builder-add-section-controls is-empty">
                  <button
                    className="secondary-button"
                    onClick={addBlankSection}
                    type="button"
                  >
                    <Plus size={15} /> Add your first section
                  </button>
                </div>
                <WebsitePageCustomCodePreview customCode={customCode} />
              </div>
            ) : (
              <div className="website-builder-canvas-sections">
                <WebsitePageBuilderResponsiveStyles
                  elements={elements}
                  previewMode={canvasViewport}
                />
                {elements.map((element) => (
                  <WebsitePageBuilderElementView
                    editing
                    element={element}
                    isMainSection
                    key={element.id}
                    carouselDesignTarget={carouselDesignTarget}
                    carouselPreviewSlideIndex={carouselPreviewSlideIndex}
                    onResize={resizeCanvasElement}
                    onMove={moveCanvasElement}
                    getTransformCss={(elementId) => {
                      const target = findWebsitePageBuilderElement(elements, elementId);
                      return target
                        ? mergeSectionCss(
                          getInheritedResponsiveCss(target),
                          getResponsiveCss(target),
                        )
                        : "";
                    }}
                    onTransformChange={(elementId, property, value) => {
                      const target = findWebsitePageBuilderElement(elements, elementId);
                      if (!target) return;
                      if (findBuilderElementParentId(elements, elementId) === null) return;
                      const effectiveCss = mergeSectionCss(
                        getInheritedResponsiveCss(target),
                        getResponsiveCss(target),
                      );
                      if (property === "transform-tilt") {
                        const [rotateX, rotateY] = value.split(",").map(Number);
                        const updated = setTransformTilt(effectiveCss, rotateX, rotateY);
                        let activeCss = updateSectionCssValue(
                          getResponsiveCss(target),
                          "transform",
                          getSectionCssValue(updated, "transform"),
                        );
                        activeCss = updateSectionCssValue(
                          activeCss,
                          "perspective",
                          getSectionCssValue(updated, "perspective"),
                        );
                        updateResponsiveCss(elementId, activeCss);
                      } else {
                        updateResponsiveCssProperty(elementId, "clip-path", value);
                      }
                    }}
                    onCarouselDesignTargetChange={selectCarouselDesignTarget}
                    onCarouselPreviewChange={setCarouselPreviewSlideIndex}
                    onDragStart={startElementDrag}
                    onDropIntoContainer={(event, elementId) => handleCanvasDrop(event, elementId)}
                    onDropOnElement={handleDropOnElement}
                    onAddToContainer={(parentId) => {
                      setAddingToContainerId(parentId);
                      setActiveTab("widgets");
                    }}
                    onGenerateColumnDesign={generateColumnDesign}
                    onAcceptColumnDesign={acceptColumnDesign}
                    onSelect={selectBuilderElement}
                    selectedElementId={selectedElementId}
                  />
                ))}
                <WebsitePageCustomCodePreview customCode={customCode} />
                <div className="website-builder-add-section-controls">
                  <button
                    className="website-builder-add-section"
                    onClick={addBlankSection}
                    type="button"
                  >
                    <Plus size={15} /> Add section
                  </button>
                </div>
              </div>
            )}
          </article>
          )}
        </section>
      </div>

      {isSeoReviewOpen && (
        <WebsiteSeoReviewDialog
          appliedLinkPageIds={appliedLinkPageIds}
          fieldGenerationError={fieldGenerationError}
          isGeneratingField={isGeneratingField}
          isValidating={isValidatingSeo}
          metaDescription={metaDescription}
          onAddLink={addReviewedInternalLink}
          onClose={() => setIsSeoReviewOpen(false)}
          onGenerateField={(field, currentValue, fieldContext, applyValue) => {
            void handleGenerateField(field, currentValue, fieldContext, applyValue);
          }}
          onMetaDescriptionChange={updateMetaDescription}
          onPageTitleChange={updatePageTitle}
          onPrimaryKeywordChange={updatePrimaryKeyword}
          onSecondaryKeywordsChange={updateSecondaryKeywords}
          onSeoTitleChange={updateSeoTitle}
          onValidate={() => void handleValidateSeo()}
          pageId={page.id}
          pages={websitePages}
          pageTitle={page.title}
          primaryKeyword={primaryKeyword}
          report={seoReport}
          secondaryKeywords={secondaryKeywords}
          seoTitle={seoTitle}
        />
      )}

      {isGenerationOpen && (
        <div className="website-seo-overlay">
          <section
            aria-labelledby="website-ai-generation-title"
            aria-modal="true"
            className="website-seo-dialog website-ai-generation-dialog"
            role="dialog"
          >
            <header className="website-builder-media-dialog-header">
              <div>
                <span className="card-kicker">GOOGLE GEMINI · AI</span>
                <h2 id="website-ai-generation-title">
                  {generatedDraft ? "Review generated page draft" : "Generate page content"}
                </h2>
              </div>
              <button
                aria-label="Close AI generation"
                className="website-builder-remove-section"
                onClick={() => setIsGenerationOpen(false)}
                type="button"
              >
                <X size={15} />
              </button>
            </header>

            {generatedDraft ? (
              <div className="website-ai-generation-preview">
                <p className="website-seo-provider-note">
                  This draft was generated locally and has not changed your saved page. Applying it replaces the current builder content; saving is a separate step.
                </p>
                <section>
                  <span className="card-kicker">PAGE HEADING</span>
                  <h3>{generatedDraft.page_title}</h3>
                  <span className="card-kicker">META TITLE</span>
                  <p>{generatedDraft.seo.seo_title}</p>
                  <span className="card-kicker">META DESCRIPTION</span>
                  <p>{generatedDraft.seo.meta_description}</p>
                  <span className="card-kicker">PRIMARY KEYWORD</span>
                  <p>{generatedDraft.seo.primary_keyword}</p>
                </section>
                <section>
                  <h3>Content preview</h3>
                  <ol>
                    {generatedDraft.sections.map((section) => (
                      <li key={section.id}>
                        <strong>{section.heading || section.type}</strong>
                        {section.body && <p>{section.body}</p>}
                        {section.items.length > 0 && <small>{section.items.join(" · ")}</small>}
                      </li>
                    ))}
                  </ol>
                </section>
                {generatedReport && (
                  <section className="website-ai-generated-report">
                    <h3>
                      SEO report ·{" "}
                      {generatedReport.overall_status === "passed"
                        ? "Passed"
                        : generatedReport.overall_status === "warning"
                          ? "Warning"
                          : "Needs Improvement"}
                    </h3>
                    {generatedReport.recommendations.length > 0 ? (
                      <ul>
                        {generatedReport.recommendations.map((recommendation, index) => (
                          <li key={`${index}-${recommendation}`}>{recommendation}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>All checked recommendations passed.</p>
                    )}
                  </section>
                )}
                <section className="website-ai-generated-links">
                  <h3>Review internal link suggestions</h3>
                  {generatedDraft.link_suggestions.length > 0 ? (
                    generatedDraft.link_suggestions.map((suggestion) => {
                      const suggestionId = String(suggestion.target_page_id);
                      const target = websitePages.find((candidate) =>
                        candidate.id === suggestionId &&
                        candidate.id !== page.id &&
                        candidate.status === "published" &&
                        verifiedPagePath(candidate) === suggestion.target_path,
                      );
                      const selected = selectedGeneratedLinkIds.includes(suggestionId);
                      return (
                        <label className="website-ai-generated-link" key={suggestionId}>
                          <input
                            checked={selected}
                            disabled={!target}
                            onChange={(event) => {
                              setSelectedGeneratedLinkIds((current) =>
                                event.target.checked
                                  ? [...current, suggestionId]
                                  : current.filter((id) => id !== suggestionId),
                              );
                            }}
                            type="checkbox"
                          />
                          <span>
                            <strong>{suggestion.target_page_name}</strong>
                            <small>
                              {target ? suggestion.target_path : "Target unavailable; suggestion cannot be added."}
                            </small>
                            <input
                              aria-label={`Anchor text for ${suggestion.target_page_name}`}
                              maxLength={80}
                              onChange={(event) => setGeneratedLinkAnchors((current) => ({
                                ...current,
                                [suggestionId]: event.target.value,
                              }))}
                              value={generatedLinkAnchors[suggestionId] ?? suggestion.anchor_text}
                            />
                          </span>
                        </label>
                      );
                    })
                  ) : (
                    <p>No relevant published pages were found. No links have been invented.</p>
                  )}
                </section>
              </div>
            ) : (
              <form className="website-seo-fields website-seo-generation-form" onSubmit={(event) => void handleGenerate(event)}>
                <label>
                  Primary keyword
                  <input
                    maxLength={120}
                    onChange={(event) => setGenerationKeyword(event.target.value)}
                    required
                    value={generationKeyword}
                  />
                </label>
                <label>
                  Page brief
                  <textarea
                    maxLength={1200}
                    minLength={20}
                    onChange={(event) => setGenerationBrief(event.target.value)}
                    placeholder="Describe the page audience, purpose, and confirmed business details."
                    required
                    rows={5}
                    value={generationBrief}
                  />
                </label>
                <p className="website-seo-provider-note">
                  Website and page context is sent to Google Gemini when you generate content. Configure GEMINI_API_KEY on the Laravel server; the key stays on that server and is not sent to the browser.
                </p>
                {generationError && <p className="website-page-action-error" role="alert">{generationError}</p>}
                <footer className="website-seo-dialog-footer">
                  <button
                    className="secondary-button"
                    onClick={() => setIsGenerationOpen(false)}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button className="primary-button" disabled={isGenerating} type="submit">
                    {isGenerating
                      ? <><LoaderCircle className="website-creation-spinner" size={14} /> Generating</>
                      : <><Sparkles size={14} /> Generate preview</>}
                  </button>
                </footer>
              </form>
            )}

            {generatedDraft && (
              <>
                {generationError && <p className="website-page-action-error" role="alert">{generationError}</p>}
                <footer className="website-seo-dialog-footer">
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setGeneratedDraft(null);
                      setGeneratedReport(null);
                      setGenerationError(null);
                    }}
                    type="button"
                  >
                    Back
                  </button>
                  <button
                    className="secondary-button"
                    onClick={() => setIsGenerationOpen(false)}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button className="primary-button" onClick={applyGeneratedDraft} type="button">
                    Apply draft
                  </button>
                </footer>
              </>
            )}
          </section>
        </div>
      )}

      {notice && <p className="website-builder-save-notice" role="status">{notice}</p>}
    </div>
  );
}
