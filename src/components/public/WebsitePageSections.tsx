"use client";

import { ChevronLeft, ChevronRight, LoaderCircle, Quote } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  DragEvent,
  KeyboardEvent,
  MouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import {
  type WebsitePageBuilderCustomCode,
  parseWebsitePageSectionCss,
  safeWebsitePageImageUrl,
  type WebsitePageBuilderElement,
  type WebsitePageCarouselDesignTarget,
  type WebsitePageCarouselTextBoxDesign,
  type WebsitePageSection,
  websitePageCarouselBoxShadow,
  websitePageFluidContainerClass,
  websitePageSectionRootClass,
  websitePageSectionColumnClass,
  websitePageSectionContainerClass,
  websitePageSectionRowClass,
} from "@/lib/website-page-content";

export function WebsitePageCustomCodePreview({
  customCode,
}: {
  customCode: WebsitePageBuilderCustomCode;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(180);

  useEffect(() => {
    const handleMessage = (event: MessageEvent<unknown>) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (
        !event.data ||
        typeof event.data !== "object" ||
        !("type" in event.data) ||
        event.data.type !== "website-page-custom-code-size" ||
        !("height" in event.data) ||
        typeof event.data.height !== "number" ||
        !Number.isFinite(event.data.height)
      ) {
        return;
      }

      setFrameHeight(Math.max(180, Math.min(5000, Math.ceil(event.data.height))));
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  if (!customCode.html && !customCode.css && !customCode.javascript) return null;

  const srcDoc = [
    "<!doctype html><html><head>",
    '<meta name="viewport" content="width=device-width, initial-scale=1"> ',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob: https: http:; media-src data: blob: https: http:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; frame-src \'none\'">',
    `<style>${customCode.css}</style>`,
    "</head><body>",
    customCode.html,
    customCode.javascript ? `<script>${customCode.javascript}</script>` : "",
    '<script>(()=>{const resize=()=>parent.postMessage({type:"website-page-custom-code-size",height:document.documentElement.scrollHeight},"*");addEventListener("load",resize);new ResizeObserver(resize).observe(document.documentElement);resize()})()</script>',
    "</body></html>",
  ].join("");

  return (
    <iframe
      className="website-builder-custom-code-frame"
      referrerPolicy="no-referrer"
      ref={frameRef}
      sandbox="allow-scripts"
      srcDoc={srcDoc}
      title="Isolated custom page code preview"
      height={frameHeight}
    />
  );
}

function backgroundImageStyle(value: string, softenImage = false): CSSProperties {
  const imageUrl = safeWebsitePageImageUrl(value);
  if (!imageUrl) return {};

  const image = `url(${JSON.stringify(imageUrl)})`;
  return {
    backgroundImage: softenImage
      ? `linear-gradient(rgba(255, 255, 255, 0.82), rgba(255, 255, 255, 0.82)), ${image}`
      : image,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
  };
}

function carouselTextBoxStyle(
  box: WebsitePageCarouselTextBoxDesign,
): CSSProperties {
  const horizontalMargins = box.margin.left + box.margin.right;
  return {
    boxSizing: "border-box",
    width: `max(0px, calc(${box.width}% - ${horizontalMargins}px))`,
    height: box.height === 0 ? "auto" : `${box.height}px`,
    left: box.alignment === "center"
      ? `calc(50% - ${box.margin.left}px)`
      : box.alignment === "right"
        ? "auto"
        : "0",
    right: box.alignment === "right" ? "0" : "auto",
    transform: box.alignment === "center" ? "translateX(-50%)" : "none",
    margin: `${box.margin.top}px ${box.margin.right}px ${box.margin.bottom}px ${box.margin.left}px`,
    padding: `${box.padding.top}px ${box.padding.right}px ${box.padding.bottom}px ${box.padding.left}px`,
    backgroundColor: box.backgroundColor,
    border: box.borderWidth > 0
      ? `${box.borderWidth}px solid ${box.borderColor}`
      : "none",
    borderRadius: `${box.borderRadius}px`,
    boxShadow: websitePageCarouselBoxShadow(box.boxShadow),
  };
}

function safeLink(value: string) {
  const url = value.trim();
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

function SectionButton({
  section,
  editing,
}: {
  section: WebsitePageSection;
  editing: boolean;
}) {
  if (!section.buttonText) return null;
  const href = safeLink(section.buttonUrl);
  const className = "website-content-section-button";

  if (href && !editing) {
    return <a className={className} href={href}>{section.buttonText}</a>;
  }

  return <span className={`${className}${editing ? " is-preview" : ""}`}>{section.buttonText}</span>;
}

function SectionBody({
  value,
  editing,
}: {
  value: string;
  editing: boolean;
}) {
  const paragraphs = value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return editing ? <p className="is-placeholder">Add text to this section.</p> : null;
  }

  return paragraphs.map((paragraph, index) => (
    <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
  ));
}

export function WebsitePageSectionView({
  section,
  editing = false,
  disableRotation = false,
}: {
  section: WebsitePageSection;
  editing?: boolean;
  disableRotation?: boolean;
}) {
  const heading = section.heading || (editing ? "Add a heading" : "");
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldReveal = !editing && section.interaction === "revealOnScroll";
  const customStyle = parseWebsitePageSectionCss(section.customCss).style;
  if (disableRotation && typeof customStyle.transform === "string") {
    const transform = customStyle.transform
      .replace(/(?:^|\s)rotate(?:X|Y|Z)?\([^)]*\)/gi, " ")
      .trim();
    customStyle.transform = transform || "none";
  }
  const sectionStyle = {
    ...customStyle,
    ...backgroundImageStyle(section.backgroundImageUrl),
  };

  useEffect(() => {
    const element = sectionRef.current;
    if (!shouldReveal || !element || typeof IntersectionObserver === "undefined") return;

    element.classList.add("is-reveal-pending");
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        element.classList.remove("is-reveal-pending");
        element.classList.add("is-reveal-visible");
        observer.disconnect();
      }
    }, { threshold: 0.1 });

    observer.observe(element);
    return () => {
      observer.disconnect();
      element.classList.remove("is-reveal-pending");
    };
  }, [section.id, shouldReveal]);

  const sectionProps = {
    ref: sectionRef,
    style: sectionStyle,
    "data-section-interaction": shouldReveal ? "reveal-on-scroll" : undefined,
  };

  switch (section.type) {
    case "hero":
      return (
        <section className="website-content-section website-content-section-hero" {...sectionProps}>
          <div className="website-content-section-inner">
            <span className="website-content-section-kicker">INTRODUCTION</span>
            <h2 className={section.heading ? "" : "is-placeholder"}>{heading}</h2>
            <SectionBody editing={editing} value={section.body} />
            <SectionButton editing={editing} section={section} />
          </div>
        </section>
      );
    case "text":
      return (
        <section className="website-content-section website-content-section-text" {...sectionProps}>
          {heading && <h2 className={section.heading ? "" : "is-placeholder"}>{heading}</h2>}
          <SectionBody editing={editing} value={section.body} />
        </section>
      );
    case "image": {
      const imageUrl = safeLink(section.imageUrl);
      return (
        <section className="website-content-section website-content-section-image" {...sectionProps}>
          {heading && <h2 className={section.heading ? "" : "is-placeholder"}>{heading}</h2>}
          {imageUrl ? (
            <div
              aria-label={section.imageAlt || "Page image"}
              className="website-content-image"
              role="img"
              style={{ backgroundImage: `url(${JSON.stringify(imageUrl)})` }}
            />
          ) : (
            <div className="website-content-image-placeholder">
              {editing ? "Add an image URL" : ""}
            </div>
          )}
          <SectionBody editing={editing} value={section.body} />
        </section>
      );
    }
    case "features":
      return (
        <section className="website-content-section website-content-section-features" {...sectionProps}>
          {heading && <h2 className={section.heading ? "" : "is-placeholder"}>{heading}</h2>}
          <SectionBody editing={editing} value={section.body} />
          {section.items.length > 0 ? (
            <ul>
              {section.items.map((item, index) =>
                item ? (
                  <li
                    key={`${index}-${item}`}
                    style={backgroundImageStyle(section.itemBackgroundImageUrls[index], true)}
                  >
                    {item}
                  </li>
                ) : null,
              )}
            </ul>
          ) : editing ? (
            <p className="is-placeholder">Add feature items in the section settings.</p>
          ) : null}
        </section>
      );
    case "callToAction":
      return (
        <section className="website-content-section website-content-section-cta" {...sectionProps}>
          <div>
            <h2 className={section.heading ? "" : "is-placeholder"}>{heading}</h2>
            <SectionBody editing={editing} value={section.body} />
          </div>
          <SectionButton editing={editing} section={section} />
        </section>
      );
    case "columns":
      return (
        <section className="website-content-section website-content-section-columns" {...sectionProps}>
          {(section.heading || editing) && (
            <h2 className={section.heading ? "" : "is-placeholder"}>{heading}</h2>
          )}
          <SectionBody editing={editing} value={section.body} />
          <div className={`website-content-columns website-content-columns-${section.columns.length}`}>
            {section.columns.map((column, index) => (
              <div
                className="website-content-column"
                key={column.id}
                style={backgroundImageStyle(column.backgroundImageUrl, true)}
              >
                {column.heading && <h3>{column.heading}</h3>}
                {column.body ? (
                  <SectionBody editing={editing} value={column.body} />
                ) : editing && !column.heading ? (
                  <p className="is-placeholder">Add content to column {index + 1}.</p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      );
  }
}

type BuilderTransformProperty = "transform-tilt" | "clip-path";

export type WebsitePageColumnDesignSuggestion = {
  element: WebsitePageBuilderElement;
  sectionBackground?: "themePrimary";
};

function alignmentPositions(
  canvas: HTMLElement,
  target: HTMLElement,
  axis: "x" | "y",
) {
  const canvasBounds = canvas.getBoundingClientRect();
  const start = axis === "x" ? canvasBounds.left : canvasBounds.top;
  const size = axis === "x" ? canvasBounds.width : canvasBounds.height;
  const positions = [start, start + size / 2, start + size];

  canvas.querySelectorAll<HTMLElement>(
    ".website-content-element.is-editing, .website-content-column",
  ).forEach((candidate) => {
    if (candidate === target || target.contains(candidate)) return;
    const bounds = candidate.getBoundingClientRect();
    const candidateStart = axis === "x" ? bounds.left : bounds.top;
    const candidateSize = axis === "x" ? bounds.width : bounds.height;
    positions.push(candidateStart, candidateStart + candidateSize / 2, candidateStart + candidateSize);
  });

  return positions;
}

function nearestAlignmentSnap(
  delta: number,
  movingPositions: number[],
  targetPositions: number[],
) {
  let nearest: { correction: number; position: number } | null = null;

  for (const movingPosition of movingPositions) {
    for (const targetPosition of targetPositions) {
      const correction = targetPosition - (movingPosition + delta);
      if (Math.abs(correction) <= 6 &&
          (!nearest || Math.abs(correction) < Math.abs(nearest.correction))) {
        nearest = { correction, position: targetPosition };
      }
    }
  }

  return nearest;
}

function updateBuilderMeasurement(target: HTMLElement, canvas: HTMLElement) {
  const bounds = target.getBoundingClientRect();
  const canvasBounds = canvas.getBoundingClientRect();
  const round = (value: number) => Math.round(value);
  target.dataset.builderSize = [
    `W ${round(bounds.width)}`,
    `H ${round(bounds.height)}`,
    `X ${round(bounds.left - canvasBounds.left)}`,
    `Y ${round(bounds.top - canvasBounds.top)}`,
  ].join(" | ");
}

type WebsitePageBuilderElementViewProps = {
  element: WebsitePageBuilderElement;
  isMainSection?: boolean;
  editing?: boolean;
  isColumn?: boolean;
  selectedElementId?: string | null;
  carouselDesignTarget?: WebsitePageCarouselDesignTarget;
  carouselPreviewSlideIndex?: number;
  onSelect?: (elementId: string) => void;
  onCarouselDesignTargetChange?: (
    target: WebsitePageCarouselDesignTarget,
  ) => void;
  onCarouselPreviewChange?: (slideIndex: number) => void;
  onDragStart?: (event: DragEvent<HTMLElement>, elementId: string) => void;
  onDropIntoContainer?: (event: DragEvent<HTMLElement>, elementId: string) => void;
  onDropOnElement?: (
    event: DragEvent<HTMLElement>,
    elementId: string,
    position: string | undefined,
  ) => void;
  onAddToContainer?: (elementId: string) => void;
  onGenerateColumnDesign?: (
    elementId: string,
  ) => Promise<WebsitePageColumnDesignSuggestion>;
  onAcceptColumnDesign?: (
    elementId: string,
    suggestion: WebsitePageColumnDesignSuggestion,
  ) => void;
  onResize?: (elementId: string, width: number, height: number) => void;
  onMove?: (
    elementId: string,
    left: number,
    top: number,
  ) => void;
  getTransformCss?: (elementId: string) => string;
  onTransformChange?: (
    elementId: string,
    property: BuilderTransformProperty,
    value: string,
  ) => void;
};

export function WebsitePageBuilderElementView(
  props: WebsitePageBuilderElementViewProps,
) {
  return <WebsitePageBuilderElementContent {...props} />;
}

function EmptyColumnAiSuggestion({
  elementId,
  onGenerate,
  onAccept,
}: {
  elementId: string;
  onGenerate: (elementId: string) => Promise<WebsitePageColumnDesignSuggestion>;
  onAccept: (
    elementId: string,
    suggestion: WebsitePageColumnDesignSuggestion,
  ) => void;
}) {
  const [suggestion, setSuggestion] = useState<WebsitePageColumnDesignSuggestion | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeclined, setIsDeclined] = useState(false);
  const [generationAttempt, setGenerationAttempt] = useState(0);
  const [hasRequested, setHasRequested] = useState(false);
  const generateRef = useRef(onGenerate);
  const requestRef = useRef<Promise<WebsitePageColumnDesignSuggestion> | null>(null);

  useEffect(() => {
    generateRef.current = onGenerate;
  }, [onGenerate]);

  useEffect(() => {
    if (!hasRequested) return;
    let active = true;
    if (!requestRef.current) requestRef.current = generateRef.current(elementId);
    requestRef.current
      .then((generatedSuggestion) => {
        if (active) setSuggestion(generatedSuggestion);
      })
      .catch((generationError: unknown) => {
        if (active) {
          setError(
            generationError instanceof Error
              ? generationError.message
              : "Could not generate a column design.",
          );
        }
      })
      .finally(() => {
        if (active) setIsGenerating(false);
      });

    return () => {
      active = false;
    };
  }, [elementId, generationAttempt, hasRequested]);

  function retryGeneration() {
    requestRef.current = null;
    setSuggestion(null);
    setError(null);
    setIsGenerating(true);
    setHasRequested(true);
    setGenerationAttempt((attempt) => attempt + 1);
  }

  function requestSuggestion() {
    setIsGenerating(true);
    setHasRequested(true);
  }

  function declineSuggestion() {
    setSuggestion(null);
    setError(null);
    setIsDeclined(true);
  }

  function acceptSuggestion() {
    if (!suggestion) return;
    try {
      onAccept(elementId, suggestion);
      setSuggestion(null);
    } catch (acceptError: unknown) {
      setError(
        acceptError instanceof Error
          ? acceptError.message
          : "Could not accept this column design.",
      );
    }
  }

  if (isDeclined) return null;
  const temporaryServiceFailure = Boolean(
    error && /high demand|try again shortly|rate.?limit|\b429\b/i.test(error),
  );

  return (
    <div className="website-builder-column-ai">
      {suggestion ? (
        <div className="website-builder-column-ai-preview">
          <div className="website-builder-column-ai-preview-card">
            <WebsitePageBuilderElementView
              element={suggestion.element}
              isMainSection
            />
          </div>
          <div className="website-builder-column-ai-actions">
            <button onClick={acceptSuggestion} type="button">Accept</button>
            <button onClick={declineSuggestion} type="button">Decline</button>
          </div>
        </div>
      ) : isGenerating ? (
        <div aria-label="Loading AI design suggestion" className="website-builder-column-ai-loading" role="status">
          <LoaderCircle className="website-creation-spinner" size={12} />
          <span>Preparing design suggestion</span>
          <i />
          <i />
        </div>
      ) : !hasRequested ? (
        <button
          className="website-builder-column-ai-request"
          hidden
          onClick={requestSuggestion}
          type="button"
        >
          Suggest a design
        </button>
      ) : (
        error && (
          <>
            <span className="website-builder-column-ai-error" role="alert">
              {temporaryServiceFailure
                ? "The AI design service is busy. Try again shortly."
                : error}
            </span>
            <div className="website-builder-column-ai-actions">
              <button onClick={retryGeneration} type="button">Try again</button>
              <button onClick={declineSuggestion} type="button">Decline</button>
            </div>
          </>
        )
      )}
      {error && suggestion && <span className="website-builder-column-ai-error" role="alert">{error}</span>}
    </div>
  );
}

function WebsitePageBuilderElementContent({
  element,
  isMainSection = false,
  editing = false,
  isColumn = false,
  selectedElementId,
  carouselDesignTarget,
  carouselPreviewSlideIndex = 0,
  onSelect,
  onCarouselDesignTargetChange,
  onCarouselPreviewChange,
  onDragStart,
  onDropIntoContainer,
  onDropOnElement,
  onAddToContainer,
  onGenerateColumnDesign,
  onAcceptColumnDesign,
  onResize,
  onMove,
  getTransformCss,
  onTransformChange,
}: WebsitePageBuilderElementViewProps) {
  const [activeCarouselSlide, setActiveCarouselSlide] = useState(0);
  const [isAutoplayHovered, setIsAutoplayHovered] = useState(false);
  const [isAutoplayFocused, setIsAutoplayFocused] = useState(false);
  const isAutoplayPaused = isAutoplayHovered || isAutoplayFocused;
  const elementStyle = parseWebsitePageSectionCss(element.customCss).style;
  if (isMainSection && typeof elementStyle.transform === "string") {
    const transform = elementStyle.transform
      .replace(/(?:^|\s)rotate(?:X|Y|Z)?\([^)]*\)/gi, " ")
      .trim();
    elementStyle.transform = transform || "none";
  }
  const style: CSSProperties = {
    ...elementStyle,
    ...backgroundImageStyle(
      element.backgroundImageUrl,
      element.type === "text" && Boolean(element.backgroundImageUrl),
    ),
  };
  const className = [
    "website-content-element",
    `website-content-element-${element.type}`,
    isMainSection ? "is-main-section" : "",
    isColumn ? `col ${websitePageSectionColumnClass}` : "",
    element.customClass,
    element.type === "text" && element.backgroundImageUrl
      ? "website-content-element-feature-item"
      : "",
    editing ? "is-editing" : "",
    editing && onResize && element.type !== "legacySection" ? "is-resizable" : "",
    editing && onMove && element.type !== "legacySection" ? "is-movable" : "",
    selectedElementId === element.id ? "is-selected" : "",
  ].filter(Boolean).join(" ");
  const containerRef = useRef<HTMLElement | null>(null);
  const setElementRef = (node: HTMLElement | null) => {
    containerRef.current = node;
  };
  const resizeStateRef = useRef<{
    pointerId: number;
    kind: "move" | "resize";
    startX: number;
    startY: number;
    width: number;
    height: number;
    boundsLeft: number;
    boundsTop: number;
    left: number;
    top: number;
    moved: boolean;
    originalPosition: string;
    target: HTMLElement;
    canvas: HTMLElement;
    guides: HTMLElement | null;
  } | null>(null);
  const shouldReveal = !editing &&
    element.type === "container" &&
    element.interaction === "revealOnScroll";
  const autoplaySlideCount = element.type === "carousel"
    ? element.carouselSlides.length
    : element.type === "testimonialCarousel"
      ? element.testimonials.length
      : 0;
  const isAutoplayPreviewControlled = editing &&
    selectedElementId === element.id &&
    Boolean(onCarouselPreviewChange) &&
    autoplaySlideCount > 0;
  const selectCarouselDesignTarget = (
    target: WebsitePageCarouselDesignTarget,
  ) => {
    if (!editing) return;
    onSelect?.(element.id);
    onCarouselDesignTargetChange?.(target);
  };
  useEffect(() => {
    const node = containerRef.current;
    if (!editing || selectedElementId !== element.id || !node) {
      node?.removeAttribute("data-builder-size");
      return;
    }

    const canvas = node.closest<HTMLElement>(".website-builder-canvas");
    if (!canvas) return;

    const updateMeasurement = () => updateBuilderMeasurement(node, canvas);
    updateMeasurement();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateMeasurement);
    observer.observe(node);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [editing, element.id, selectedElementId]);
  const startResize = (event: ReactPointerEvent<HTMLElement>) => {
    if (!editing || selectedElementId !== element.id || (!onResize && !onMove)) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const handleSize = 18;
    const canvas = event.currentTarget.closest<HTMLElement>(".website-builder-canvas");
    if (!canvas) return;
    const guides = canvas.querySelector<HTMLElement>(".website-builder-alignment-guides");
    const moveHandleWidth = Math.min(320, Math.max(160, bounds.width - 12));
    const isOnResizeHandle =
      Boolean(onResize) &&
      event.clientX >= bounds.right - handleSize &&
      event.clientX <= bounds.right + 8 &&
      event.clientY >= bounds.bottom - handleSize &&
      event.clientY <= bounds.bottom + 8;
    const isOnMoveHandle =
      Boolean(onMove) &&
      event.clientX >= bounds.left + bounds.width / 2 - moveHandleWidth / 2 &&
      event.clientX <= bounds.left + bounds.width / 2 + moveHandleWidth / 2 &&
      event.clientY >= bounds.top - 25 &&
      event.clientY <= bounds.top + 10;
    if (!isOnResizeHandle && !isOnMoveHandle) return;

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const originalPosition = event.currentTarget.style.position;
    if (window.getComputedStyle(event.currentTarget).position === "static") {
      event.currentTarget.style.position = "relative";
    }
    if (isOnMoveHandle) event.currentTarget.classList.add("is-moving");
    const computedStyle = window.getComputedStyle(event.currentTarget);
    resizeStateRef.current = {
      pointerId: event.pointerId,
      kind: isOnMoveHandle ? "move" : "resize",
      startX: event.clientX,
      startY: event.clientY,
      width: bounds.width,
      height: bounds.height,
      boundsLeft: bounds.left,
      boundsTop: bounds.top,
      left: Number.parseFloat(computedStyle.left) || 0,
      top: Number.parseFloat(computedStyle.top) || 0,
      moved: false,
      originalPosition,
      target: event.currentTarget,
      canvas,
      guides,
    };
  };
  const updateResize = (event: ReactPointerEvent<HTMLElement>) => {
    const resizeState = resizeStateRef.current;
    if (!resizeState || event.pointerId !== resizeState.pointerId) return;
    event.preventDefault();
    const deltaX = event.clientX - resizeState.startX;
    const deltaY = event.clientY - resizeState.startY;
    if (Math.abs(deltaX) < 2 && Math.abs(deltaY) < 2) return;
    resizeState.moved = true;
    const canvasBounds = resizeState.canvas.getBoundingClientRect();
    let snappedX: { correction: number; position: number } | null = null;
    let snappedY: { correction: number; position: number } | null = null;
    if (resizeState.kind === "move") {
      snappedX = nearestAlignmentSnap(
        deltaX,
        [
          resizeState.boundsLeft,
          resizeState.boundsLeft + resizeState.width,
          resizeState.boundsLeft + resizeState.width / 2,
        ],
        alignmentPositions(resizeState.canvas, resizeState.target, "x"),
      );
      snappedY = nearestAlignmentSnap(
        deltaY,
        [
          resizeState.boundsTop,
          resizeState.boundsTop + resizeState.height,
          resizeState.boundsTop + resizeState.height / 2,
        ],
        alignmentPositions(resizeState.canvas, resizeState.target, "y"),
      );
      const left = Math.round(resizeState.left + deltaX + (snappedX?.correction ?? 0));
      const top = Math.round(resizeState.top + deltaY + (snappedY?.correction ?? 0));
      resizeState.target.style.removeProperty("right");
      resizeState.target.style.removeProperty("bottom");
      resizeState.target.style.left = `${left}px`;
      resizeState.target.style.top = `${top}px`;
    } else {
      const widthDelta = event.clientX - resizeState.startX;
      const heightDelta = event.clientY - resizeState.startY;
      snappedX = nearestAlignmentSnap(
        widthDelta,
        [resizeState.boundsLeft + resizeState.width],
        alignmentPositions(resizeState.canvas, resizeState.target, "x"),
      );
      snappedY = nearestAlignmentSnap(
        heightDelta,
        [resizeState.boundsTop + resizeState.height],
        alignmentPositions(resizeState.canvas, resizeState.target, "y"),
      );
      const width = Math.max(24, Math.min(2000, resizeState.width + widthDelta + (snappedX?.correction ?? 0)));
      const height = Math.max(20, Math.min(2000, resizeState.height + heightDelta + (snappedY?.correction ?? 0)));
      resizeState.target.style.width = `${Math.round(width)}px`;
      resizeState.target.style.height = `${Math.round(height)}px`;
    }

    if (resizeState.guides) {
      const verticalGuide = resizeState.guides.querySelector<HTMLElement>(".website-builder-guide-vertical");
      const horizontalGuide = resizeState.guides.querySelector<HTMLElement>(".website-builder-guide-horizontal");
      if (verticalGuide) {
        verticalGuide.style.display = snappedX ? "block" : "none";
        if (snappedX) verticalGuide.style.left = `${snappedX.position - canvasBounds.left}px`;
      }
      if (horizontalGuide) {
        horizontalGuide.style.display = snappedY ? "block" : "none";
        if (snappedY) horizontalGuide.style.top = `${snappedY.position - canvasBounds.top}px`;
      }
    }
    updateBuilderMeasurement(resizeState.target, resizeState.canvas);
  };
  const finishResize = (event: ReactPointerEvent<HTMLElement>) => {
    const resizeState = resizeStateRef.current;
    if (!resizeState || event.pointerId !== resizeState.pointerId) return;
    updateResize(event);
    resizeStateRef.current = null;
    resizeState.target.classList.remove("is-moving");
    if (resizeState.guides) {
      resizeState.guides.querySelectorAll<HTMLElement>("span").forEach((guide) => {
        guide.style.display = "none";
      });
    }
    const deltaX = event.clientX - resizeState.startX;
    const deltaY = event.clientY - resizeState.startY;
    if (!resizeState.moved && (Math.abs(deltaX) >= 2 || Math.abs(deltaY) >= 2)) {
      resizeState.moved = true;
    }
    if (!resizeState.moved) {
      resizeState.target.style.position = resizeState.originalPosition;
      return;
    }
    if (resizeState.kind === "move") {
      onMove?.(
        element.id,
        Math.round(Number.parseFloat(resizeState.target.style.left) || resizeState.left),
        Math.round(Number.parseFloat(resizeState.target.style.top) || resizeState.top),
      );
    } else {
      const width = Math.max(24, Math.min(2000, Number.parseFloat(resizeState.target.style.width) || resizeState.width));
      const height = Math.max(20, Math.min(2000, Number.parseFloat(resizeState.target.style.height) || resizeState.height));
      onResize?.(element.id, Math.round(width), Math.round(height));
    }
  };

  useEffect(() => {
    if (
      !element.autoplayEnabled ||
      autoplaySlideCount < 2 ||
      isAutoplayPreviewControlled ||
      isAutoplayPaused
    ) {
      return;
    }

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | null = null;
    const stop = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    const start = () => {
      if (motionPreference.matches || timer !== null) return;
      timer = window.setInterval(() => {
        setActiveCarouselSlide((current) => (current + 1) % autoplaySlideCount);
      }, element.autoplayIntervalMs);
    };
    const updateMotionPreference = () => {
      if (motionPreference.matches) stop();
      else start();
    };

    start();
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => {
      stop();
      motionPreference.removeEventListener("change", updateMotionPreference);
    };
  }, [
    autoplaySlideCount,
    element.autoplayEnabled,
    element.autoplayIntervalMs,
    isAutoplayPaused,
    isAutoplayPreviewControlled,
  ]);

  useEffect(() => {
    const node = containerRef.current;
    if (!shouldReveal || !node || typeof IntersectionObserver === "undefined") return;

    node.classList.add("is-reveal-pending");
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        node.classList.remove("is-reveal-pending");
        node.classList.add("is-reveal-visible");
        observer.disconnect();
      }
    }, { threshold: 0.1 });

    observer.observe(node);
    return () => {
      observer.disconnect();
      node.classList.remove("is-reveal-pending");
    };
  }, [element.id, shouldReveal]);

  if (element.type === "legacySection" && element.legacySection) {
    return (
      <div
        className={className}
        data-builder-element-id={element.id}
        draggable={editing}
        ref={setElementRef}
        onClick={editing ? (event) => {
          event.stopPropagation();
          onSelect?.(element.id);
        } : undefined}
        onDragStart={editing ? (event) => onDragStart?.(event, element.id) : undefined}
        onKeyDown={editing ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect?.(element.id);
          }
        } : undefined}
        role={editing ? "button" : undefined}
        tabIndex={editing ? 0 : undefined}
      >
        <WebsitePageSectionView
          disableRotation={isMainSection}
          editing={editing}
          section={element.legacySection}
        />
      </div>
    );
  }

  const commonProps = {
    className,
    style,
    onClick: editing
      ? (event: MouseEvent<HTMLElement>) => {
          event.stopPropagation();
          if (element.type === "carousel") {
            selectCarouselDesignTarget("carousel");
          } else {
            onSelect?.(element.id);
          }
        }
      : undefined,
    onPointerDown: startResize,
    onPointerMove: updateResize,
    onPointerUp: finishResize,
    onPointerCancel: finishResize,
    onDragStart: editing
      ? (event: DragEvent<HTMLElement>) => onDragStart?.(event, element.id)
      : undefined,
    onDragOver: editing
      ? (event: DragEvent<HTMLElement>) => {
          event.preventDefault();
          event.stopPropagation();
          const canContain = element.type === "container" || element.type === "htmlElement";
          const bounds = event.currentTarget.getBoundingClientRect();
          const position = canContain && event.clientY > bounds.top + bounds.height * 0.25 &&
            event.clientY < bounds.bottom - bounds.height * 0.25
            ? "inside"
            : event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
          event.currentTarget.dataset.dropPosition = position;
        }
      : undefined,
    onDragLeave: editing ? (event: DragEvent<HTMLElement>) => {
      delete event.currentTarget.dataset.dropPosition;
    } : undefined,
    onDrop: editing ? (event: DragEvent<HTMLElement>) => {
      const position = event.currentTarget.dataset.dropPosition;
      delete event.currentTarget.dataset.dropPosition;
      if (
        position === "inside" &&
        (element.type === "container" || element.type === "htmlElement")
      ) {
        onDropIntoContainer?.(event, element.id);
      } else {
        onDropOnElement?.(event, element.id, position);
      }
    } : undefined,
    onKeyDown: editing && element.type !== "accordion"
      ? (event: KeyboardEvent<HTMLElement>) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (element.type === "carousel") {
              selectCarouselDesignTarget("carousel");
            } else {
              onSelect?.(element.id);
            }
          }
        }
      : undefined,
    draggable: editing,
    tabIndex: editing && element.type !== "accordion" ? 0 : undefined,
    role: editing
      ? element.type === "accordion" ? "region" as const : "button" as const
      : undefined,
    "aria-label": editing
      ? `${element.type} element${selectedElementId === element.id ? ", selected" : ""}`
      : undefined,
    "data-builder-element-id": element.id,
    id: element.customId || undefined,
    ref: editing ? setElementRef : undefined,
  };

  if (element.type === "container") {
    const containerGridTemplate = element.columnWidths.length === element.columns
      ? element.columnWidths.map((width) => `minmax(0, ${width}fr)`).join(" ")
      : style.gridTemplateColumns ?? (element.direction !== "row"
        ? "minmax(0, 1fr)"
        : `repeat(${element.columns}, minmax(0, 1fr))`);
    const isBuilderSection = element.customClass
      .split(/\s+/)
      .includes(websitePageSectionRootClass);
    const isBuilderSectionRow = element.customClass
      .split(/\s+/)
      .includes(websitePageSectionRowClass);
    const isBuilderSectionContainer = element.customClass
      .split(/\s+/)
      .includes(websitePageSectionContainerClass);
    const rowGridTemplate = isBuilderSectionRow
      ? "repeat(12, minmax(0, 1fr))"
      : containerGridTemplate;
    const useContainedSectionContent = isMainSection && !editing && !isBuilderSection;
    const isFluidSection = element.customClass
      .split(/\s+/)
      .includes(websitePageFluidContainerClass);
    const containerStyle: CSSProperties & { "--builder-columns"?: string } = {
      ...style,
      ...(element.direction === "row"
        ? { "--builder-columns": String(rowGridTemplate) }
        : {}),
      gridTemplateColumns: "minmax(0, 1fr)",
      ...(useContainedSectionContent ? { width: "100%", maxWidth: "none" } : {}),
    };
    const contentStyle: CSSProperties = {
      boxSizing: "border-box",
      display: isBuilderSectionContainer ? "flex" : "grid",
      ...(isBuilderSectionContainer ? { flexDirection: "column" } : {}),
      width: "100%",
      ...(useContainedSectionContent
        ? {
            maxWidth: isFluidSection ? "none" : 1120,
            marginInline: isFluidSection ? 0 : "auto",
          }
        : {}),
      gap: isBuilderSectionRow || isBuilderSectionContainer ? 16 : style.gap ?? 0,
      alignItems: style.alignItems,
      justifyItems: style.justifyItems,
      gridAutoFlow: style.gridAutoFlow,
      gridTemplateColumns: rowGridTemplate,
    };

    return (
      <div
        {...commonProps}
        data-section-interaction={shouldReveal ? "reveal-on-scroll" : undefined}
        ref={setElementRef}
        className={`${className} website-content-container${element.direction === "row" ? " is-horizontal-container" : ""}`}
        style={containerStyle}
      >
        <div
          className={[
            "website-content-container-children",
            useContainedSectionContent ? "website-content-section-inner" : "",
          ].filter(Boolean).join(" ")}
          style={contentStyle}
        >
          {element.children.length > 0 ? element.children.map((child) => (
            <WebsitePageBuilderElementView
              element={child}
              editing={editing}
              isColumn={isBuilderSectionRow && element.direction === "row"}
              isMainSection={false}
              key={child.id}
              onAddToContainer={onAddToContainer}
              onCarouselDesignTargetChange={onCarouselDesignTargetChange}
              onCarouselPreviewChange={onCarouselPreviewChange}
              onDragStart={onDragStart}
              onDropIntoContainer={onDropIntoContainer}
              onDropOnElement={onDropOnElement}
              onSelect={onSelect}
              onResize={onResize}
              onMove={onMove}
              onGenerateColumnDesign={onGenerateColumnDesign}
              onAcceptColumnDesign={onAcceptColumnDesign}
              getTransformCss={getTransformCss}
              onTransformChange={onTransformChange}
              carouselPreviewSlideIndex={carouselPreviewSlideIndex}
              carouselDesignTarget={carouselDesignTarget}
              selectedElementId={selectedElementId}
            />
          )) : editing ? (
            <>
              {/* <span className="website-content-element-placeholder">
                Drop widgets here
              </span> */}
              {isColumn && onGenerateColumnDesign && onAcceptColumnDesign && (
                <EmptyColumnAiSuggestion
                  elementId={element.id}
                  onAccept={onAcceptColumnDesign}
                  onGenerate={onGenerateColumnDesign}
                />
              )}
            </>
          ) : null}
        </div>
        {editing && onAddToContainer && selectedElementId === element.id && (
          <button
            aria-label="Add an element inside this container"
            className="website-content-container-add"
            draggable={false}
            onClick={(event) => {
              event.stopPropagation();
              onAddToContainer(element.id);
            }}
            type="button"
          >
            + Add inside
          </button>
        )}
      </div>
    );
  }

  if (element.type === "htmlElement") {
    const Tag = element.tag;
    return (
      <Tag {...commonProps}>
        {element.body}
        {element.children.map((child) => (
          <WebsitePageBuilderElementView
            element={child}
            editing={editing}
            isColumn={false}
            isMainSection={false}
            key={child.id}
            onAddToContainer={onAddToContainer}
            onCarouselDesignTargetChange={onCarouselDesignTargetChange}
            onCarouselPreviewChange={onCarouselPreviewChange}
            onDragStart={onDragStart}
            onDropIntoContainer={onDropIntoContainer}
            onDropOnElement={onDropOnElement}
            onSelect={onSelect}
            onResize={onResize}
            onMove={onMove}
            onGenerateColumnDesign={onGenerateColumnDesign}
            onAcceptColumnDesign={onAcceptColumnDesign}
            getTransformCss={getTransformCss}
            onTransformChange={onTransformChange}
            carouselPreviewSlideIndex={carouselPreviewSlideIndex}
            carouselDesignTarget={carouselDesignTarget}
            selectedElementId={selectedElementId}
          />
        ))}
        {editing && element.body.length === 0 && element.children.length === 0
          ? <span className="website-content-element-placeholder">Add text or nested elements</span>
          : null}
      </Tag>
    );
  }

  if (element.type === "heading") {
    if (!element.heading && !editing) return null;
    return <h2 {...commonProps}>{element.heading || "Add a heading"}</h2>;
  }

  if (element.type === "text") {
    return (
      <div {...commonProps}>
        <SectionBody editing={editing} value={element.body} />
      </div>
    );
  }

  if (element.type === "accordion") {
    return (
      <div {...commonProps}>
        {element.accordionItems.map((item, index) => (
          <details className="website-content-accordion-item" key={index}>
            <summary>{item.title || `Accordion item ${index + 1}`}</summary>
            <div className="website-content-accordion-panel">
              <SectionBody editing={editing} value={item.content} />
            </div>
          </details>
        ))}
        {editing && element.accordionItems.length === 0 && (
          <span className="website-content-element-placeholder">
            Add accordion items in Content
          </span>
        )}
      </div>
    );
  }

  if (element.type === "image") {
    const imageUrl = safeLink(element.imageUrl);
    return (
      <div {...commonProps}>
        {imageUrl ? (
          <div
            aria-label={element.imageAlt || "Page image"}
            className="website-content-image"
            role="img"
            style={{
              backgroundImage: `url(${JSON.stringify(imageUrl)})`,
              ...(style.height && style.height !== "auto"
                ? { height: "100%", minHeight: 0, maxHeight: "none" }
                : {}),
            }}
          />
        ) : (
          <div className="website-content-image-placeholder">
            {editing ? "Choose an image" : ""}
          </div>
        )}
      </div>
    );
  }

  if (element.type === "carousel") {
    const design = element.carouselDesign;
    const slides = element.carouselSlides.flatMap((slide, sourceIndex) => {
      const imageUrl = safeWebsitePageImageUrl(slide.imageUrl);
      return imageUrl ? [{ ...slide, imageUrl, sourceIndex }] : [];
    });

    if (slides.length === 0) {
      return (
        <div {...commonProps} className={`${className} website-content-carousel is-empty`}>
          {editing ? "Add slide images and captions in Content" : null}
        </div>
      );
    }

    const isPreviewControlled = editing &&
      selectedElementId === element.id &&
      Boolean(onCarouselPreviewChange);
    const controlledSlide = slides.findIndex(
      (slide) => slide.sourceIndex === carouselPreviewSlideIndex,
    );
    const currentSlide = isPreviewControlled
      ? Math.max(0, controlledSlide)
      : activeCarouselSlide % slides.length;
    const previousSlide = (currentSlide - 1 + slides.length) % slides.length;
    const nextSlide = (currentSlide + 1) % slides.length;
    const selectCarouselSlide = (index: number) => {
      const normalizedIndex = (index + slides.length) % slides.length;
      if (isPreviewControlled) {
        onCarouselPreviewChange?.(slides[normalizedIndex].sourceIndex);
      } else {
        setActiveCarouselSlide(normalizedIndex);
      }
    };
    return (
      <div
        {...commonProps}
        className={[
          className,
          "website-content-carousel",
          `is-${element.carouselStyle}`,
          element.autoplayEnabled ? "is-autoplay-enabled" : "",
          isAutoplayPaused ? "is-autoplay-paused" : "",
        ].filter(Boolean).join(" ")}
        data-carousel-style={element.carouselStyle}
        data-autoplay={element.autoplayEnabled}
        data-interval-ms={element.autoplayIntervalMs}
        role="region"
        aria-roledescription="carousel"
        aria-label="Image carousel"
        onMouseEnter={() => setIsAutoplayHovered(true)}
        onMouseLeave={() => setIsAutoplayHovered(false)}
        onFocusCapture={() => setIsAutoplayFocused(true)}
        onBlurCapture={(event) => {
          const nextTarget = event.relatedTarget;
          if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
            setIsAutoplayFocused(false);
          }
        }}
      >
        <div className="website-content-carousel-stage">
          {slides.map((slide, index) => {
            const position = index === currentSlide
              ? "is-active"
              : index === previousSlide
                ? "is-previous"
                : index === nextSlide
                  ? "is-next"
                  : "is-hidden";
            return (
              <article
                aria-hidden={index !== currentSlide}
                className={`website-content-carousel-slide ${position}`}
                key={`${index}-${slide.imageUrl}`}
              >
                <div
                  aria-label={slide.heading || element.imageAlt || `Carousel slide ${index + 1}`}
                  className="website-content-carousel-image"
                  role="img"
                  style={{ backgroundImage: `url(${JSON.stringify(slide.imageUrl)})` }}
                />
                {(slide.heading || slide.caption || editing) && (
                  <div
                    className={[
                      "website-content-carousel-caption",
                      editing ? "is-editing-target" : "",
                      editing &&
                        selectedElementId === element.id &&
                        carouselDesignTarget === "textBox"
                        ? "is-design-selected"
                        : "",
                    ].filter(Boolean).join(" ")}
                    onClick={editing ? (event) => {
                      event.stopPropagation();
                      selectCarouselDesignTarget("textBox");
                    } : undefined}
                    style={{
                      ...carouselTextBoxStyle(design.textBox),
                      pointerEvents: editing ? "auto" : "none",
                    }}
                  >
                    {slide.heading && (
                      <h3
                        className={
                          editing &&
                          selectedElementId === element.id &&
                          carouselDesignTarget === "heading"
                            ? "is-design-selected"
                            : undefined
                        }
                        onClick={editing ? (event) => {
                          event.stopPropagation();
                          selectCarouselDesignTarget("heading");
                        } : undefined}
                        style={{
                          color: design.headingColor,
                          fontSize: `${design.headingFontSize}px`,
                          fontWeight: design.headingFontWeight,
                          textAlign: design.headingAlign,
                        }}
                      >
                        {slide.heading}
                      </h3>
                    )}
                    {slide.caption && (
                      <p
                        className={
                          editing &&
                          selectedElementId === element.id &&
                          carouselDesignTarget === "caption"
                            ? "is-design-selected"
                            : undefined
                        }
                        onClick={editing ? (event) => {
                          event.stopPropagation();
                          selectCarouselDesignTarget("caption");
                        } : undefined}
                        style={{
                          color: design.captionColor,
                          fontSize: `${design.captionFontSize}px`,
                          fontWeight: design.captionFontWeight,
                          textAlign: design.captionAlign,
                        }}
                      >
                        {slide.caption}
                      </p>
                    )}
                    {editing && !slide.heading && !slide.caption && (
                      <span className="website-content-element-placeholder">
                        Click to add heading or caption
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
        {slides.length > 1 && (
          <>
            <button
              aria-label="Previous slide"
              className={[
                "website-content-carousel-arrow",
                "is-previous",
                editing &&
                  selectedElementId === element.id &&
                  carouselDesignTarget === "navigation"
                  ? "is-design-selected"
                  : "",
              ].filter(Boolean).join(" ")}
              draggable={false}
              style={{
                backgroundColor: design.navBackgroundColor,
                borderColor: design.navIconColor,
                color: design.navIconColor,
                height: `${design.navButtonSize}px`,
                width: `${design.navButtonSize}px`,
              }}
              onClick={(event) => {
                event.stopPropagation();
                selectCarouselDesignTarget("navigation");
                selectCarouselSlide(currentSlide - 1);
              }}
              type="button"
            >
              <ChevronLeft size={design.navIconSize} />
            </button>
            <button
              aria-label="Next slide"
              className={[
                "website-content-carousel-arrow",
                "is-next",
                editing &&
                  selectedElementId === element.id &&
                  carouselDesignTarget === "navigation"
                  ? "is-design-selected"
                  : "",
              ].filter(Boolean).join(" ")}
              draggable={false}
              style={{
                backgroundColor: design.navBackgroundColor,
                borderColor: design.navIconColor,
                color: design.navIconColor,
                height: `${design.navButtonSize}px`,
                width: `${design.navButtonSize}px`,
              }}
              onClick={(event) => {
                event.stopPropagation();
                selectCarouselDesignTarget("navigation");
                selectCarouselSlide(currentSlide + 1);
              }}
              type="button"
            >
              <ChevronRight size={design.navIconSize} />
            </button>
            <div
              aria-label="Carousel slides"
              className={[
                "website-content-carousel-dots",
                editing &&
                  selectedElementId === element.id &&
                  carouselDesignTarget === "indicators"
                  ? "is-design-selected"
                  : "",
              ].filter(Boolean).join(" ")}
            >
              {slides.map((slide, index) => (
                <button
                  aria-current={index === currentSlide ? "true" : undefined}
                  aria-label={`Go to slide ${slide.sourceIndex + 1}`}
                  className={index === currentSlide ? "is-active" : ""}
                  draggable={false}
                  key={slide.sourceIndex}
                  style={{
                    backgroundColor: index === currentSlide
                      ? design.activeDotColor
                      : design.dotColor,
                    borderColor: design.activeDotColor,
                    height: `${design.dotSize}px`,
                    width: index === currentSlide
                      ? `${design.dotSize * 2.75}px`
                      : `${design.dotSize}px`,
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    selectCarouselDesignTarget("indicators");
                    selectCarouselSlide(index);
                  }}
                  type="button"
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  if (element.type === "testimonialCarousel") {
    const testimonials = element.testimonials;
    if (testimonials.length === 0) {
      return (
        <section
          {...commonProps}
          aria-label="Testimonials"
          className={`${className} website-content-testimonial-carousel is-empty`}
          role="region"
        >
          {editing ? "Add testimonials in Content" : null}
        </section>
      );
    }

    const isPreviewControlled = editing &&
      selectedElementId === element.id &&
      Boolean(onCarouselPreviewChange);
    const currentSlide = isPreviewControlled
      ? Math.min(carouselPreviewSlideIndex, testimonials.length - 1)
      : activeCarouselSlide % testimonials.length;
    const visibleTestimonials = Array.from(
      { length: Math.min(3, testimonials.length) },
      (_, offset) => {
        const index = (currentSlide + offset) % testimonials.length;
        return { index, testimonial: testimonials[index] };
      },
    );
    const selectTestimonial = (index: number) => {
      const nextIndex = (index + testimonials.length) % testimonials.length;
      if (isPreviewControlled) {
        onCarouselPreviewChange?.(nextIndex);
      } else {
        setActiveCarouselSlide(nextIndex);
      }
    };

    return (
      <section
        {...commonProps}
        aria-label="Customer testimonials"
        aria-roledescription="carousel"
        className={[
          className,
          "website-content-testimonial-carousel",
          element.autoplayEnabled ? "is-autoplay-enabled" : "",
          isAutoplayPaused ? "is-autoplay-paused" : "",
        ].filter(Boolean).join(" ")}
        data-autoplay={element.autoplayEnabled}
        data-interval-ms={element.autoplayIntervalMs}
        onMouseEnter={() => setIsAutoplayHovered(true)}
        onMouseLeave={() => setIsAutoplayHovered(false)}
        onFocusCapture={() => setIsAutoplayFocused(true)}
        onBlurCapture={(event) => {
          const nextTarget = event.relatedTarget;
          if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
            setIsAutoplayFocused(false);
          }
        }}
        role="region"
      >
        {element.heading && (
          <h2 className="website-content-testimonial-heading">{element.heading}</h2>
        )}
        <div
          aria-live={element.autoplayEnabled && !isAutoplayPaused ? "off" : "polite"}
          className="website-content-testimonial-stage"
        >
          {visibleTestimonials.map(({ index, testimonial }) => (
            <article
              aria-roledescription="slide"
              className="website-content-testimonial-slide"
              key={`${index}-${testimonial.name}`}
            >
              <Quote aria-hidden="true" className="website-content-testimonial-quote-icon" size={24} />
              <blockquote>{testimonial.quote}</blockquote>
              <p className="website-content-testimonial-author">{testimonial.name}</p>
              {testimonial.role && (
                <p className="website-content-testimonial-role">{testimonial.role}</p>
              )}
            </article>
          ))}
        </div>
        {testimonials.length > 1 && (
          <div className="website-content-testimonial-controls">
            <button
              aria-label="Previous testimonial"
              className="website-content-testimonial-nav"
              onClick={(event) => {
                event.stopPropagation();
                selectTestimonial(currentSlide - 1);
              }}
              type="button"
            >
              <ChevronLeft size={18} />
            </button>
            <div aria-label="Testimonial slides" className="website-content-testimonial-dots" role="group">
              {testimonials.map((testimonial, index) => (
                <button
                  aria-label={`Show testimonial ${index + 1}${testimonial.name ? `: ${testimonial.name}` : ""}`}
                  aria-pressed={index === currentSlide}
                  className={index === currentSlide ? "is-active" : ""}
                  key={index}
                  onClick={(event) => {
                    event.stopPropagation();
                    selectTestimonial(index);
                  }}
                  type="button"
                />
              ))}
            </div>
            <button
              aria-label="Next testimonial"
              className="website-content-testimonial-nav"
              onClick={(event) => {
                event.stopPropagation();
                selectTestimonial(currentSlide + 1);
              }}
              type="button"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </section>
    );
  }

  if (element.type === "button") {
    const href = safeLink(element.buttonUrl);
    if (!element.buttonText && !editing) return null;
    return href && !editing ? (
      <a {...commonProps} className={`${className} website-content-section-button`} href={href}>
        {element.buttonText || "Button"}
      </a>
    ) : (
      <span {...commonProps} className={`${className} website-content-section-button`}>
        {element.buttonText || (editing ? "Button" : "")}
      </span>
    );
  }

  if (element.type === "anchor") {
    const href = safeLink(element.buttonUrl);
    return href && !editing ? (
      <a {...commonProps} href={href}>{element.buttonText || element.body || "Link"}</a>
    ) : (
      <span {...commonProps}>{element.buttonText || element.body || "Add link text"}</span>
    );
  }

  if (element.type === "video") {
    const videoUrl = safeLink(element.videoUrl || element.imageUrl);
    return videoUrl ? (
      <video {...commonProps} controls preload="metadata" src={videoUrl}>
        Your browser does not support embedded video.
      </video>
    ) : (
      <div {...commonProps} className={`${className} website-content-video-placeholder`}>
        {editing ? "Add an HTTP(S) video URL" : ""}
      </div>
    );
  }

  if (element.type === "divider") return <hr {...commonProps} />;
  if (element.type === "spacer") {
    return <div {...commonProps} aria-hidden="true" className={`${className} website-content-element-spacer`} />;
  }
  if (element.type === "icon") {
    return <span {...commonProps} aria-label={element.imageAlt || "Icon"}>{element.body || "✦"}</span>;
  }

  return (
    <div {...commonProps} className={`${className} website-content-element-features`}>
      {element.heading && <h3>{element.heading}</h3>}
      {element.body && <SectionBody editing={editing} value={element.body} />}
      {element.items.length > 0 ? (
        <ul>
          {element.items.map((item, index) => (
            <li
              key={`${index}-${item}`}
              style={backgroundImageStyle(element.itemBackgroundImageUrls[index] ?? "", true)}
            >
              {item}
            </li>
          ))}
        </ul>
      ) : editing ? (
        <span className="website-content-element-placeholder">Add feature items</span>
      ) : null}
    </div>
  );
}

export function WebsitePageBuilderResponsiveStyles({
  elements,
  previewMode,
}: {
  elements: WebsitePageBuilderElement[];
  previewMode?: "desktop" | "tablet" | "mobile";
}) {
  const responsiveRules = (
    nodes: WebsitePageBuilderElement[],
    key: "tabletCss" | "mobileCss",
    selectorPrefix = "",
    isMainSection = false,
  ): string[] => nodes.flatMap((node) => {
    const parsed = parseWebsitePageSectionCss(node[key]);
    const responsiveStyle = isMainSection && typeof parsed.style.transform === "string"
      ? {
          ...parsed.style,
          transform: parsed.style.transform
            .replace(/(?:^|\s)rotate(?:X|Y|Z)?\([^)]*\)/gi, " ")
            .trim() || "none",
        }
      : parsed.style;
    const declarations = Object.entries(responsiveStyle)
      .map(([property, value]) => {
        const cssProperty = property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
        return `${cssProperty}:${String(value)}!important`;
      })
      .join(";");
    const ownRule = declarations && !parsed.error
      ? [`${selectorPrefix}[data-builder-element-id=${JSON.stringify(node.id)}]{${declarations}}`]
      : [];
    return [...ownRule, ...responsiveRules(node.children, key, selectorPrefix, false)];
  });
  const selectorPrefix = previewMode
    ? `[data-builder-viewport="${previewMode}"] `
    : "";
  const hoverRules = (
    nodes: WebsitePageBuilderElement[],
    isMainSection = false,
  ): string[] =>
    nodes.flatMap((node) => {
      const parsed = parseWebsitePageSectionCss(node.hoverCss);
      const hoverStyle = isMainSection && typeof parsed.style.transform === "string"
        ? {
            ...parsed.style,
            transform: parsed.style.transform
              .replace(/(?:^|\s)rotate(?:X|Y|Z)?\([^)]*\)/gi, " ")
              .trim() || "none",
          }
        : parsed.style;
      const declarations = Object.entries(hoverStyle)
        .map(([property, value]) => {
          const cssProperty = property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
          return `${cssProperty}:${String(value)}`;
        })
        .join(";");
      const selector = `${selectorPrefix}[data-builder-element-id=${JSON.stringify(node.id)}]`;
      const ownRules = declarations && !parsed.error
        ? [
          `${selector}{transition:background-color 160ms ease,color 160ms ease,border-color 160ms ease,box-shadow 160ms ease,opacity 160ms ease,transform 160ms ease}`,
          `${selector}:hover{${declarations}}`,
        ]
        : [];
      return [...ownRules, ...hoverRules(node.children, false)];
    });
  const tabletCss = responsiveRules(elements, "tabletCss", selectorPrefix, true).join("\n");
  const mobileCss = responsiveRules(elements, "mobileCss", selectorPrefix, true).join("\n");
  const hoverCss = hoverRules(elements, true).join("\n");
  const responsiveCss = previewMode
    ? [
      previewMode !== "desktop" ? tabletCss : "",
      previewMode === "mobile" ? mobileCss : "",
    ].filter(Boolean).join("\n")
    : [
      tabletCss ? `@media (max-width: 900px){${tabletCss}}` : "",
      mobileCss ? `@media (max-width: 600px){${mobileCss}}` : "",
    ].filter(Boolean).join("\n");

  const generatedCss = [responsiveCss, hoverCss].filter(Boolean).join("\n");
  return generatedCss ? <style>{generatedCss}</style> : null;
}

export function WebsitePageBuilderElements({
  elements,
  customCode,
  editing = false,
  selectedElementId,
  carouselDesignTarget,
  onSelect,
  onCarouselDesignTargetChange,
  onDragStart,
  onDropIntoContainer,
  onAddToContainer,
}: {
  elements: WebsitePageBuilderElement[];
  customCode?: WebsitePageBuilderCustomCode;
  editing?: boolean;
  selectedElementId?: string | null;
  carouselDesignTarget?: WebsitePageCarouselDesignTarget;
  onSelect?: (elementId: string) => void;
  onCarouselDesignTargetChange?: (
    target: WebsitePageCarouselDesignTarget,
  ) => void;
  onDragStart?: (event: DragEvent<HTMLElement>, elementId: string) => void;
  onDropIntoContainer?: (event: DragEvent<HTMLElement>, elementId: string) => void;
  onAddToContainer?: (elementId: string) => void;
}) {
  return (
    <div className="website-page-sections">
      <WebsitePageBuilderResponsiveStyles elements={elements} />
      {elements.map((element) => (
        <WebsitePageBuilderElementView
          editing={editing}
          element={element}
          isMainSection
          key={element.id}
          onAddToContainer={onAddToContainer}
          onCarouselDesignTargetChange={onCarouselDesignTargetChange}
          onDragStart={onDragStart}
          onDropIntoContainer={onDropIntoContainer}
          onSelect={onSelect}
          carouselDesignTarget={carouselDesignTarget}
          selectedElementId={selectedElementId}
        />
      ))}
      {customCode && <WebsitePageCustomCodePreview customCode={customCode} />}
    </div>
  );
}

export default function WebsitePageSections({
  sections,
  editing = false,
}: {
  sections: WebsitePageSection[];
  editing?: boolean;
}) {
  return (
    <div className="website-page-sections">
      {sections.map((section) => (
        <WebsitePageSectionView editing={editing} key={section.id} section={section} />
      ))}
    </div>
  );
}
