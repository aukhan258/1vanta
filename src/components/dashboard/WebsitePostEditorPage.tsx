"use client";

import NextImage from "next/image";
import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import WebsiteMediaImagePicker from "@/components/dashboard/WebsiteMediaImagePicker";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  ChevronDown,
  Clock3,
  ExternalLink,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  LoaderCircle,
  Minus,
  Quote,
  Images,
  Strikethrough,
  RotateCcw,
  Save,
  Sparkles,
  Underline,
  X,
} from "lucide-react";
import {
  createWebsitePost,
  defaultWebsitePostLayout,
  defaultWebsiteSinglePostTemplate,
  generateWebsitePostDraft,
  generateWebsitePostExcerpt,
  generateWebsitePostSEOField,
  getWebsiteById,
  getWebsiteDesign,
  getWebsiteMedia,
  getWebsitePost,
  getWebsitePostRevisions,
  restoreWebsitePostRevision,
  updateWebsitePost,
  websitePostSidebarSections,
  type Website,
  type WebsiteDesignResponse,
  type WebsitePost,
  type WebsitePostBlock,
  type WebsitePostInput,
  type WebsitePostRevision,
  type WebsiteMedia,
  type WebsiteSinglePostTemplate,
} from "@/lib/auth-api";
import { useAppSelector } from "@/store/hooks";

function newBlock(type: WebsitePostBlock["type"]): WebsitePostBlock {
  const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  switch (type) {
    case "heading": return { id, type, text: "", level: 2 };
    case "image": return { id, type, src: "", alt: "", caption: "" };
    case "list": return { id, type, items: [""] };
    case "separator": return { id, type };
    case "button": return { id, type, url: "", label: "" };
    case "quote":
    case "paragraph": return { id, type, text: "" };
  }
}

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160);
}

function localScheduleValue(value: string | null, timezone: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
    return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
  } catch {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 16);
  }
}

function emptyForm(): WebsitePostInput {
  return {
    title: "",
    slug: "",
    excerpt: "",
    content: [],
    layout: {
      ...defaultWebsitePostLayout,
      sidebar_sections: [...defaultWebsitePostLayout.sidebar_sections],
    },
    status: "draft",
    scheduled_at: null,
    featured_image: null,
    featured_image_alt: "",
    allow_comments: true,
    seo_title: null,
    meta_description: null,
    focus_keyword: "",
    categories: [],
    tags: [],
  };
}

type PostSeoTier = "poor" | "partial" | "good" | "strong";

type PostSeoCheck = {
  category: string;
  focusId: string;
  label: string;
  score: number;
  tier: PostSeoTier;
};

type PostAIField = "post_content" | "excerpt" | "seo_title" | "meta_description" | "focus_keyword";

function postSeoTier(score: number): PostSeoTier {
  if (score >= 85) return "strong";
  if (score >= 65) return "good";
  if (score >= 40) return "partial";
  return "poor";
}

function PostFieldSeoScore({ score, feedback }: { score: number; feedback: string }) {
  return (
    <div
      aria-label={`${feedback}: ${score}% match`}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={score}
      className={`page-seo-progress website-post-field-seo-score is-${postSeoTier(score)}`}
      role="meter"
    >
      <div className="page-seo-progress-copy">
        <span>{feedback}</span>
        <strong>{score}% match</strong>
      </div>
      <div className="page-seo-progress-track">
        <span style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

const richTextTags = new Set([
  "A", "B", "BLOCKQUOTE", "BR", "DEL", "DIV", "EM", "FIGCAPTION", "FIGURE",
  "H1", "H2", "H3", "H4", "H5", "H6", "HR", "I", "IMG", "LI", "OL", "P", "S", "STRONG", "U", "UL",
]);

function safeRichTextLink(value: string) {
  const href = value.trim();
  if (!href || /[\u0000-\u0020]/.test(href)) return null;
  if (/^(https?:|mailto:)/i.test(href)) return href;
  return /^(\/(?!\/)|#|\?|\.\.?\/)/.test(href) ? href : null;
}

function safeRichTextImageSrc(value: string) {
  const src = value.trim();
  if (/^https?:\/\//i.test(src)) {
    try {
      return ["http:", "https:"].includes(new URL(src).protocol) ? src : null;
    } catch {
      return null;
    }
  }
  return /^\/(?!\/)/.test(src) && !/[\u0000-\u0020]/.test(src) ? src : null;
}

function escapeRichTextHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function sanitizeRichTextHtml(value: string) {
  if (typeof window === "undefined") return "";
  const parsed = new DOMParser().parseFromString(value, "text/html");
  const blockedTags = new Set(["IFRAME", "OBJECT", "SCRIPT", "STYLE", "SVG", "MATH", "TEMPLATE"]);

  for (const element of Array.from(parsed.body.querySelectorAll("*")).reverse()) {
    if (blockedTags.has(element.tagName)) {
      element.remove();
      continue;
    }
    if (!richTextTags.has(element.tagName)) {
      element.replaceWith(...Array.from(element.childNodes));
      continue;
    }

    const href = element.tagName === "A" ? safeRichTextLink(element.getAttribute("href") ?? "") : null;
    const isButton = element.tagName === "A" && element.getAttribute("data-post-button") === "true";
    const imageSrc = element.tagName === "IMG" ? safeRichTextImageSrc(element.getAttribute("src") ?? "") : null;
    const imageAlt = element.tagName === "IMG" ? element.getAttribute("alt")?.slice(0, 300) : null;
    const alignment = ["DIV", "H1", "H2", "H3", "H4", "H5", "H6", "P"].includes(element.tagName)
      ? element.getAttribute("style")?.replace(/\s/g, "").toLowerCase().match(/^text-align:(left|center|right|justify);?$/)?.[1]
      : null;
    for (const attribute of Array.from(element.attributes)) element.removeAttribute(attribute.name);
    if (element.tagName === "A" && href) element.setAttribute("href", href);
    if (element.tagName === "A" && isButton && href) element.setAttribute("data-post-button", "true");
    if (element.tagName === "IMG") {
      if (!imageSrc) {
        element.remove();
        continue;
      }
      element.setAttribute("src", imageSrc);
      if (imageAlt) element.setAttribute("alt", imageAlt);
    }
    if (alignment) element.setAttribute("style", `text-align: ${alignment}`);
  }

  return parsed.body.innerHTML;
}

function richTextBlocksToHtml(blocks: WebsitePostBlock[]) {
  return blocks.map((block) => {
    switch (block.type) {
      case "paragraph":
        return sanitizeRichTextHtml(block.text);
      case "heading":
        return `<h${block.level}>${escapeRichTextHtml(block.text)}</h${block.level}>`;
      case "quote":
        return `<blockquote>${sanitizeRichTextHtml(block.text)}</blockquote>`;
      case "list": {
        const tag = block.ordered ? "ol" : "ul";
        return `<${tag}>${block.items.map((item) => `<li>${escapeRichTextHtml(item)}</li>`).join("")}</${tag}>`;
      }
      case "image": {
        const src = safeRichTextImageSrc(block.src);
        if (!src) return "";
        const caption = block.caption ? `<figcaption>${escapeRichTextHtml(block.caption)}</figcaption>` : "";
        return `<figure><img src="${escapeRichTextHtml(src)}" alt="${escapeRichTextHtml(block.alt)}">${caption}</figure>`;
      }
      case "separator":
        return "<hr>";
      case "button": {
        const href = safeRichTextLink(block.url);
        return href
          ? `<p><a data-post-button="true" href="${escapeRichTextHtml(href)}">${escapeRichTextHtml(block.label)}</a></p>`
          : "";
      }
    }
  }).join("");
}

function richTextHtmlToBlocks(value: string, previous: WebsitePostBlock[]): WebsitePostBlock[] {
  const parsed = new DOMParser().parseFromString(sanitizeRichTextHtml(value), "text/html");
  const blocks: WebsitePostBlock[] = [];
  const nextId = (type: WebsitePostBlock["type"]) => {
    const existing = previous[blocks.length];
    return existing?.type === type ? existing.id : newBlock(type).id;
  };
  const addParagraph = (text: string) => {
    if (hasRichTextContent(text)) blocks.push({ id: nextId("paragraph"), type: "paragraph", text });
  };
  const addButton = (anchor: HTMLAnchorElement) => {
    const url = safeRichTextLink(anchor.getAttribute("href") ?? "");
    const label = anchor.textContent?.trim() ?? "";
    if (url && label) blocks.push({ id: nextId("button"), type: "button", url, label });
  };
  const parseBlock = (element: HTMLElement) => {
    if (element.tagName === "P" || element.tagName === "DIV") {
      const button = element.querySelector<HTMLAnchorElement>("a[data-post-button='true']");
      if (button && element.childElementCount === 1) {
        addButton(button);
      } else {
        addParagraph(element.outerHTML);
      }
    } else if (/^H[1-6]$/.test(element.tagName)) {
      const level = Number(element.tagName.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6;
      const text = element.textContent?.trim() ?? "";
      if (text) blocks.push({ id: nextId("heading"), type: "heading", text, level });
    } else if (element.tagName === "BLOCKQUOTE") {
      if (hasRichTextContent(element.innerHTML)) {
        blocks.push({ id: nextId("quote"), type: "quote", text: element.innerHTML });
      }
    } else if (element.tagName === "UL" || element.tagName === "OL") {
      const items = Array.from(element.children)
        .filter((child) => child.tagName === "LI")
        .map((item) => item.textContent?.trim() ?? "")
        .filter(Boolean);
      if (items.length) {
        blocks.push({
          id: nextId("list"),
          type: "list",
          items,
          ...(element.tagName === "OL" ? { ordered: true } : {}),
        });
      }
    } else if (element.tagName === "FIGURE" || element.tagName === "IMG") {
      const image = element.tagName === "IMG" ? element as HTMLImageElement : element.querySelector<HTMLImageElement>("img");
      const src = safeRichTextImageSrc(image?.getAttribute("src") ?? "");
      if (image && src) {
        const caption = element.querySelector("figcaption")?.textContent?.trim() ?? "";
        blocks.push({
          id: nextId("image"),
          type: "image",
          src,
          alt: image.getAttribute("alt") ?? "",
          caption,
        });
      }
    } else if (element.tagName === "HR") {
      blocks.push({ id: nextId("separator"), type: "separator" });
    } else if (element.tagName === "A" && element.getAttribute("data-post-button") === "true") {
      addButton(element as HTMLAnchorElement);
    } else {
      addParagraph(element.outerHTML);
    }
  };

  let inlineHtml = "";
  const flushInlineContent = () => {
    if (inlineHtml.trim()) addParagraph(`<p>${inlineHtml}</p>`);
    inlineHtml = "";
  };
  const blockTags = new Set(["BLOCKQUOTE", "DIV", "FIGURE", "H1", "H2", "H3", "H4", "H5", "H6", "HR", "OL", "P", "UL"]);
  for (const node of Array.from(parsed.body.childNodes)) {
    if (node instanceof HTMLElement && blockTags.has(node.tagName)) {
      flushInlineContent();
      parseBlock(node);
    } else if (node instanceof HTMLElement && node.tagName === "IMG") {
      flushInlineContent();
      parseBlock(node);
    } else if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (text.trim() || inlineHtml) inlineHtml += escapeRichTextHtml(text);
    } else if (node instanceof HTMLElement) {
      inlineHtml += node.outerHTML;
    }
  }
  flushInlineContent();

  return blocks;
}

function hasRichTextContent(value: string) {
  if (typeof DOMParser === "undefined") return value.replace(/<[^>]*>/g, "").trim().length > 0;
  return (new DOMParser().parseFromString(value, "text/html").body.textContent ?? "").trim().length > 0;
}

function countRichTextWords(value: string) {
  const text = typeof DOMParser === "undefined"
    ? value.replace(/<[^>]*>/g, " ")
    : new DOMParser().parseFromString(value, "text/html").body.textContent ?? "";
  return (text.trim().match(/\S+/g) ?? []).length;
}

function PostRichTextEditor({
  websiteId,
  value,
  onChange,
  canManage,
}: {
  websiteId: string;
  value: string;
  onChange: (value: string) => void;
  canManage: boolean;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLTextAreaElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const codeSelectionRef = useRef<[number, number]>([0, 0]);
  const wordCount = countRichTextWords(value);
  const [mode, setMode] = useState<"visual" | "code">("visual");
  const [codeValue, setCodeValue] = useState(value);
  const [headingLevel, setHeadingLevel] = useState("h2");
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [media, setMedia] = useState<WebsiteMedia[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  useEffect(() => {
    if (isMediaOpen) {
      let active = true;
      getWebsiteMedia(websiteId)
        .then(({ media: loadedMedia }) => {
          if (active) setMedia(loadedMedia);
        })
        .catch((loadError: unknown) => {
          if (active) {
            setMediaError(loadError instanceof Error ? loadError.message : "Could not load website media.");
          }
        })
        .finally(() => {
          if (active) setIsLoadingMedia(false);
        });
      return () => {
        active = false;
      };
    }
  }, [isMediaOpen, websiteId]);

  useEffect(() => {
    if (mode === "code") {
      if (document.activeElement !== codeRef.current) setCodeValue(value);
      return;
    }
    const editor = editorRef.current;
    if (!editor) return;
    const safeHtml = sanitizeRichTextHtml(value);
    if (document.activeElement !== editor && editor.innerHTML !== safeHtml) editor.innerHTML = safeHtml;
  }, [mode, value]);

  function rememberSelection() {
    if (mode === "code") {
      const codeEditor = codeRef.current;
      if (codeEditor) codeSelectionRef.current = [codeEditor.selectionStart, codeEditor.selectionEnd];
      return;
    }
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (editor && selection?.rangeCount && editor.contains(selection.anchorNode)) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
      const element = selection.anchorNode instanceof Element
        ? selection.anchorNode
        : selection.anchorNode?.parentElement;
      const block = element?.closest("h1,h2,h3,h4,h5,h6,p,blockquote");
      if (block) {
        setHeadingLevel(block.tagName === "BLOCKQUOTE" ? "blockquote" : block.tagName.toLowerCase());
      }
    }
  }

  function restoreVisualSelection() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const range = savedRangeRef.current;
    if (range && editor.contains(range.commonAncestorContainer)) {
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }

  function publishChange() {
    const editor = editorRef.current;
    if (!editor) return;
    rememberSelection();
    onChange(sanitizeRichTextHtml(editor.innerHTML));
  }

  function format(command: string, commandValue?: string) {
    if (mode !== "visual" || !canManage) return;
    restoreVisualSelection();
    document.execCommand(command, false, commandValue);
    if (command === "formatBlock" && commandValue) setHeadingLevel(commandValue.toLowerCase());
    publishChange();
  }

  function changeMode(nextMode: "visual" | "code") {
    if (nextMode === mode) return;
    if (nextMode === "code") {
      rememberSelection();
      setCodeValue(sanitizeRichTextHtml(editorRef.current?.innerHTML ?? value));
    } else {
      const safeHtml = sanitizeRichTextHtml(codeValue);
      setCodeValue(safeHtml);
      onChange(safeHtml);
    }
    setMode(nextMode);
  }

  function addLink() {
    rememberSelection();
    const enteredUrl = window.prompt("Enter a link URL");
    if (!enteredUrl) return;
    const url = /^(https?:|mailto:|\/|#|\?|\.\.?\/)/i.test(enteredUrl.trim())
      ? enteredUrl.trim()
      : `https://${enteredUrl.trim()}`;
    if (!safeRichTextLink(url)) return;
    format("createLink", url);
  }

  function insertHtml(html: string) {
    const safeHtml = sanitizeRichTextHtml(html);
    if (mode === "code") {
      const [start, end] = codeSelectionRef.current;
      const nextValue = `${codeValue.slice(0, start)}${safeHtml}${codeValue.slice(end)}`;
      setCodeValue(nextValue);
      onChange(nextValue);
      requestAnimationFrame(() => {
        const codeEditor = codeRef.current;
        if (!codeEditor) return;
        codeEditor.focus();
        codeEditor.setSelectionRange(start + safeHtml.length, start + safeHtml.length);
      });
    } else {
      restoreVisualSelection();
      document.execCommand("insertHTML", false, safeHtml);
      publishChange();
    }
  }

  function addImage() {
    rememberSelection();
    setIsLoadingMedia(true);
    setMediaError(null);
    setIsMediaOpen(true);
  }

  function insertMediaImage(item: WebsiteMedia) {
    const src = safeRichTextImageSrc(item.url);
    if (!src) {
      setMediaError("This media item has an invalid image URL.");
      return;
    }
    const alt = item.altText || item.title;
    const caption = item.title ? `<figcaption>${escapeRichTextHtml(item.title)}</figcaption>` : "";
    insertHtml(`<figure><img src="${escapeRichTextHtml(src)}" alt="${escapeRichTextHtml(alt)}">${caption}</figure>`);
    setIsMediaOpen(false);
  }

  function addCallToAction() {
    rememberSelection();
    const label = window.prompt("Enter button text");
    const enteredUrl = label ? window.prompt("Enter the button URL") : null;
    if (!label?.trim() || !enteredUrl?.trim()) return;
    const url = /^(https?:|mailto:|\/|#|\?|\.\.?\/)/i.test(enteredUrl.trim())
      ? enteredUrl.trim()
      : `https://${enteredUrl.trim()}`;
    if (!safeRichTextLink(url) || /^mailto:/i.test(url)) return;
    insertHtml(`<p><a data-post-button="true" href="${escapeRichTextHtml(url)}">${escapeRichTextHtml(label.trim())}</a></p>`);
  }

  function pastePlainOrSafeHtml(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();
    const html = event.clipboardData.getData("text/html");
    const text = event.clipboardData.getData("text/plain");
    const safeHtml = html
      ? sanitizeRichTextHtml(html)
      : text.replace(/[&<>"]/g, (character) => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "\"": "&quot;",
        } as Record<string, string>)[character] ?? character).replace(/\r?\n/g, "<br>");
    document.execCommand("insertHTML", false, safeHtml);
    publishChange();
  }

  const actions = [
    { command: "bold", label: "Bold", icon: Bold },
    { command: "italic", label: "Italic", icon: Italic },
    { command: "underline", label: "Underline", icon: Underline },
    { command: "strikeThrough", label: "Strikethrough", icon: Strikethrough },
    { command: "insertUnorderedList", label: "Bulleted list", icon: List },
    { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
    { command: "formatBlock", value: "blockquote", label: "Quote", icon: Quote },
    { command: "justifyLeft", label: "Align left", icon: AlignLeft },
    { command: "justifyCenter", label: "Align center", icon: AlignCenter },
    { command: "justifyRight", label: "Align right", icon: AlignRight },
  ];

  return (
    <div className="website-post-rich-editor">
      <div aria-label="Text formatting" className="website-post-rich-toolbar" role="toolbar">
        <button
          aria-pressed={mode === "visual"}
          className="website-post-rich-mode"
          onClick={() => changeMode("visual")}
          onMouseDown={rememberSelection}
          type="button"
        >
          Visual
        </button>
        <button
          aria-pressed={mode === "code"}
          className="website-post-rich-mode"
          onClick={() => changeMode("code")}
          onMouseDown={rememberSelection}
          type="button"
        >
          Code
        </button>
        <select
          aria-label="Block style"
          className="website-post-rich-style"
          disabled={!canManage || mode === "code"}
          onChange={(event) => {
            setHeadingLevel(event.target.value);
            format("formatBlock", event.target.value);
          }}
          onMouseDown={rememberSelection}
          value={headingLevel}
        >
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
          <option value="h5">Heading 5</option>
          <option value="h6">Heading 6</option>
          <option value="p">Paragraph</option>
          <option value="blockquote">Quote</option>
        </select>
        {actions.map(({ command, value: commandValue, label: actionLabel, icon: Icon }) => (
          <button
            aria-label={actionLabel}
            className="website-post-rich-tool"
            disabled={!canManage || mode === "code"}
            key={actionLabel}
            onClick={() => format(command, commandValue)}
            onMouseDown={(event) => { rememberSelection(); event.preventDefault(); }}
            title={actionLabel}
            type="button"
          >
            <Icon aria-hidden="true" size={15} />
          </button>
        ))}
        <button
          aria-label="Insert link"
          className="website-post-rich-tool"
          disabled={!canManage || mode === "code"}
          onClick={addLink}
          onMouseDown={(event) => { rememberSelection(); event.preventDefault(); }}
          title="Insert link"
          type="button"
        >
          <LinkIcon aria-hidden="true" size={15} />
        </button>
        <button aria-label="Insert image from media" className="website-post-rich-tool" disabled={!canManage} onClick={addImage} onMouseDown={(event) => { rememberSelection(); event.preventDefault(); }} title="Insert image from media" type="button"><ImageIcon aria-hidden="true" size={15} /></button>
        <button aria-label="Insert call-to-action button" className="website-post-rich-tool" disabled={!canManage || mode === "code"} onClick={addCallToAction} onMouseDown={(event) => { rememberSelection(); event.preventDefault(); }} title="Insert button" type="button"><ExternalLink aria-hidden="true" size={15} /></button>
        <button aria-label="Insert separator" className="website-post-rich-tool" disabled={!canManage || mode === "code"} onClick={() => insertHtml("<hr>")} onMouseDown={(event) => { rememberSelection(); event.preventDefault(); }} title="Insert separator" type="button"><Minus aria-hidden="true" size={15} /></button>
      </div>
      <div
        aria-label="Post content"
        aria-multiline="true"
        className="website-post-rich-content"
        contentEditable={canManage}
        hidden={mode === "code"}
        id="website-post-rich-content"
        onInput={publishChange}
        onKeyUp={rememberSelection}
        onMouseUp={rememberSelection}
        onPaste={pastePlainOrSafeHtml}
        ref={editorRef}
        role="textbox"
        suppressContentEditableWarning
      />
      {mode === "code" && (
        <textarea
          aria-label="Post content HTML source"
          className="website-post-code-content"
          onChange={(event) => {
            setCodeValue(event.target.value);
            onChange(event.target.value);
          }}
          readOnly={!canManage}
          ref={codeRef}
          spellCheck={false}
          value={codeValue}
        />
      )}
      <footer className="website-post-rich-footer">
        <span>Word count: {wordCount}</span>
        <span>Formatting is saved with the post.</span>
      </footer>
      {isMediaOpen && (
        <div
          className="website-builder-media-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsMediaOpen(false);
          }}
        >
          <section aria-labelledby="post-media-picker-title" aria-modal="true" className="website-builder-media-dialog" role="dialog">
            <header className="website-builder-media-dialog-header">
              <div><span className="card-kicker">WEBSITE MEDIA</span><h2 id="post-media-picker-title">Choose an image</h2></div>
              <button aria-label="Close media picker" className="website-builder-remove-section" onClick={() => setIsMediaOpen(false)} type="button"><X size={15} /></button>
            </header>
            {isLoadingMedia ? (
              <div className="website-media-state" role="status"><LoaderCircle className="website-creation-spinner" size={17} /> Loading media...</div>
            ) : mediaError ? (
              <p className="website-page-action-error" role="alert">{mediaError}</p>
            ) : media.length ? (
              <div className="website-builder-media-grid">
                {media.map((item) => (
                  <button
                    aria-label={`Insert ${item.title}`}
                    className="website-builder-media-option"
                    key={item.id}
                    onClick={() => insertMediaImage(item)}
                    type="button"
                  >
                    <span className="website-builder-media-thumbnail">
                      <NextImage alt={item.altText || item.title} fill sizes="200px" src={item.url} unoptimized />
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

export default function WebsitePostEditorPage({
  websiteId,
  postId,
}: {
  websiteId: string;
  postId?: string;
}) {
  const router = useRouter();
  const role = useAppSelector((state) => state.users.currentUser?.role.name);
  const canManage = role === "admin" || role === "team_member";
  const [website, setWebsite] = useState<Website | null>(null);
  const [singlePostTemplate, setSinglePostTemplate] = useState<WebsiteSinglePostTemplate>(
    defaultWebsiteSinglePostTemplate,
  );
  const [post, setPost] = useState<WebsitePost | null>(null);
  const [form, setForm] = useState<WebsitePostInput>(emptyForm);
  const [revisions, setRevisions] = useState<WebsitePostRevision[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isGeneratingAIDraft, setIsGeneratingAIDraft] = useState(false);
  const [isGeneratingAIExcerpt, setIsGeneratingAIExcerpt] = useState(false);
  const [generatingSEOField, setGeneratingSEOField] = useState<
    "seo_title" | "meta_description" | "focus_keyword" | null
  >(null);
  const [aiFieldError, setAIFieldError] = useState<{ field: PostAIField; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(postId));
  const postSeoGroups = useMemo(() => {
    const content = richTextBlocksToHtml(form.content);
    const contentWords = countRichTextWords(content);
    const headings = form.content.filter((block) => block.type === "heading").length;
    const paragraphs = form.content.filter(
      (block) => block.type === "paragraph" && hasRichTextContent(block.text),
    ).length;
    const links = Array.from(
      content.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
      (match) => ({ url: match[1], text: match[2].replace(/<[^>]*>/g, "").trim() }),
    );
    const isInternalLink = (url: string) => {
      if (url.startsWith("/") || url.startsWith("#")) return true;
      if (!website?.url) return false;
      try {
        return new URL(url).origin === new URL(website.url).origin;
      } catch {
        return false;
      }
    };
    const images = Array.from(content.matchAll(/<img\b[^>]*>/gi), (match) => match[0]);
    const imageAltOk = images.length === 0 || images.every((image) => {
      const alt = image.match(/\balt=["']([^"']*)["']/i)?.[1]?.trim() ?? "";
      return alt.length >= 5 && alt.length <= 125;
    });
    const seoTitle = form.seo_title?.trim() ?? "";
    const metaDescription = form.meta_description?.trim() ?? "";
    const focusKeyword = form.focus_keyword?.trim() ?? "";
    const featuredImageAlt = form.featured_image_alt?.trim() ?? "";
    const title = form.title.trim();
    const contentText = content.replace(/<[^>]*>/g, " ");
    const firstParagraphBlock = form.content.find((block) => block.type === "paragraph");
    const firstParagraph = firstParagraphBlock?.type === "paragraph"
      ? firstParagraphBlock.text.replace(/<[^>]*>/g, " ").slice(0, 1000)
      : "";
    const containsKeyword = (text: string) =>
      Boolean(focusKeyword) && text.toLocaleLowerCase().includes(focusKeyword.toLocaleLowerCase());
    const slugIsReadable = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug);
    const checks: Omit<PostSeoCheck, "tier">[] = [
      { category: "Post & URL", label: "Post title is present", focusId: "website-post-title", score: title ? 100 : 0 },
      { category: "Post & URL", label: "Post title is 30–70 characters", focusId: "website-post-title", score: title.length >= 30 && title.length <= 70 ? 100 : title.length >= 20 && title.length <= 80 ? 70 : title ? 35 : 0 },
      { category: "Post & URL", label: "Focus keyword appears in the post title", focusId: "website-post-title", score: !focusKeyword || containsKeyword(title) ? 100 : 0 },
      { category: "Post & URL", label: "Slug is readable and valid", focusId: "website-post-slug", score: slugIsReadable ? 100 : 0 },
      { category: "Post & URL", label: "Slug is concise (8–60 characters)", focusId: "website-post-slug", score: form.slug.length >= 8 && form.slug.length <= 60 ? 100 : form.slug.length <= 75 ? 60 : 25 },
      { category: "Post & URL", label: "Focus keyword appears in the URL slug", focusId: "website-post-slug", score: !focusKeyword || containsKeyword(form.slug.replaceAll("-", " ")) ? 100 : 0 },
      { category: "Search snippet", label: "Focus keyword is set (2–5 words)", focusId: "website-post-focus-keyword", score: focusKeyword.split(/\s+/).filter(Boolean).length >= 2 && focusKeyword.split(/\s+/).filter(Boolean).length <= 5 ? 100 : focusKeyword ? 55 : 0 },
      { category: "Search snippet", label: "SEO title is set", focusId: "website-post-seo-title", score: seoTitle ? 100 : 0 },
      { category: "Search snippet", label: "SEO title is 50–60 characters", focusId: "website-post-seo-title", score: seoTitle.length >= 50 && seoTitle.length <= 60 ? 100 : seoTitle.length >= 40 && seoTitle.length <= 70 ? 70 : seoTitle ? 35 : 0 },
      { category: "Search snippet", label: "Focus keyword appears in the SEO title", focusId: "website-post-seo-title", score: !focusKeyword || containsKeyword(seoTitle) ? 100 : 0 },
      { category: "Search snippet", label: "Meta description is set", focusId: "website-post-meta-description", score: metaDescription ? 100 : 0 },
      { category: "Search snippet", label: "Meta description is 140–160 characters", focusId: "website-post-meta-description", score: metaDescription.length >= 140 && metaDescription.length <= 160 ? 100 : metaDescription.length >= 120 && metaDescription.length <= 180 ? 70 : metaDescription ? 35 : 0 },
      { category: "Search snippet", label: "Focus keyword appears in the meta description", focusId: "website-post-meta-description", score: !focusKeyword || containsKeyword(metaDescription) ? 100 : 0 },
      { category: "Search snippet", label: "Excerpt is provided", focusId: "website-post-excerpt", score: form.excerpt.trim() ? 100 : 0 },
      { category: "Content & links", label: "Content is 1,500–2,000 words", focusId: "website-post-rich-content", score: contentWords >= 1500 && contentWords <= 2000 ? 100 : contentWords >= 1000 && contentWords <= 2500 ? 70 : contentWords >= 300 ? 45 : contentWords ? 20 : 0 },
      { category: "Content & links", label: "Content has at least 3 headings", focusId: "website-post-rich-content", score: headings >= 3 ? 100 : headings > 0 ? 55 : 0 },
      { category: "Content & links", label: "Content has readable paragraph structure", focusId: "website-post-rich-content", score: paragraphs >= 4 ? 100 : paragraphs >= 2 ? 65 : paragraphs ? 35 : 0 },
      { category: "Content & links", label: "At least 3 links are included", focusId: "website-post-rich-content", score: links.length >= 3 ? 100 : links.length === 2 ? 65 : links.length === 1 ? 35 : 0 },
      { category: "Content & links", label: "At least one internal link is included", focusId: "website-post-rich-content", score: links.some((link) => isInternalLink(link.url)) ? 100 : 0 },
      { category: "Content & links", label: "Link text is descriptive", focusId: "website-post-rich-content", score: links.length && links.every((link) => link.text.length > 2 && !/^(click here|here|read more|learn more)$/i.test(link.text)) ? 100 : links.length ? 35 : 0 },
      { category: "Content & links", label: "Focus keyword appears near the start of the content", focusId: "website-post-rich-content", score: !focusKeyword || containsKeyword(firstParagraph) ? 100 : contentText ? 20 : 0 },
      { category: "Images & organization", label: "Featured image is selected", focusId: "website-post-featured-image", score: form.featured_image ? 100 : 0 },
      { category: "Images & organization", label: "Featured image alt text is descriptive", focusId: "website-post-featured-image-alt", score: featuredImageAlt.length >= 5 && featuredImageAlt.length <= 125 ? 100 : featuredImageAlt ? 40 : 0 },
      { category: "Images & organization", label: "Inline images have descriptive alt text", focusId: "website-post-rich-content", score: imageAltOk ? 100 : 35 },
      { category: "Images & organization", label: "At least one category is assigned", focusId: "website-post-categories", score: form.categories.some((category) => category.trim()) ? 100 : 0 },
      { category: "Images & organization", label: "Tags are assigned", focusId: "website-post-tags", score: form.tags.some((tag) => tag.trim()) ? 100 : 0 },
    ];
    const grouped = new Map<string, PostSeoCheck[]>();
    checks.forEach((check) => {
      const items = grouped.get(check.category) ?? [];
      items.push({ ...check, tier: postSeoTier(check.score) });
      grouped.set(check.category, items);
    });
    return [...grouped.entries()];
  }, [form, website]);

  useEffect(() => {
    let active = true;
    const requests: [
      Promise<Website>,
      Promise<WebsitePost | null>,
      Promise<WebsitePostRevision[]>,
      Promise<WebsiteDesignResponse>,
    ] = [
      getWebsiteById(websiteId),
      postId ? getWebsitePost(websiteId, postId) : Promise.resolve(null),
      postId ? getWebsitePostRevisions(websiteId, postId) : Promise.resolve([]),
      getWebsiteDesign(websiteId),
    ];
    Promise.all(requests)
      .then(([loadedWebsite, loadedPost, loadedRevisions, designResponse]) => {
        if (!active) return;
        setWebsite(loadedWebsite);
        setSinglePostTemplate(designResponse.design.single_post_template);
        setPost(loadedPost);
        setRevisions(loadedRevisions);
        if (loadedPost) {
          setForm({
            title: loadedPost.title,
            slug: loadedPost.slug,
            excerpt: loadedPost.excerpt,
            content: loadedPost.content,
            layout: {
              ...loadedPost.layout,
              sidebar_sections: [...loadedPost.layout.sidebar_sections],
            },
            status: loadedPost.status,
            scheduled_at: localScheduleValue(loadedPost.scheduledAt, loadedWebsite.timezone ?? "UTC"),
            featured_image: loadedPost.featuredImage,
            featured_image_alt: loadedPost.featuredImageAlt ?? "",
            allow_comments: loadedPost.allowComments,
            seo_title: loadedPost.seoTitle,
            meta_description: loadedPost.metaDescription,
            focus_keyword: loadedPost.focusKeyword ?? "",
            categories: loadedPost.categories,
            tags: loadedPost.tags,
          });
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load this post.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [postId, websiteId]);

  async function fillPostWithAI() {
    setAIFieldError(null);
    setError(null);
    const title = form.title.trim();
    if (!title) {
      const message = "Enter a post title first so AI knows what to write about.";
      setAIFieldError({ field: "post_content", message });
      return;
    }

    setNotice(null);
    setIsGeneratingAIDraft(true);
    try {
      const draft = await generateWebsitePostDraft(websiteId, {
        title,
        excerpt: form.excerpt.trim(),
      });
      setForm((current) => ({
        ...current,
        title: draft.title,
        ...(!slugTouched ? { slug: slugify(draft.title) } : {}),
        excerpt: draft.excerpt,
        content: draft.content,
        seo_title: draft.seo_title,
        meta_description: draft.meta_description,
        categories: draft.categories,
        tags: draft.tags,
      }));
      const draftWarnings = [];
      if (draft.word_count < 1500 || draft.word_count > 2000) {
        draftWarnings.push(`The target is 1,500–2,000 words; this draft has ${draft.word_count.toLocaleString()}.`);
      }
      if (draft.link_count < 3) {
        draftWarnings.push(`Add links to reach the 3-link minimum; this draft has ${draft.link_count}.`);
      }
      setNotice(
        `AI draft filled with ${draft.word_count.toLocaleString()} words and ${draft.link_count} links. ${
          draftWarnings.length ? draftWarnings.join(" ") : "Review the content and SEO details before saving."
        }`,
      );
    } catch (generationError: unknown) {
      const message = generationError instanceof Error
        ? generationError.message
        : "Could not fill this post with AI.";
      setAIFieldError({ field: "post_content", message });
    } finally {
      setIsGeneratingAIDraft(false);
    }
  }

  async function fillExcerptWithAI() {
    setAIFieldError(null);
    setError(null);
    const title = form.title.trim();
    if (!title) {
      const message = "Enter a post title first so AI can write a relevant excerpt.";
      setAIFieldError({ field: "excerpt", message });
      return;
    }

    setNotice(null);
    setIsGeneratingAIExcerpt(true);
    try {
      const excerpt = await generateWebsitePostExcerpt(websiteId, {
        title,
        excerpt: form.excerpt.trim(),
      });
      setForm((current) => ({ ...current, excerpt }));
      setNotice("AI excerpt filled. Review it before saving.");
    } catch (generationError: unknown) {
      const message = generationError instanceof Error
        ? generationError.message
        : "Could not generate the excerpt.";
      setAIFieldError({ field: "excerpt", message });
    } finally {
      setIsGeneratingAIExcerpt(false);
    }
  }

  async function fillSEOFieldWithAI(
    field: "seo_title" | "meta_description" | "focus_keyword",
  ) {
    setAIFieldError(null);
    setError(null);
    const title = form.title.trim();
    if (!title) {
      const message = "Enter a post title first so AI can write relevant SEO details.";
      setAIFieldError({ field, message });
      return;
    }

    setNotice(null);
    setGeneratingSEOField(field);
    try {
      const value = await generateWebsitePostSEOField(websiteId, {
        field,
        title,
        excerpt: form.excerpt.trim(),
        current_value: form[field] ?? "",
      });
      setForm((current) => ({ ...current, [field]: value }));
      setNotice(
        field === "seo_title"
          ? "AI SEO title filled. Review it before saving."
          : field === "meta_description"
            ? "AI meta description filled. Review it before saving."
            : "AI focus keyword filled. Review it before saving.",
      );
    } catch (generationError: unknown) {
      const message = generationError instanceof Error
        ? generationError.message
        : "Could not generate this SEO field.";
      setAIFieldError({ field, message });
    } finally {
      setGeneratingSEOField(null);
    }
  }

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const title = form.title.trim();
    const slug = slugify(form.slug);
    if (!title) return setError("Enter a post title.");
    if (!slug) return setError("Enter a URL slug using letters, numbers, or hyphens.");
    if (form.status === "scheduled" && !form.scheduled_at) {
      return setError("Choose a date and time to schedule this post.");
    }
    setSaving(true);
    try {
      const input: WebsitePostInput = {
        ...form,
        content: form.content.filter((block) =>
          (block.type !== "paragraph" && block.type !== "quote") || hasRichTextContent(block.text),
        ),
        title,
        slug,
        excerpt: form.excerpt.trim(),
        layout: {
          ...form.layout,
          sidebar_sections: [...form.layout.sidebar_sections],
        },
        scheduled_at: form.status === "scheduled" ? form.scheduled_at : null,
        featured_image: form.featured_image?.trim() || null,
        featured_image_alt: form.featured_image
          ? form.featured_image_alt?.trim() || null
          : null,
        seo_title: form.seo_title?.trim() || null,
        meta_description: form.meta_description?.trim() || null,
        focus_keyword: form.focus_keyword?.trim() || null,
        categories: form.categories.map((value) => value.trim()).filter(Boolean),
        tags: form.tags.map((value) => value.trim()).filter(Boolean),
      };
      const saved = post
        ? await updateWebsitePost(websiteId, post.id, input)
        : await createWebsitePost(websiteId, input);
      setPost(saved);
      setForm((current) => current.content === form.content
        ? { ...current, content: saved.content }
        : current);
      setForm((current) => ({ ...current, slug: saved.slug }));
      setSlugTouched(true);
      setNotice(saved.status === "published" ? "Post published." : saved.status === "scheduled" ? "Post scheduled." : "Draft saved.");
      if (!post) router.replace(`/websites/${websiteId}/posts/${saved.id}/edit`);
      else setRevisions(await getWebsitePostRevisions(websiteId, saved.id));
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this post.");
    } finally {
      setSaving(false);
    }
  }

  async function restoreRevision(revision: WebsitePostRevision) {
    if (!post) return;
    const confirmed = window.confirm("Restore this revision? The current post will be saved as a new revision.");
    if (!confirmed) return;
    setSaving(true);
    setError(null);
    try {
      const restored = await restoreWebsitePostRevision(websiteId, post.id, revision.id);
      setPost(restored);
      setForm((current) => ({
        ...current,
        title: restored.title,
        slug: restored.slug,
        excerpt: restored.excerpt,
        content: restored.content,
        layout: {
          ...restored.layout,
          sidebar_sections: [...restored.layout.sidebar_sections],
        },
        featured_image: restored.featuredImage,
        featured_image_alt: restored.featuredImageAlt ?? "",
        seo_title: restored.seoTitle,
        meta_description: restored.metaDescription,
        focus_keyword: restored.focusKeyword ?? "",
        allow_comments: restored.allowComments,
        categories: restored.categories,
        tags: restored.tags,
      }));
      setRevisions(await getWebsitePostRevisions(websiteId, post.id));
      setNotice("Revision restored. Publication status was preserved.");
    } catch (restoreError: unknown) {
      setError(restoreError instanceof Error ? restoreError.message : "Could not restore this revision.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="website-pages-state" role="status"><LoaderCircle className="website-creation-spinner" size={18} /> Loading editor...</div>;
  }
  if (error && !website) {
    return <div className="website-pages-state website-pages-load-error" role="alert"><p>{error}</p></div>;
  }
  if (!website) return null;

  const timezone = website.timezone || "UTC";
  const allPostSeoChecks = postSeoGroups.flatMap(([, checks]) => checks);
  const overallSeoScore = allPostSeoChecks.length
    ? Math.round(allPostSeoChecks.reduce((total, check) => total + check.score, 0) / allPostSeoChecks.length)
    : 0;
  const postSeoCategoryScores = postSeoGroups.map(([category, checks]) => ({
    category,
    score: Math.round(checks.reduce((total, check) => total + check.score, 0) / checks.length),
  }));
  function fieldSeoSummary(focusId: string) {
    const checks = allPostSeoChecks.filter((check) => check.focusId === focusId);
    const score = checks.length
      ? Math.round(checks.reduce((total, check) => total + check.score, 0) / checks.length)
      : 0;
    const feedback = checks.find((check) => check.score < 65)?.label ?? "This field is in good shape.";
    return { score, feedback };
  }
  function clearAIFieldError(field: PostAIField) {
    if (aiFieldError?.field !== field) return;
    setAIFieldError(null);
    setError(null);
  }
  function renderAIFieldError(field: PostAIField) {
    if (aiFieldError?.field !== field) return null;
    return <span className="website-post-ai-inline-error">{aiFieldError.message}</span>;
  }
  const heroDefaults = singlePostTemplate.title_banner;
  const heroColorSettings = [
    { key: "hero_background_color", label: "Banner background", defaultValue: heroDefaults.background_color },
    { key: "hero_text_color", label: "Title text", defaultValue: heroDefaults.text_color },
    { key: "hero_overlay_color", label: "Image overlay", defaultValue: heroDefaults.overlay_color },
  ] as const;
  const postHeroImage = form.layout.hero_background_image ?? form.featured_image ?? heroDefaults.background_image;
  const postHeroBackground = form.layout.hero_background_color ?? heroDefaults.background_color;
  const postHeroText = form.layout.hero_text_color ?? heroDefaults.text_color;
  const postHeroOverlay = form.layout.hero_overlay_color ?? heroDefaults.overlay_color;
  const postHeroOpacity = form.layout.hero_overlay_opacity ?? heroDefaults.overlay_opacity;
  const postHeroPadding = form.layout.hero_vertical_padding ?? heroDefaults.vertical_padding;
  return (
    <div className="dashboard-page website-detail-page website-post-editor-page">
      <header className="website-post-editor-heading">
        <div>
          <Link className="page-seo-back-link" href={`/websites/${websiteId}/posts`}><ArrowLeft size={14} /> All posts</Link>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> WEBSITE CONTENT</div>
          <h1>{post ? "Edit post" : "New post"}</h1>
          <p>{website.name}{post ? ` · /blog/${post.slug}` : " · Rich text editor"}</p>
        </div>
        {post?.status === "published" && (
          <a className="secondary-button" href={`${website.url.replace(/\/+$/, "")}/blog/${encodeURIComponent(post.slug)}`} rel="noopener noreferrer" target="_blank">View post</a>
        )}
      </header>

      {!canManage && <p className="website-post-notice">This account can view posts but cannot edit them.</p>}
      {error && <p className="website-page-action-error" role="alert">{error}</p>}
      {notice && <p className="website-post-success" role="status">{notice}</p>}

      <form className="website-post-editor-layout" onSubmit={(event) => void savePost(event)}>
        <div className="website-post-editor-main">
          <section className="content-card website-post-card">
            <label className="website-post-title-field">
              <span>Blog title</span>
              <input
                autoComplete="off"
                id="website-post-title"
                onChange={(event) => {
                  if (aiFieldError) {
                    setAIFieldError(null);
                    setError(null);
                  }
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                    ...(!slugTouched ? { slug: slugify(event.target.value) } : {}),
                  }));
                }}
                placeholder="Add title"
                value={form.title}
              />
              <PostFieldSeoScore {...fieldSeoSummary("website-post-title")} />
            </label>
            <label className="page-editor-field">
              URL slug
              <input id="website-post-slug" onChange={(event) => { setSlugTouched(true); setForm((current) => ({ ...current, slug: slugify(event.target.value) })); }} value={form.slug} />
              <small>Public address: {website.url.replace(/\/+$/, "")}/blog/{form.slug || "your-post"}</small>
              <PostFieldSeoScore {...fieldSeoSummary("website-post-slug")} />
            </label>
            <div className="website-post-excerpt-field">
              <div className="website-post-excerpt-heading">
                <label htmlFor="website-post-excerpt">Excerpt</label>
                {renderAIFieldError("excerpt")}
              </div>
              <textarea
                className="website-post-excerpt-textarea"
                id="website-post-excerpt"
                maxLength={600}
                onChange={(event) => {
                  clearAIFieldError("excerpt");
                  setForm((current) => ({ ...current, excerpt: event.target.value }));
                }}
                placeholder="A short summary shown on the blog listing."
                value={form.excerpt}
              />
              <div className="website-post-field-actions">
                <PostFieldSeoScore {...fieldSeoSummary("website-post-excerpt")} />
                <button
                  className="secondary-button website-post-ai-fill-button"
                  disabled={!canManage || saving || isGeneratingAIDraft || isGeneratingAIExcerpt || generatingSEOField !== null}
                  onClick={() => void fillExcerptWithAI()}
                  type="button"
                >
                  {isGeneratingAIExcerpt
                    ? <LoaderCircle className="website-creation-spinner" size={14} />
                    : <Sparkles size={14} />}
                  {isGeneratingAIExcerpt ? "Generating..." : "Write with AI"}
                </button>
              </div>
            </div>
          </section>
          <section className="content-card website-post-card">
            <header><div><span className="card-kicker">SEARCH</span><h2>SEO details</h2></div></header>
            <div className="website-post-excerpt-field">
              <label className="page-editor-field" htmlFor="website-post-focus-keyword">
                <span className="website-post-excerpt-heading">
                  <span>Focus keyword</span>
                  {renderAIFieldError("focus_keyword")}
                </span>
                <input
                  autoComplete="off"
                  id="website-post-focus-keyword"
                  maxLength={100}
                  onChange={(event) => {
                    clearAIFieldError("focus_keyword");
                    setForm((current) => ({ ...current, focus_keyword: event.target.value }));
                  }}
                  placeholder="e.g. sustainable interior design"
                  value={form.focus_keyword ?? ""}
                />
                <small>Use one specific phrase consistently in the title, URL, description, and opening paragraph.</small>
              </label>
              <div className="website-post-field-actions">
                <PostFieldSeoScore {...fieldSeoSummary("website-post-focus-keyword")} />
                <button
                  className="secondary-button website-post-ai-fill-button"
                  disabled={!canManage || saving || isGeneratingAIDraft || isGeneratingAIExcerpt || generatingSEOField !== null}
                  onClick={() => void fillSEOFieldWithAI("focus_keyword")}
                  type="button"
                >
                  {generatingSEOField === "focus_keyword"
                    ? <LoaderCircle className="website-creation-spinner" size={14} />
                    : <Sparkles size={14} />}
                  {generatingSEOField === "focus_keyword" ? "Generating..." : "Write with AI"}
                </button>
              </div>
            </div>
            <div className="website-post-excerpt-field">
              <div className="website-post-excerpt-heading">
                <label htmlFor="website-post-seo-title">SEO title</label>
                {renderAIFieldError("seo_title")}
              </div>
              <input
                className="website-post-seo-title-input"
                id="website-post-seo-title"
                maxLength={200}
                onChange={(event) => {
                  clearAIFieldError("seo_title");
                  setForm((current) => ({ ...current, seo_title: event.target.value }));
                }}
                value={form.seo_title ?? ""}
              />
              <div className="website-post-field-actions">
                <PostFieldSeoScore {...fieldSeoSummary("website-post-seo-title")} />
                <button
                  className="secondary-button website-post-ai-fill-button"
                  disabled={!canManage || saving || isGeneratingAIDraft || isGeneratingAIExcerpt || generatingSEOField !== null}
                  onClick={() => void fillSEOFieldWithAI("seo_title")}
                  type="button"
                >
                  {generatingSEOField === "seo_title"
                    ? <LoaderCircle className="website-creation-spinner" size={14} />
                    : <Sparkles size={14} />}
                  {generatingSEOField === "seo_title" ? "Generating..." : "Write with AI"}
                </button>
              </div>
            </div>
            <div className="website-post-excerpt-field">
              <div className="website-post-excerpt-heading">
                <label htmlFor="website-post-meta-description">Meta description</label>
                {renderAIFieldError("meta_description")}
              </div>
              <textarea
                className="website-post-excerpt-textarea"
                id="website-post-meta-description"
                maxLength={1000}
                onChange={(event) => {
                  clearAIFieldError("meta_description");
                  setForm((current) => ({ ...current, meta_description: event.target.value }));
                }}
                value={form.meta_description ?? ""}
              />
              <div className="website-post-field-actions">
                <PostFieldSeoScore {...fieldSeoSummary("website-post-meta-description")} />
                <button
                  className="secondary-button website-post-ai-fill-button"
                  disabled={!canManage || saving || isGeneratingAIDraft || isGeneratingAIExcerpt || generatingSEOField !== null}
                  onClick={() => void fillSEOFieldWithAI("meta_description")}
                  type="button"
                >
                  {generatingSEOField === "meta_description"
                    ? <LoaderCircle className="website-creation-spinner" size={14} />
                    : <Sparkles size={14} />}
                  {generatingSEOField === "meta_description" ? "Generating..." : "Write with AI"}
                </button>
              </div>
            </div>
          </section>
          <section aria-label="Post hero preview" className="website-post-live-hero">
            <span className="card-kicker">SINGLE POST HERO PREVIEW</span>
            <div
              className={`website-post-hero-preview${postHeroImage ? " has-image" : ""}`}
              style={{
                "--website-post-hero-background": postHeroBackground,
                "--website-post-hero-text": postHeroText,
                "--website-post-hero-overlay": postHeroOverlay,
                "--website-post-hero-opacity": postHeroOpacity / 100,
                "--website-post-hero-padding": `${postHeroPadding}px`,
              } as CSSProperties}
            >
              {postHeroImage && (
                <NextImage alt="" fill sizes="100vw" src={postHeroImage} unoptimized />
              )}
              <h2>{form.title.trim() || "Post title preview"}</h2>
            </div>
          </section>
          <section className="content-card website-post-blocks-card">
            <header>
              <div><span className="card-kicker">CONTENT</span><h2>Post content</h2></div>
              {renderAIFieldError("post_content")}
            </header>
            <p className="website-post-ai-note">
              Write the complete post here or fill it with AI. Aim for 1,500–2,000 words and review generated content before saving.
            </p>
            <PostRichTextEditor
              canManage={canManage}
              websiteId={websiteId}
              onChange={(value) => {
                clearAIFieldError("post_content");
                setForm((current) => ({
                  ...current,
                  content: richTextHtmlToBlocks(value, current.content),
                }));
              }}
              value={richTextBlocksToHtml(form.content)}
            />
            <div className="website-post-field-actions">
              <PostFieldSeoScore {...fieldSeoSummary("website-post-rich-content")} />
              <button
                className="secondary-button website-post-ai-fill-button"
                disabled={!canManage || saving || isGeneratingAIDraft || isGeneratingAIExcerpt || generatingSEOField !== null}
                onClick={() => void fillPostWithAI()}
                type="button"
              >
                {isGeneratingAIDraft
                  ? <LoaderCircle className="website-creation-spinner" size={14} />
                  : <Sparkles size={14} />}
                {isGeneratingAIDraft ? "Filling..." : "Fill with AI"}
              </button>
            </div>
          </section>
        </div>

        <aside className="website-post-editor-sidebar">
          <section aria-label="On-post SEO checklist" className="page-seo-checklist website-post-seo-checklist">
            <div className="page-seo-checklist-header">
              <div><span className="card-kicker">LIVE ANALYSIS</span><h2>Blog SEO Score</h2></div>
              <strong className={`website-post-overall-seo is-${postSeoTier(overallSeoScore)}`}>
                {overallSeoScore}% overall
              </strong>
            </div>
            <div className="page-seo-checklist-legend">
              <span className="is-poor">Needs attention</span>
              <span className="is-partial">Improve</span>
              <span className="is-good">Good</span>
              <span className="is-strong">Strong</span>
            </div>
            <div className="page-seo-checklist-groups">
              {postSeoCategoryScores.map(({ category, score }) => (
                <section className="page-seo-check-category" key={category}>
                  <h3>{category}<span>{score}%</span></h3>
                </section>
              ))}
            </div>
            <p className="page-seo-checklist-note">Checks update as you edit. Link, word-count, image-alt, and search-snippet signals are based on the current post draft.</p>
          </section>
          <section className="content-card website-post-publish-card">
            <header><div><span className="card-kicker">PUBLISHING</span><h2>Post settings</h2></div></header>
            <label className="page-editor-field">Status<select disabled={!canManage} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as WebsitePostInput["status"] }))} value={form.status}><option value="draft">Draft</option><option value="published">Publish now</option><option value="scheduled">Schedule</option></select></label>
            {form.status === "scheduled" && (
              <label className="page-editor-field"><span className="website-post-label-with-icon"><Clock3 size={14} /> Publish date and time</span><input disabled={!canManage} onChange={(event) => setForm((current) => ({ ...current, scheduled_at: event.target.value }))} type="datetime-local" value={form.scheduled_at ?? ""} /><small>Interpreted in {timezone}.</small></label>
            )}
            <WebsiteMediaImagePicker
              disabled={!canManage}
              emptyValueLabel="No featured image"
              id="website-post-featured-image"
              label="Featured image"
              onChange={(featured_image) => setForm((current) => ({
                ...current,
                featured_image,
                featured_image_alt: featured_image === current.featured_image
                  ? current.featured_image_alt
                  : "",
              }))}
              onMediaSelected={(media) => setForm((current) => ({
                ...current,
                featured_image_alt: media.altText,
              }))}
              value={form.featured_image}
              websiteId={websiteId}
            />
            <PostFieldSeoScore {...fieldSeoSummary("website-post-featured-image")} />
            {form.featured_image && (
              <label className="page-editor-field" htmlFor="website-post-featured-image-alt">
                Featured image alt text
                <input
                  autoComplete="off"
                  id="website-post-featured-image-alt"
                  maxLength={125}
                  onChange={(event) => setForm((current) => ({
                    ...current,
                    featured_image_alt: event.target.value,
                  }))}
                  placeholder="Describe the featured image"
                  value={form.featured_image_alt ?? ""}
                />
                <small>Describe the image for screen readers and search engines.</small>
                <PostFieldSeoScore {...fieldSeoSummary("website-post-featured-image-alt")} />
              </label>
            )}
            <label className="website-post-checkbox"><input checked={form.allow_comments} disabled={!canManage} onChange={(event) => setForm((current) => ({ ...current, allow_comments: event.target.checked }))} type="checkbox" /> Allow comments</label>
            <label className="page-editor-field">Categories<input id="website-post-categories" disabled={!canManage} onChange={(event) => setForm((current) => ({ ...current, categories: event.target.value.split(",") }))} placeholder="News, Updates" value={form.categories.join(", ")} /><small>Separate category names with commas.</small></label>
            <label className="page-editor-field">Tags<input id="website-post-tags" disabled={!canManage} onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value.split(",") }))} placeholder="product, guide" value={form.tags.join(", ")} /><small>Separate tag names with commas.</small></label>
            <button className="primary-button website-post-save-button" disabled={!canManage || saving} type="submit">{saving ? <LoaderCircle className="website-creation-spinner" size={15} /> : <Save size={15} />}{saving ? "Saving..." : form.status === "published" ? "Publish post" : form.status === "scheduled" ? "Schedule post" : "Save draft"}</button>
          </section>

          <section className="content-card website-post-layout-card">
            <header><div><span className="card-kicker">LAYOUT</span><h2>Post layout</h2></div></header>
            <fieldset className="website-post-hero-controls">
              <legend>Single Post hero</legend>
              <small>Values inherit from Design → Single Post until you customize them here.</small>
              <WebsiteMediaImagePicker
                disabled={!canManage}
                emptyValueLabel={form.featured_image ? "Use featured image" : "Use Single Post default"}
                id="website-post-hero-image"
                inheritedValue={form.featured_image ?? heroDefaults.background_image}
                inheritedValueLabel={form.featured_image ? "Using featured image" : "Using Single Post default"}
                label="Banner background image"
                onChange={(hero_background_image) => setForm((current) => ({
                  ...current,
                  layout: { ...current.layout, hero_background_image },
                }))}
                value={form.layout.hero_background_image}
                websiteId={websiteId}
              />
              <div className="website-post-hero-colors">
                {heroColorSettings.map(({ key, label, defaultValue }) => {
                  const isCustom = form.layout[key] !== null;
                  return (
                    <div className="website-post-hero-color-row" key={key}>
                      <span>{label}<small>{isCustom ? "Custom for this post" : "Using Single Post default"}</small></span>
                      <input
                        aria-label={label}
                        disabled={!canManage}
                        onChange={(event) => setForm((current) => ({
                          ...current,
                          layout: { ...current.layout, [key]: event.target.value },
                        }))}
                        type="color"
                        value={form.layout[key] ?? defaultValue}
                      />
                      <button
                        disabled={!canManage || !isCustom}
                        onClick={() => setForm((current) => ({
                          ...current,
                          layout: { ...current.layout, [key]: null },
                        }))}
                        type="button"
                      >
                        Use default
                      </button>
                    </div>
                  );
                })}
              </div>
              <label className="page-editor-field website-post-hero-range">
                <span>Image overlay opacity <output>{form.layout.hero_overlay_opacity ?? heroDefaults.overlay_opacity}%</output></span>
                <input
                  disabled={!canManage}
                  max={100}
                  min={0}
                  onChange={(event) => {
                    const value = event.currentTarget.valueAsNumber;
                    setForm((current) => ({
                      ...current,
                      layout: { ...current.layout, hero_overlay_opacity: value },
                    }));
                  }}
                  step={5}
                  type="range"
                  value={form.layout.hero_overlay_opacity ?? heroDefaults.overlay_opacity}
                />
                <button
                  disabled={!canManage || form.layout.hero_overlay_opacity === null}
                  onClick={() => setForm((current) => ({
                    ...current,
                    layout: { ...current.layout, hero_overlay_opacity: null },
                  }))}
                  type="button"
                >
                  Use Single Post default
                </button>
              </label>
              <label className="page-editor-field website-post-hero-range">
                <span>Vertical padding <output>{form.layout.hero_vertical_padding ?? heroDefaults.vertical_padding}px</output></span>
                <input
                  disabled={!canManage}
                  max={160}
                  min={16}
                  onChange={(event) => {
                    const value = event.currentTarget.valueAsNumber;
                    setForm((current) => ({
                      ...current,
                      layout: { ...current.layout, hero_vertical_padding: value },
                    }));
                  }}
                  step={4}
                  type="range"
                  value={form.layout.hero_vertical_padding ?? heroDefaults.vertical_padding}
                />
                <button
                  disabled={!canManage || form.layout.hero_vertical_padding === null}
                  onClick={() => setForm((current) => ({
                    ...current,
                    layout: { ...current.layout, hero_vertical_padding: null },
                  }))}
                  type="button"
                >
                  Use Single Post default
                </button>
              </label>
            </fieldset>
            <label className="page-editor-field">
              Content width
              <select
                disabled={!canManage}
                onChange={(event) => setForm((current) => ({
                  ...current,
                  layout: { ...current.layout, content_width: event.target.value as WebsitePostInput["layout"]["content_width"] },
                }))}
                value={form.layout.content_width}
              >
                <option value="container">Centered container</option>
                <option value="fluid">Fluid width</option>
              </select>
              <small>The title hero stays full width.</small>
            </label>
            <label className="website-post-checkbox">
              <input
                checked={form.layout.sidebar_enabled}
                disabled={!canManage}
                onChange={(event) => setForm((current) => ({
                  ...current,
                  layout: { ...current.layout, sidebar_enabled: event.target.checked },
                }))}
                type="checkbox"
              />
              Show right details sidebar
            </label>
            {form.layout.sidebar_enabled && (
              <>
                <fieldset className="website-post-layout-sections">
                  <legend>Details to show</legend>
                  {websitePostSidebarSections.map(({ key, label }) => (
                    <label className="website-post-checkbox" key={key}>
                      <input
                        checked={form.layout.sidebar_sections.includes(key)}
                        disabled={!canManage}
                        onChange={(event) => setForm((current) => ({
                          ...current,
                          layout: {
                            ...current.layout,
                            sidebar_sections: event.target.checked
                              ? [...current.layout.sidebar_sections, key]
                              : current.layout.sidebar_sections.filter((section) => section !== key),
                          },
                        }))}
                        type="checkbox"
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
                <label className="page-editor-field website-post-sidebar-width">
                  <span>Max sidebar width <output>{form.layout.sidebar_width}px</output></span>
                  <input
                    disabled={!canManage}
                    max={420}
                    min={220}
                    onChange={(event) => setForm((current) => ({
                      ...current,
                      layout: { ...current.layout, sidebar_width: Number(event.target.value) },
                    }))}
                    type="range"
                    value={form.layout.sidebar_width}
                  />
                  <small>The sidebar fits its content up to this width.</small>
                </label>
              </>
            )}
          </section>

          {post && (
            <details className="content-card website-post-revisions">
              <summary><span><RotateCcw size={14} /> Revision history</span><ChevronDown size={14} /></summary>
              {revisions.length === 0 ? <p>No previous revisions yet.</p> : (
                <ul>
                  {revisions.map((revision) => (
                    <li key={revision.id}>
                      <span><strong>{revision.userName || "Editor"}</strong><small>{revision.createdAt ? new Date(revision.createdAt).toLocaleString() : "Previous version"}</small></span>
                      <button aria-label="Restore this revision" className="website-page-action" disabled={!canManage || saving} onClick={() => void restoreRevision(revision)} type="button"><RotateCcw size={13} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </details>
          )}
        </aside>
      </form>
    </div>
  );
}
